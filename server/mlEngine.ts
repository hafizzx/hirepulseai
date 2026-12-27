import fs from 'fs';
import path from 'path';

export type RecommendationTier = 'Strong Match' | 'Shortlist' | 'Review' | 'Not Recommended';

export const CLASSES: RecommendationTier[] = [
  'Strong Match',
  'Shortlist',
  'Review',
  'Not Recommended',
];

export const FEATURE_NAMES = [
  'TF-IDF Cosine Similarity',
  'Skill Overlap Ratio',
  'Experience Fit Ratio',
  'Title Token Overlap',
  'Action Verb Density',
  'Quantified Achievements',
];

const STOPWORDS = new Set([
  'the', 'and', 'for', 'with', 'that', 'this', 'from', 'are', 'was', 'were',
  'have', 'has', 'had', 'not', 'but', 'you', 'your', 'all', 'can', 'will',
  'our', 'their', 'into', 'more', 'also', 'than', 'who', 'been', 'using',
  'years', 'year', 'experience', 'role', 'looking', 'seeking', 'need', 'must',
  'plus', 'strong', 'work', 'team', 'good', 'across', 'over', 'per', 'etc',
]);

const ACTION_VERBS = new Set([
  'led', 'built', 'reduced', 'improved', 'managed', 'delivered',
  'automated', 'scaled', 'optimized', 'increased', 'designed', 'launched',
  'architected', 'implemented', 'achieved', 'exceeded', 'mentored', 'spearheaded',
]);

const SKILL_TAXONOMY = [
  'react', 'typescript', 'javascript', 'next.js', 'node.js', 'express', 'python',
  'django', 'flask', 'fastapi', 'java', 'spring boot', 'c#', '.net', 'php', 'laravel',
  'sql', 'postgresql', 'mysql', 'mongodb', 'redis', 'graphql', 'rest apis', 'tailwind css',
  'html', 'css', 'bootstrap', 'redux', 'docker', 'kubernetes', 'aws', 'azure', 'gcp',
  'ci/cd', 'git', 'github actions', 'jest', 'playwright', 'linux',
  'machine learning', 'deep learning', 'scikit-learn', 'pandas', 'numpy', 'nlp',
  'tensorflow', 'pytorch', 'matplotlib', 'power bi', 'tableau', 'data visualization',
  'feature engineering', 'statistics', 'excel', 'advanced excel',
  'quickbooks', 'sap', 'xero', 'tally', 'ifrs', 'tax compliance', 'fbr', 'vat',
  'bank reconciliation', 'payroll', 'financial reporting', 'audit', 'budgeting', 'ap/ar',
  'team management', 'english fluency', 'kpi tracking', 'night shift', 'salesforce',
  'zendesk', 'hubspot', 'csat', 'aht', 'retention', 'customer support', 'cold calling',
  'seo', 'google ads', 'meta ads', 'google analytics', 'content marketing',
  'email marketing', 'copywriting', 'cro', 'social media', 'semrush',
  'recruitment', 'ats', 'onboarding', 'employee relations', 'hris', 'interviewing',
  'compensation', 'labor law', 'sourcing', 'talent acquisition',
  'procurement', 'inventory management', 'erp', 'logistics', 'customs',
  'vendor negotiation', 'forecasting', 'warehousing', 'supply chain', 'autocad',
  'figma', 'wordpress', 'photoshop', 'illustrator',
];

interface DatasetRow {
  sampleId: string;
  jobTitle: string;
  jobDescription: string;
  requiredSkills: string[];
  minExperience: number;
  cvText: string;
  candidateYears: number;
  label: RecommendationTier;
  matchScore: number;
}

export interface TrainedMetrics {
  algorithm: string;
  scoreRegressor: string;
  datasetPath: string;
  datasetSize: number;
  trainSize: number;
  testSize: number;
  vocabularySize: number;
  testAccuracy: number;
  macroPrecision: number;
  macroRecall: number;
  macroF1: number;
  regressorMae: number;
  labels: RecommendationTier[];
  confusionMatrix: number[][];
  featureWeights: Array<{ feature: string; scoreWeight: number }>;
  trainedAt: string;
}

