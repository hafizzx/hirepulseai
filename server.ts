import 'dotenv/config';
import express from 'express';
import path from 'path';
import fs from 'fs';
import mammoth from 'mammoth';
import { PDFParse } from 'pdf-parse';
import {
  extractJobRequirementsLocal,
  getModelState,
  predictCandidatesLocal,
  trainLocalModel,
} from './server/mlEngine.ts';

const app = express();
app.use(express.json({ limit: '20mb' }));

const DATA_DIR = path.resolve(process.cwd(), 'data');
const LEADS_CSV_PATH = path.join(DATA_DIR, 'leads.csv');
const SCREENINGS_CSV_PATH = path.join(DATA_DIR, 'screening_logs.csv');

const LEADS_HEADERS = ['Reference ID', 'Submitted At', 'Name', 'Email', 'Company', 'Phone', 'Plan'];
const SCREENINGS_HEADERS = ['Run ID', 'Screened At', 'Job Title', 'CV Count', 'Strong Match', 'Shortlist', 'Top Score (%)'];

function ensureCsvFile(filePath: string, headers: string[]): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, `${headers.map(csvEscape).join(',')}\n`, 'utf-8');
  }
}

function csvEscape(value: string | number | undefined | null): string {
  const raw = String(value ?? '').replace(/\r?\n/g, ' ').trim();
  const safe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${safe.replace(/"/g, '""')}"`;
}

function appendCsvRow(filePath: string, headers: string[], values: Array<string | number>): void {
  ensureCsvFile(filePath, headers);
  const line = `${values.map(csvEscape).join(',')}\n`;
  fs.appendFileSync(filePath, line, 'utf-8');
}

ensureCsvFile(LEADS_CSV_PATH, LEADS_HEADERS);
ensureCsvFile(SCREENINGS_CSV_PATH, SCREENINGS_HEADERS);

// Train local ML model on startup from ml/dataset.csv (zero external API calls)
const startupMetrics = trainLocalModel();
console.log(
  `[ML Engine] Trained ${startupMetrics.algorithm} on ${startupMetrics.datasetSize} rows | Test Accuracy: ${startupMetrics.testAccuracy}% | Macro F1: ${startupMetrics.macroF1}% | Score MAE: ${startupMetrics.regressorMae}`
);

interface IncomingCV {
  id: string;
  fileName: string;
  text?: string;
  data?: string;
  mimeType?: string;
}

function stripRtf(input: string): string {
  return input
    .replace(/\\par[d]?/g, '\n')
    .replace(/\{\\[^{}]*\}/g, '')
    .replace(/\\[a-z]+-?\d*\s?/gi, '')
    .replace(/[{}]/g, '')
    .trim();
}

function extractReadableBinaryText(buffer: Buffer): string {
  const ascii = buffer.toString('latin1');
  const runs = ascii.match(/[A-Za-z0-9@.,:;()/'\-+ ]{6,}/g) ?? [];
  return runs.join(' ').replace(/\s+/g, ' ').trim().slice(0, 8000);
}

async function extractCvText(cv: IncomingCV): Promise<string> {
  const lowerName = String(cv.fileName || '').toLowerCase();
  const mime = String(cv.mimeType || '').toLowerCase();

  if (cv.data && (mime === 'application/pdf' || lowerName.endsWith('.pdf'))) {
    const buffer = Buffer.from(cv.data, 'base64');
    const parser = new PDFParse({ data: buffer });
    try {
      const parsed = await parser.getText();
      return (parsed.text || '').trim().slice(0, 12000);
    } finally {
      await parser.destroy();
    }
  }

  if (
    cv.data &&
    (lowerName.endsWith('.docx') ||
      mime === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document')
  ) {
    const buffer = Buffer.from(cv.data, 'base64');
    const extracted = await mammoth.extractRawText({ buffer });
    return extracted.value.trim().slice(0, 12000);
  }

  if (cv.data && lowerName.endsWith('.doc')) {
    const buffer = Buffer.from(cv.data, 'base64');
    return extractReadableBinaryText(buffer);
  }

  const rawText = String(cv.text || '');
  return (lowerName.endsWith('.rtf') ? stripRtf(rawText) : rawText).trim().slice(0, 12000);
}

app.get('/api/ml/metrics', (_req, res) => {
  const state = getModelState();
  res.json(state.metrics);
});

app.post('/api/ml/retrain', (_req, res) => {
  try {
    const metrics = trainLocalModel();
    res.json({ ok: true, metrics });
  } catch (err) {
    console.error('Error retraining model:', err);
    res.status(500).json({ error: 'Unable to retrain ML model from ml/dataset.csv.' });
  }
});

app.post('/api/parse-jd', (req, res) => {
  const { jobDescription } = req.body as { jobDescription?: string };
  if (!jobDescription || typeof jobDescription !== 'string' || jobDescription.trim().length < 20) {
    res.status(400).json({ error: 'Please provide a job description of at least 20 characters.' });
    return;
  }

  const parsed = extractJobRequirementsLocal(jobDescription);
  res.json(parsed);
});

app.post('/api/screen-cvs', async (req, res) => {
  try {
    const { jobTitle, jobDescription, requiredSkills, minExperience, cvs } = req.body as {
      jobTitle?: string;
      jobDescription?: string;
      requiredSkills?: string[];
      minExperience?: number;
      cvs?: IncomingCV[];
    };

    if (!jobDescription || typeof jobDescription !== 'string' || jobDescription.trim().length < 20) {
      res.status(400).json({ error: 'Please enter a job description before screening candidates.' });
      return;
    }

    if (!Array.isArray(cvs) || cvs.length === 0) {
      res.status(400).json({ error: 'Please add at least one candidate CV to screen.' });
      return;
    }

    if (cvs.length > 15) {
      res.status(400).json({ error: 'Please screen up to 15 CVs per batch.' });
      return;
    }

    const extractedCandidates: Array<{ id: string; fileName: string; text: string }> = [];
    for (const cv of cvs) {
      const lower = String(cv.fileName || '').toLowerCase();
      const mime = String(cv.mimeType || '').toLowerCase();
      if (mime.startsWith('image/') || /\.(png|jpe?g|webp)$/i.test(lower)) {
        res.status(400).json({
          error: `Image CV "${cv.fileName}" requires OCR in offline ML mode. Please upload a text-based PDF, DOCX, DOC, TXT, MD, CSV, or RTF file, or paste the CV text.`,
        });
        return;
      }
      try {
        const text = await extractCvText(cv);
        if (!text.trim()) {
          res.status(400).json({
            error: `Could not extract readable text from "${cv.fileName}". If it is a scanned PDF, please paste the text directly.`,
          });
          return;
        }
        extractedCandidates.push({
          id: String(cv.id).slice(0, 64),
          fileName: String(cv.fileName || 'CV').slice(0, 120),
          text,
        });
      } catch (parseErr) {
        console.error(`Failed to parse ${cv.fileName}:`, parseErr);
        res.status(400).json({
          error: `Could not parse "${cv.fileName}". Please verify the file is valid or export it as TXT/DOCX/PDF.`,
        });
        return;
      }
    }

    const prediction = predictCandidatesLocal({
      jobTitle: String(jobTitle || 'Target Role').slice(0, 150),
      jobDescription: jobDescription.slice(0, 12000),
      requiredSkills: Array.isArray(requiredSkills)
        ? requiredSkills.map((s) => String(s).trim()).filter(Boolean)
        : [],
      minExperience: Number(minExperience) || 0,
      candidates: extractedCandidates,
    });

    const screenedAt = new Date().toISOString();
    const runId = `RUN-${Date.now().toString(36).toUpperCase()}`;
    const strongCount = prediction.candidates.filter((c) => c.recommendation === 'Strong Match').length;
    const shortlistCount = prediction.candidates.filter((c) => c.recommendation === 'Shortlist').length;
    const topScore = prediction.candidates[0]?.matchScore ?? 0;

    try {
      appendCsvRow(SCREENINGS_CSV_PATH, SCREENINGS_HEADERS, [
        runId,
        screenedAt,
        String(jobTitle || 'Target Role').slice(0, 120),
        prediction.candidates.length,
        strongCount,
        shortlistCount,
        topScore,
      ]);
    } catch (logErr) {
      console.error('Failed to log screening summary to CSV:', logErr);
    }

    res.json({
      ...prediction,
      runId,
      screenedAt,
    });
  } catch (err) {
    console.error('Error in /api/screen-cvs:', err);
    res.status(500).json({ error: 'Unable to run local ML screening right now. Please try again.' });
  }
});

app.post('/api/inquiry', (req, res) => {
  const { name, email, company, phone, plan } = req.body as {
    name?: string;
    email?: string;
    company?: string;
    phone?: string;
    plan?: string;
  };

  if (!name?.trim() || !email?.trim() || !email.includes('@')) {
    res.status(400).json({ error: 'Please provide your name and a valid work email address.' });
    return;
  }

  const referenceId = `HP-${Date.now().toString(36).toUpperCase()}`;
  const submittedAt = new Date().toISOString();
  const cleanName = name.trim().slice(0, 120);
  const cleanEmail = email.trim().slice(0, 160);
  const cleanCompany = (company?.trim() || '').slice(0, 120);
  const cleanPhone = (phone?.trim() || '').slice(0, 40);
  const cleanPlan = (plan?.trim() || 'Free Trial (25 CVs)').slice(0, 80);

  try {
    appendCsvRow(LEADS_CSV_PATH, LEADS_HEADERS, [
      referenceId,
      submittedAt,
      cleanName,
      cleanEmail,
      cleanCompany,
      cleanPhone,
      cleanPlan,
    ]);
  } catch (writeErr) {
    console.error('Failed to write lead to CSV:', writeErr);
    res.status(500).json({ error: 'Unable to save your request right now. Please try again.' });
    return;
  }

  res.json({
    ok: true,
    referenceId,
    message: `Thank you, ${cleanName}. Your request for ${cleanPlan} has been recorded. Our team will contact you shortly.`,
  });
});

const DOWNLOADABLE_FILES: Record<string, { path: string; contentType: string }> = {
  'HirePulse_AI_Project_Documentation.docx': {
    path: path.resolve(process.cwd(), 'docs', 'HirePulse_AI_Project_Documentation.docx'),
    contentType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  },
  'HirePulse_AI_Presentation.html': {
    path: path.resolve(process.cwd(), 'docs', 'HirePulse_AI_Presentation.html'),
    contentType: 'text/html; charset=utf-8',
  },
  'HirePulse_AI_Project.zip': {
    path: path.resolve(process.cwd(), 'docs', 'HirePulse_AI_Project.zip'),
    contentType: 'application/zip',
  },
};

app.get('/downloads/:fileName', (req, res) => {
  const entry = DOWNLOADABLE_FILES[req.params.fileName];
  if (!entry || !fs.existsSync(entry.path)) {
    res.status(404).json({ error: 'File not found.' });
    return;
  }
  res.setHeader('Content-Type', entry.contentType);
  res.setHeader('Content-Disposition', `attachment; filename="${req.params.fileName}"`);
  res.sendFile(entry.path);
});

async function startServer() {
  const PORT = Number(process.env.PORT) || 3000;
  const distPath = path.resolve(process.cwd(), 'dist');

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else if (fs.existsSync(distPath)) {
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`HirePulse AI (Local ML) server running on port ${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