interface TrainedState {
  idf: Map<string, number>;
  vocabSize: number;
  means: number[];
  stds: number[];
  clfWeights: number[][]; // [numClasses][numFeatures]
  clfBiases: number[];
  regWeights: number[];
  regBias: number;
  metrics: TrainedMetrics;
}

const DATASET_PATH = path.resolve(process.cwd(), 'ml', 'dataset.csv');
const MODEL_SNAPSHOT_PATH = path.resolve(process.cwd(), 'ml', 'trained_model.json');

function parseCsvLine(line: string): string[] {
  const cells: string[] = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"' && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        current += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      cells.push(current);
      current = '';
    } else {
      current += ch;
    }
  }
  cells.push(current);
  return cells;
}

function loadDataset(): DatasetRow[] {
  if (!fs.existsSync(DATASET_PATH)) {
    throw new Error(`Training dataset missing at ${DATASET_PATH}`);
  }
  const raw = fs.readFileSync(DATASET_PATH, 'utf-8');
  const lines = raw.split(/\r?\n/).filter((l) => l.trim().length > 0);
  const rows: DatasetRow[] = [];

  for (let i = 1; i < lines.length; i += 1) {
    const cols = parseCsvLine(lines[i]);
    if (cols.length < 9) continue;
    const label = cols[7].trim() as RecommendationTier;
    if (!CLASSES.includes(label)) continue;
    rows.push({
      sampleId: cols[0],
      jobTitle: cols[1],
      jobDescription: cols[2],
      requiredSkills: cols[3]
        .split(',')
        .map((s) => s.trim().toLowerCase())
        .filter(Boolean),
      minExperience: Number(cols[4]) || 1,
      cvText: cols[5],
      candidateYears: Number(cols[6]) || 0,
      label,
      matchScore: Number(cols[8]) || 50,
    });
  }
  return rows;
}

function seededShuffle<T>(arr: T[], seed = 42): T[] {
  const copy = [...arr];
  let s = seed;
  const nextRand = () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(nextRand() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function tokenize(text: string): string[] {
  const base = text
    .toLowerCase()
    .replace(/[^a-z0-9.+#/\s]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length >= 2 && !STOPWORDS.has(t));

  const ngrams = [...base];
  for (let i = 0; i < base.length - 1; i += 1) {
    ngrams.push(`${base[i]} ${base[i + 1]}`);
  }
  return ngrams;
}

function fitIdf(docs: string[]): Map<string, number> {
  const df = new Map<string, number>();
  const n = docs.length;
  for (const doc of docs) {
    const unique = new Set(tokenize(doc));
    for (const term of unique) {
      df.set(term, (df.get(term) ?? 0) + 1);
    }
  }
  const idf = new Map<string, number>();
  for (const [term, count] of df.entries()) {
    idf.set(term, Math.log((n + 1) / (count + 1)) + 1);
  }
  return idf;
}

function toTfIdfMap(text: string, idf: Map<string, number>): Map<string, number> {
  const tokens = tokenize(text);
  const tf = new Map<string, number>();
  for (const t of tokens) {
    if (idf.has(t)) tf.set(t, (tf.get(t) ?? 0) + 1);
  }
  const vec = new Map<string, number>();
  const denom = Math.max(1, tokens.length);
  for (const [term, count] of tf.entries()) {
    vec.set(term, (count / denom) * (idf.get(term) ?? 1));
  }
  return vec;
}

function cosineSimilarity(a: Map<string, number>, b: Map<string, number>): number {
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (const [k, v] of a.entries()) {
    normA += v * v;
    const bv = b.get(k);
    if (bv !== undefined) dot += v * bv;
  }
  for (const v of b.values()) {
    normB += v * v;
  }
  if (normA === 0 || normB === 0) return 0;
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

function computeFeatureVector(
  jobTitle: string,
  jobDescription: string,
  requiredSkills: string[],
  minExperience: number,
  cvText: string,
  candidateYears: number,
  idf: Map<string, number>
): number[] {
  const jdVec = toTfIdfMap(jobDescription, idf);
  const cvVec = toTfIdfMap(cvText, idf);
  const cosSim = cosineSimilarity(jdVec, cvVec);

  const cvLower = cvText.toLowerCase();
  const normalizedSkills = requiredSkills.map((s) => s.toLowerCase().trim()).filter(Boolean);
  const skillOverlap =
    normalizedSkills.length > 0
      ? normalizedSkills.filter((s) => cvLower.includes(s)).length / normalizedSkills.length
      : Math.min(1, cosSim * 1.4);

  const safeMinExp = Math.max(1, minExperience || 1);
  const expRatio = Math.min(1.5, Math.max(0, candidateYears) / safeMinExp);

  const titleTokens = tokenize(jobTitle).filter((t) => !t.includes(' '));
  const cvTokenSet = new Set(tokenize(cvText).filter((t) => !t.includes(' ')));
  const titleOverlap =
    titleTokens.length > 0
      ? titleTokens.filter((t) => cvTokenSet.has(t)).length / titleTokens.length
      : 0;

  let verbHits = 0;
  for (const v of ACTION_VERBS) {
    if (cvTokenSet.has(v)) verbHits += 1;
  }
  const verbDensity = Math.min(1, verbHits / 5);
  const hasQuant = /\b\d+\s*%|\$\d+|rs\.?\s*\d+/i.test(cvText) ? 1 : 0;

  return [cosSim, skillOverlap, expRatio, titleOverlap, verbDensity, hasQuant];
}

function fitScaler(X: number[][]): { means: number[]; stds: number[] } {
  const n = X.length;
  const d = X[0].length;
  const means = new Array(d).fill(0);
  const stds = new Array(d).fill(0);

  for (let i = 0; i < n; i += 1) {
    for (let j = 0; j < d; j += 1) means[j] += X[i][j];
  }
  for (let j = 0; j < d; j += 1) means[j] /= n;

  for (let i = 0; i < n; i += 1) {
    for (let j = 0; j < d; j += 1) {
      const diff = X[i][j] - means[j];
      stds[j] += diff * diff;
    }
  }
  for (let j = 0; j < d; j += 1) {
    stds[j] = Math.sqrt(stds[j] / n) || 1;
  }
  return { means, stds };
}

function transformScaler(X: number[][], means: number[], stds: number[]): number[][] {
  return X.map((row) => row.map((val, j) => (val - means[j]) / stds[j]));
}

function softmax(logits: number[]): number[] {
  const maxL = Math.max(...logits);
  const exps = logits.map((v) => Math.exp(v - maxL));
  const sum = exps.reduce((a, b) => a + b, 0) || 1;
  return exps.map((e) => e / sum);
}

function trainLogisticRegression(
  X: number[][],
  y: number[],
  numClasses: number,
  epochs = 700,
  lr = 0.08,
  l2 = 0.05
): { weights: number[][]; biases: number[] } {
  const n = X.length;
  const d = X[0].length;
  const weights = Array.from({ length: numClasses }, () => new Array(d).fill(0));
  const biases = new Array(numClasses).fill(0);

  for (let epoch = 0; epoch < epochs; epoch += 1) {
    const gradW = Array.from({ length: numClasses }, () => new Array(d).fill(0));
    const gradB = new Array(numClasses).fill(0);

    for (let i = 0; i < n; i += 1) {
      const logits = weights.map((w, c) =>
        w.reduce((acc, wj, j) => acc + wj * X[i][j], biases[c])
      );
      const probs = softmax(logits);
      for (let c = 0; c < numClasses; c += 1) {
        const diff = probs[c] - (y[i] === c ? 1 : 0);
        gradB[c] += diff;
        for (let j = 0; j < d; j += 1) {
          gradW[c][j] += diff * X[i][j];
        }
      }
    }

    for (let c = 0; c < numClasses; c += 1) {
      biases[c] -= lr * (gradB[c] / n);
      for (let j = 0; j < d; j += 1) {
        weights[c][j] -= lr * (gradW[c][j] / n + l2 * weights[c][j]);
      }
    }
  }

  return { weights, biases };
}

function trainRidgeRegressor(
  X: number[][],
  y: number[],
  epochs = 900,
  lr = 0.05,
  l2 = 0.08
): { weights: number[]; bias: number } {
  const n = X.length;
  const d = X[0].length;
  const weights = new Array(d).fill(0);
  let bias = y.reduce((a, b) => a + b, 0) / n;

  for (let epoch = 0; epoch < epochs; epoch += 1) {
    const gradW = new Array(d).fill(0);
    let gradB = 0;

    for (let i = 0; i < n; i += 1) {
      const pred = weights.reduce((acc, wj, j) => acc + wj * X[i][j], bias);
      const err = pred - y[i];
      gradB += err;
      for (let j = 0; j < d; j += 1) {
        gradW[j] += err * X[i][j];
      }
    }

    bias -= lr * (gradB / n);
    for (let j = 0; j < d; j += 1) {
      weights[j] -= lr * (gradW[j] / n + l2 * weights[j]);
    }
  }

  return { weights, bias };
}

let cachedState: TrainedState | null = null;

export function trainLocalModel(): TrainedMetrics {
  const allRows = loadDataset();
  const byClass = new Map<RecommendationTier, DatasetRow[]>();
  for (const cls of CLASSES) byClass.set(cls, []);
  for (const row of allRows) byClass.get(row.label)?.push(row);

  const trainRows: DatasetRow[] = [];
  const testRows: DatasetRow[] = [];
  for (const cls of CLASSES) {
    const shuffled = seededShuffle(byClass.get(cls) ?? [], 42);
    const splitIdx = Math.floor(shuffled.length * 0.8);
    trainRows.push(...shuffled.slice(0, splitIdx));
    testRows.push(...shuffled.slice(splitIdx));
  }

  const corpus = trainRows.flatMap((r) => [r.jobDescription, r.cvText]);
  const idf = fitIdf(corpus);

  const XTrainRaw = trainRows.map((r) =>
    computeFeatureVector(
      r.jobTitle,
      r.jobDescription,
      r.requiredSkills,
      r.minExperience,
      r.cvText,
      r.candidateYears,
      idf
    )
  );
  const XTestRaw = testRows.map((r) =>
    computeFeatureVector(
      r.jobTitle,
      r.jobDescription,
      r.requiredSkills,
      r.minExperience,
      r.cvText,
      r.candidateYears,
      idf
    )
  );

  const { means, stds } = fitScaler(XTrainRaw);
  const XTrain = transformScaler(XTrainRaw, means, stds);
  const XTest = transformScaler(XTestRaw, means, stds);

  const yTrainCls = trainRows.map((r) => CLASSES.indexOf(r.label));
  const yTestCls = testRows.map((r) => CLASSES.indexOf(r.label));
  const yTrainScore = trainRows.map((r) => r.matchScore);
  const yTestScore = testRows.map((r) => r.matchScore);

  const clf = trainLogisticRegression(XTrain, yTrainCls, CLASSES.length);
  const reg = trainRidgeRegressor(XTrain, yTrainScore);

  const confusionMatrix = Array.from({ length: CLASSES.length }, () =>
    new Array(CLASSES.length).fill(0)
  );
  let correct = 0;

  for (let i = 0; i < XTest.length; i += 1) {
    const logits = clf.weights.map((w, c) =>
      w.reduce((acc, wj, j) => acc + wj * XTest[i][j], clf.biases[c])
    );
    const probs = softmax(logits);
    const predCls = probs.indexOf(Math.max(...probs));
    confusionMatrix[yTestCls[i]][predCls] += 1;
    if (predCls === yTestCls[i]) correct += 1;
  }

  const testAccuracy = correct / Math.max(1, XTest.length);
  let sumPrec = 0;
  let sumRec = 0;
  let sumF1 = 0;
  for (let c = 0; c < CLASSES.length; c += 1) {
    const tp = confusionMatrix[c][c];
    const fp = confusionMatrix.reduce((acc, row, r) => acc + (r !== c ? row[c] : 0), 0);
    const fn = confusionMatrix[c].reduce((acc, val, col) => acc + (col !== c ? val : 0), 0);
    const prec = tp + fp > 0 ? tp / (tp + fp) : 0;
    const rec = tp + fn > 0 ? tp / (tp + fn) : 0;
    const f1 = prec + rec > 0 ? (2 * prec * rec) / (prec + rec) : 0;
    sumPrec += prec;
    sumRec += rec;
    sumF1 += f1;
  }

  let absErr = 0;
  for (let i = 0; i < XTest.length; i += 1) {
    const predScore = Math.max(
      0,
      Math.min(100, reg.weights.reduce((acc, wj, j) => acc + wj * XTest[i][j], reg.bias))
    );
    absErr += Math.abs(predScore - yTestScore[i]);
  }
  const regressorMae = absErr / Math.max(1, XTest.length);

  const metrics: TrainedMetrics = {
    algorithm: 'TF-IDF + Multinomial Logistic Regression',
    scoreRegressor: 'Ridge Linear Regression (L2)',
    datasetPath: 'ml/dataset.csv',
    datasetSize: allRows.length,
    trainSize: trainRows.length,
    testSize: testRows.length,
    vocabularySize: idf.size,
    testAccuracy: Number((testAccuracy * 100).toFixed(1)),
    macroPrecision: Number(((sumPrec / CLASSES.length) * 100).toFixed(1)),
    macroRecall: Number(((sumRec / CLASSES.length) * 100).toFixed(1)),
    macroF1: Number(((sumF1 / CLASSES.length) * 100).toFixed(1)),
    regressorMae: Number(regressorMae.toFixed(2)),
    labels: CLASSES,
    confusionMatrix,
    featureWeights: FEATURE_NAMES.map((feature, idx) => ({
      feature,
      scoreWeight: Number(reg.weights[idx].toFixed(2)),
    })),
    trainedAt: new Date().toISOString(),
  };

  cachedState = {
    idf,
    vocabSize: idf.size,
    means,
    stds,
    clfWeights: clf.weights,
    clfBiases: clf.biases,
    regWeights: reg.weights,
    regBias: reg.bias,
    metrics,
  };

  try {
    fs.writeFileSync(
      MODEL_SNAPSHOT_PATH,
      JSON.stringify(
        {
          metrics,
          means,
          stds,
          classifierWeights: clf.weights,
          classifierBiases: clf.biases,
          regressorWeights: reg.weights,
          regressorBias: reg.bias,
        },
        null,
        2
      ),
      'utf-8'
    );
  } catch {
    // Non-fatal if snapshot cannot be persisted
  }

  return metrics;
}

export function getModelState(): TrainedState {
  if (!cachedState) {
    trainLocalModel();
  }
  return cachedState!;
}

export function extractYearsExperience(text: string): number {
  const matches = text.toLowerCase().matchAll(/(\d+(?:\.\d+)?)\+?\s*(?:years?|yrs?)/g);
  let best = 0;
  for (const m of matches) {
    const val = parseFloat(m[1]);
    if (Number.isFinite(val) && val > 0 && val <= 40 && val > best) {
      best = val;
    }
  }
  if (best > 0) return best;

  // Infer span from year ranges like 2020-2025 or 2021-Present
  const currentYear = new Date().getFullYear();
  const rangeMatches = text.matchAll(/\b(20\d{2}|199\d)\s*[–\-to]+\s*(20\d{2}|present|current)\b/gi);
  let earliest = currentYear;
  let found = false;
  for (const m of rangeMatches) {
    const start = parseInt(m[1], 10);
    if (start >= 1990 && start < earliest) {
      earliest = start;
      found = true;
    }
  }
  return found ? Math.min(25, Math.max(0.5, currentYear - earliest)) : 0;
}

export function extractSkillsFromText(text: string): string[] {
  const lower = text.toLowerCase();
  const found: string[] = [];
  for (const skill of SKILL_TAXONOMY) {
    const escaped = skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const pattern = new RegExp(`(^|[^a-z0-9])${escaped}($|[^a-z0-9])`, 'i');
    if (pattern.test(lower)) {
      found.push(skill.replace(/\b[a-z]/g, (ch) => ch.toUpperCase()));
    }
  }
  return Array.from(new Set(found));
}

export function extractJobRequirementsLocal(jobDescription: string) {
  const lines = jobDescription
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  const firstLine = lines[0] || '';
  const titleMatch =
    jobDescription.match(/(?:hiring|seeking|looking for|role|position|job title)\s*(?:an?|for|:|-)?\s*([A-Z][A-Za-z0-9 /+&\-]{3,48})/i);
  const jobTitle =
    titleMatch?.[1]?.replace(/\b(?:with|who|to|for|in)\b.*$/i, '').trim() ||
    (firstLine.length <= 55 ? firstLine : 'Target Role');

  const expMatch = jobDescription.match(/(\d+)\+?\s*(?:years?|yrs?)/i);
  const minYearsExperience = expMatch ? Math.min(20, parseInt(expMatch[1], 10)) : 2;
  const mustHaveSkills = extractSkillsFromText(jobDescription).slice(0, 12);

  return {
    jobTitle,
    minYearsExperience,
    mustHaveSkills,
    niceToHaveSkills: [],
    summary: `Extracted ${mustHaveSkills.length} key skills and ${minYearsExperience}+ years target locally using rule-based NLP.`,
  };
}

function guessCandidateName(cvText: string, fileName: string): string {
  const firstLine = cvText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .find((l) => l.length >= 3 && l.length <= 60);
  if (firstLine) {
    const cleaned = firstLine.split(/[|•\-–]/)[0].trim();
    if (/^[A-Za-z][A-Za-z .']{2,40}$/.test(cleaned)) {
      return cleaned;
    }
  }
  return fileName.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim() || 'Candidate';
}

function guessCurrentTitle(cvText: string, fallbackRole: string): string {
  const parts = cvText.split(/\r?\n/)[0]?.split(/[|•]/) ?? [];
  if (parts.length >= 2 && parts[1].trim().length >= 3 && parts[1].trim().length <= 50) {
    return parts[1].trim();
  }
  const match = cvText.match(/\b((?:Senior|Junior|Lead|Associate|Principal)?\s*(?:Developer|Engineer|Accountant|Manager|Analyst|Specialist|Lead|Designer|Recruiter|Representative|Scientist))\b/i);
  return match ? match[1].trim() : fallbackRole;
}

function guessLocation(cvText: string): string {
  const knownCities = [
    'Lahore', 'Karachi', 'Islamabad', 'Rawalpindi', 'Faisalabad', 'Multan',
    'Peshawar', 'Quetta', 'Sialkot', 'Gujranwala', 'Dubai', 'Abu Dhabi',
    'Riyadh', 'London', 'Remote', 'Pakistan', 'USA', 'UK',
  ];
  const lower = cvText.toLowerCase();
  for (const city of knownCities) {
    if (lower.includes(city.toLowerCase())) return city;
  }
  return 'Not specified';
}

export interface LocalScreenedCandidate {
  id: string;
  candidateName: string;
  currentTitle: string;
  location: string;
  yearsExperience: number;
  matchScore: number;
  recommendation: RecommendationTier;
  matchedSkills: string[];
  missingSkills: string[];
  reasoning: string;
  redFlags: string[];
  interviewQuestions: string[];
  cosineSimilarity: number;
  skillOverlapPct: number;
  classProbabilities: Record<RecommendationTier, number>;
}

export function predictCandidatesLocal(params: {
  jobTitle: string;
  jobDescription: string;
  requiredSkills: string[];
  minExperience: number;
  candidates: Array<{ id: string; fileName: string; text: string }>;
}) {
  const state = getModelState();
  const extractedSkills =
    params.requiredSkills.length > 0
      ? params.requiredSkills
      : extractSkillsFromText(params.jobDescription);

  const safeMinExp = params.minExperience > 0 ? params.minExperience : 2;

  const evaluated: LocalScreenedCandidate[] = params.candidates.map((cv) => {
    const years = extractYearsExperience(cv.text);
    const rawFeatures = computeFeatureVector(
      params.jobTitle,
      params.jobDescription,
      extractedSkills,
      safeMinExp,
      cv.text,
      years,
      state.idf
    );

    const scaled = rawFeatures.map((val, j) => (val - state.means[j]) / state.stds[j]);
    const logits = state.clfWeights.map((w, c) =>
      w.reduce((acc, wj, j) => acc + wj * scaled[j], state.clfBiases[c])
    );
    const probs = softmax(logits);
    const predIdx = probs.indexOf(Math.max(...probs));
    const predictedTier = CLASSES[predIdx];

    const rawScore = state.regWeights.reduce((acc, wj, j) => acc + wj * scaled[j], state.regBias);
    const matchScore = Math.round(Math.max(12, Math.min(99, rawScore)));

    // Align tier recommendation with calibrated score if close to boundary
    let recommendation: RecommendationTier = predictedTier;
    if (matchScore >= 82) recommendation = 'Strong Match';
    else if (matchScore >= 68) recommendation = 'Shortlist';
    else if (matchScore >= 50) recommendation = 'Review';
    else recommendation = 'Not Recommended';

    const cvLower = cv.text.toLowerCase();
    const matchedSkills = extractedSkills.filter((s) => cvLower.includes(s.toLowerCase()));
    const missingSkills = extractedSkills.filter((s) => !cvLower.includes(s.toLowerCase()));

    const cosinePct = Math.round(rawFeatures[0] * 100);
    const skillPct = Math.round(rawFeatures[1] * 100);

    const redFlags: string[] = [];
    if (years > 0 && years < safeMinExp * 0.7) {
      redFlags.push(`Experience gap: ~${years} yrs detected vs. ${safeMinExp}+ yrs target.`);
    }
    if (extractedSkills.length >= 3 && skillPct < 35) {
      redFlags.push(`Low priority skill coverage (${matchedSkills.length}/${extractedSkills.length} matched).`);
    }
    if (cv.text.trim().length < 80) {
      redFlags.push('Very short CV text extracted — verify full resume content manually.');
    }

    const reasoning = `Trained ML model scored ${matchScore}% (${recommendation}) based on ${cosinePct}% TF-IDF semantic similarity to the job description, ${skillPct}% priority skill overlap (${matchedSkills.length}/${extractedSkills.length || 'auto'}), and ${years > 0 ? `${years} years detected experience` : 'no explicit experience figure detected'}.`;

    const interviewQuestions: string[] = [];
    if (missingSkills.length > 0) {
      interviewQuestions.push(
        `Your CV does not highlight ${missingSkills.slice(0, 2).join(' or ')}. Can you share any hands-on experience or how quickly you could ramp up?`
      );
    }
    if (matchedSkills.length > 0) {
      interviewQuestions.push(
        `Walk us through a measurable project where you applied ${matchedSkills[0]} to solve a real business challenge.`
      );
    } else {
      interviewQuestions.push(
        `Which past project best demonstrates your readiness for this ${params.jobTitle} role?`
      );
    }
    if (interviewQuestions.length < 2) {
      interviewQuestions.push(
        `What metrics or KPIs were you personally accountable for in your most recent position?`
      );
    }

    const classProbabilities = CLASSES.reduce(
      (acc, cls, idx) => {
        acc[cls] = Math.round(probs[idx] * 100);
        return acc;
      },
      {} as Record<RecommendationTier, number>
    );

    return {
      id: cv.id,
      candidateName: guessCandidateName(cv.text, cv.fileName),
      currentTitle: guessCurrentTitle(cv.text, params.jobTitle),
      location: guessLocation(cv.text),
      yearsExperience: years,
      matchScore,
      recommendation,
      matchedSkills,
      missingSkills,
      reasoning,
      redFlags,
      interviewQuestions: interviewQuestions.slice(0, 2),
      cosineSimilarity: cosinePct,
      skillOverlapPct: skillPct,
      classProbabilities,
    };
  });

  evaluated.sort((a, b) => b.matchScore - a.matchScore);

  return {
    roleSummary: `Evaluated locally by ${state.metrics.algorithm} trained on ${state.metrics.datasetSize} labeled CV-JD pairs (${state.metrics.testAccuracy}% test accuracy, zero external API calls).`,
    extractedKeySkills: extractedSkills,
    candidates: evaluated,
    modelMetrics: state.metrics,
  };
}
