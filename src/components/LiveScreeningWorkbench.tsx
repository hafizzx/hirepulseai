import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  BarChart3,
  Bookmark,
  ChevronDown,
  ChevronUp,
  Download,
  Eye,
  EyeOff,
  FileText,
  History,
  Loader2,
  Plus,
  RefreshCw,
  RotateCcw,
  Trash2,
  Upload,
} from 'lucide-react';
import { CVEntry, ModelMetrics, RecommendationTier, ScreenedCandidate, ScreeningResult } from '../types';

const HISTORY_STORAGE_KEY = 'hirepulse_cv_history_v1';

const TIER_FILTERS: Array<'All' | RecommendationTier> = [
  'All',
  'Strong Match',
  'Shortlist',
  'Review',
  'Not Recommended',
];

function getTierStyles(tier: RecommendationTier): { text: string; bar: string } {
  switch (tier) {
    case 'Strong Match':
      return { text: 'text-emerald-700', bar: 'bg-emerald-600' };
    case 'Shortlist':
      return { text: 'text-cobalt-700', bar: 'bg-cobalt-600' };
    case 'Review':
      return { text: 'text-amber-700', bar: 'bg-amber-500' };
    case 'Not Recommended':
      return { text: 'text-rose-700', bar: 'bg-rose-500' };
  }
}

function anonymizeLabel(index: number): string {
  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  return `Candidate ${letters[index % letters.length]}${index >= 26 ? Math.floor(index / 26) : ''}`;
}

export function LiveScreeningWorkbench() {
  const [jobTitle, setJobTitle] = useState<string>('');
  const [minExperience, setMinExperience] = useState<number>(0);
  const [skillsInput, setSkillsInput] = useState<string>('');
  const [jobDescription, setJobDescription] = useState<string>('');
  const [cvs, setCvs] = useState<CVEntry[]>([]);

  const [newCvName, setNewCvName] = useState<string>('');
  const [newCvText, setNewCvText] = useState<string>('');
  const [isDragging, setIsDragging] = useState<boolean>(false);

  const [isParsingJd, setIsParsingJd] = useState<boolean>(false);
  const [isScreening, setIsScreening] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [result, setResult] = useState<ScreeningResult | null>(null);

  const [tierFilter, setTierFilter] = useState<'All' | RecommendationTier>('All');
  const [blindMode, setBlindMode] = useState<boolean>(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>([]);
  const [history, setHistory] = useState<ScreeningResult[]>([]);
  const [showHistory, setShowHistory] = useState<boolean>(false);
  const [metrics, setMetrics] = useState<ModelMetrics | null>(null);
  const [showMetricsReport, setShowMetricsReport] = useState<boolean>(false);
  const [isRetraining, setIsRetraining] = useState<boolean>(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(HISTORY_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as ScreeningResult[];
        if (Array.isArray(parsed)) {
          setHistory(parsed.slice(0, 8));
        }
      }
    } catch {
      // Ignore storage access errors
    }

    fetch('/api/ml/metrics')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && typeof data.testAccuracy === 'number') {
          setMetrics(data as ModelMetrics);
        }
      })
      .catch(() => {
        // Non-fatal if metrics fail to load
      });
  }, []);

  const handleRetrainModel = async () => {
    setIsRetraining(true);
    setErrorMessage(null);
    try {
      const res = await fetch('/api/ml/retrain', { method: 'POST' });
      const data = await res.json();
      if (res.ok && data.metrics) {
        setMetrics(data.metrics as ModelMetrics);
      } else {
        setErrorMessage(data.error || 'Could not retrain model.');
      }
    } catch {
      setErrorMessage('Network error while retraining model.');
    } finally {
      setIsRetraining(false);
    }
  };

  const persistHistory = (entry: ScreeningResult) => {
    setHistory((prev) => {
      const updated = [entry, ...prev].slice(0, 8);
      try {
        localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // Ignore storage quota errors
      }
      return updated;
    });
  };

  const handleResetAll = () => {
    setJobTitle('');
    setMinExperience(0);
    setSkillsInput('');
    setJobDescription('');
    setCvs([]);
    setNewCvName('');
    setNewCvText('');
    setResult(null);
    setErrorMessage(null);
    setTierFilter('All');
    setExpandedId(null);
    setBookmarkedIds([]);
  };

  const handleAnalyzeJD = async () => {
    setErrorMessage(null);
    if (jobDescription.trim().length < 20) {
      setErrorMessage('Please paste a job description of at least 20 characters before extracting skills.');
      return;
    }

    setIsParsingJd(true);
    try {
      const response = await fetch('/api/parse-jd', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jobDescription }),
      });
      const data = await response.json();
      if (!response.ok) {
        setErrorMessage(data.error || 'Could not analyze the job description.');
        return;
      }
      if (data.jobTitle) setJobTitle(String(data.jobTitle));
      if (typeof data.minYearsExperience === 'number') setMinExperience(Math.max(0, Math.round(data.minYearsExperience)));
      if (Array.isArray(data.mustHaveSkills)) {
        setSkillsInput(data.mustHaveSkills.join(', '));
      }
    } catch {
      setErrorMessage('Network error while analyzing job description. Please try again.');
    } finally {
      setIsParsingJd(false);
    }
  };

  const fileToBase64 = (file: File): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const resultStr = String(reader.result || '');
        const commaIndex = resultStr.indexOf(',');
        resolve(commaIndex >= 0 ? resultStr.slice(commaIndex + 1) : resultStr);
      };
      reader.onerror = () => reject(reader.error || new Error('Failed to read file'));
      reader.readAsDataURL(file);
    });

  const handleFilesSelected = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const additions: CVEntry[] = [];
    const maxFileBytes = 5 * 1024 * 1024;

    for (const file of Array.from(fileList)) {
      if (cvs.length + additions.length >= 15) break;
      if (file.size > maxFileBytes) {
        setErrorMessage(`File "${file.name}" exceeds 5 MB. Please upload a smaller file.`);
        continue;
      }

      const lower = file.name.toLowerCase();
      const mime = (file.type || '').toLowerCase();
      const isPdf = lower.endsWith('.pdf') || mime === 'application/pdf';
      const isWord =
        lower.endsWith('.docx') ||
        lower.endsWith('.doc') ||
        mime.includes('wordprocessingml') ||
        mime === 'application/msword';
      const isImage =
        lower.endsWith('.png') ||
        lower.endsWith('.jpg') ||
        lower.endsWith('.jpeg') ||
        lower.endsWith('.webp') ||
        mime.startsWith('image/');
      const isText =
        lower.endsWith('.txt') ||
        lower.endsWith('.md') ||
        lower.endsWith('.csv') ||
        lower.endsWith('.rtf') ||
        mime.startsWith('text/');

      try {
        if (isPdf || isWord || isImage) {
          const base64Data = await fileToBase64(file);
          additions.push({
            id: `cv-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            fileName: file.name,
            text: '',
            data: base64Data,
            mimeType:
              mime ||
              (isPdf
                ? 'application/pdf'
                : lower.endsWith('.docx')
                  ? 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
                  : lower.endsWith('.doc')
                    ? 'application/msword'
                    : 'image/jpeg'),
            sizeBytes: file.size,
          });
        } else if (isText) {
          const text = await file.text();
          if (text.trim().length > 0) {
            additions.push({
              id: `cv-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
              fileName: file.name,
              text: text.trim().slice(0, 8000),
              mimeType: mime || 'text/plain',
              sizeBytes: file.size,
            });
          }
        } else {
          setErrorMessage(
            `Format not recognized for "${file.name}". Accepted formats: PDF, DOCX, DOC, TXT, MD, CSV, RTF, PNG, JPG, WEBP.`
          );
        }
      } catch {
        setErrorMessage(`Could not read "${file.name}". Please try uploading it again.`);
      }
    }

    if (additions.length > 0) {
      setCvs((prev) => [...prev, ...additions]);
      setErrorMessage(null);
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleAddPastedCV = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCvText.trim()) return;
    if (cvs.length >= 15) {
      setErrorMessage('You can screen up to 15 CVs per batch.');
      return;
    }
    const cleanName = newCvName.trim() || `Candidate_${cvs.length + 1}_CV.txt`;
    setCvs((prev) => [
      ...prev,
      {
        id: `cv-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        fileName: cleanName.endsWith('.txt') ? cleanName : `${cleanName}.txt`,
        text: newCvText.trim().slice(0, 6000),
      },
    ]);
    setNewCvName('');
    setNewCvText('');
    setErrorMessage(null);
  };

  const handleRemoveCV = (id: string) => {
    setCvs((prev) => prev.filter((item) => item.id !== id));
  };

  const handleRunScreening = async () => {
    setErrorMessage(null);
    if (jobDescription.trim().length < 20) {
      setErrorMessage('Please paste your job description (at least 20 characters) before screening.');
      return;
    }
    if (cvs.length === 0) {
      setErrorMessage('Please paste or upload at least one candidate CV to evaluate.');
      return;
    }

    setIsScreening(true);
    try {
      const requiredSkills = skillsInput
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      const response = await fetch('/api/screen-cvs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jobTitle: jobTitle.trim() || 'Target Role',
          jobDescription,
          requiredSkills,
          minExperience,
          cvs,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        setErrorMessage(data.error || 'Failed to screen candidates.');
        return;
      }

      const completeResult: ScreeningResult = {
        ...data,
        jobTitle: jobTitle.trim() || 'Target Role',
      };

      setResult(completeResult);
      setTierFilter('All');
      setBookmarkedIds([]);
      setExpandedId(completeResult.candidates?.[0]?.id ?? null);
      persistHistory(completeResult);
    } catch {
      setErrorMessage('Unable to reach the screening service. Please try again.');
    } finally {
      setIsScreening(false);
    }
  };

  const toggleBookmark = (id: string) => {
    setBookmarkedIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  const filteredCandidates = useMemo<ScreenedCandidate[]>(() => {
    if (!result) return [];
    if (tierFilter === 'All') return result.candidates;
    return result.candidates.filter((c) => c.recommendation === tierFilter);
  }, [result, tierFilter]);

  const handleExportCSV = () => {
    if (!result) return;
    const headers = [
      'Rank',
      'Candidate',
      'Current Title',
      'Location',
      'Years Experience',
      'Match Score (%)',
      'Recommendation',
      'Matched Skills',
      'Missing Skills',
      'Reasoning',
      'Shortlisted',
    ];
    const rows = result.candidates.map((c, idx) => [
      String(idx + 1),
      blindMode ? anonymizeLabel(idx) : c.candidateName,
      c.currentTitle,
      blindMode ? 'Hidden' : c.location,
      String(c.yearsExperience),
      String(c.matchScore),
      c.recommendation,
      c.matchedSkills.join('; '),
      c.missingSkills.join('; '),
      c.reasoning.replace(/"/g, '""'),
      bookmarkedIds.includes(c.id) ? 'Yes' : 'No',
    ]);
    const csvContent =
      [headers, ...rows].map((row) => row.map((cell) => `"${cell}"`).join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${(result.jobTitle || 'shortlist').toLowerCase().replace(/[^a-z0-9]+/g, '_')}_shortlist.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const strongCount = result?.candidates.filter((c) => c.recommendation === 'Strong Match').length ?? 0;
  const shortlistCount = result?.candidates.filter((c) => c.recommendation === 'Shortlist').length ?? 0;
  const hasInputs = Boolean(jobTitle || jobDescription || skillsInput || cvs.length > 0 || result);

  return (
    <section id="live-workbench" className="bg-white py-20 lg:py-24 border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-cobalt-700 mb-2">Trained Local ML Engine · Zero External API</p>
            <h2
              className="text-3xl sm:text-4xl font-bold tracking-tight text-navy-900"
              style={{ textWrap: 'balance' }}
            >
              Paste Your Job Description &amp; CVs
            </h2>
            <p className="mt-3 text-base text-slate-600 leading-relaxed">
              Powered by a locally trained TF-IDF + Multinomial Logistic Regression &amp; Ridge Regression model built on <span className="font-mono text-xs text-navy-900">ml/dataset.csv</span>. Upload PDF, DOCX, DOC, TXT, MD, CSV, or RTF files — no external API keys required.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {metrics && (
              <button
                type="button"
                onClick={() => setShowMetricsReport((prev) => !prev)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-navy-900 bg-cobalt-50 hover:bg-cobalt-100 border border-cobalt-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <BarChart3 className="w-3.5 h-3.5 text-cobalt-700" />
                <span>Model Report ({metrics.testAccuracy}% Acc)</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleRetrainModel}
              disabled={isRetraining}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRetraining ? 'animate-spin' : ''}`} />
              <span>{isRetraining ? 'Training...' : 'Retrain Model'}</span>
            </button>
            {hasInputs && (
              <button
                type="button"
                onClick={handleResetAll}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Clear Form</span>
              </button>
            )}
            {history.length > 0 && (
              <button
                type="button"
                onClick={() => setShowHistory((prev) => !prev)}
                className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <History className="w-3.5 h-3.5" />
                <span>Saved Runs ({history.length})</span>
              </button>
            )}
          </div>
        </div>

        {/* Trained Model Performance & Confusion Matrix Panel */}
        {showMetricsReport && metrics && (
          <div className="mt-6 p-5 bg-surface-canvas border border-slate-200 rounded-xl space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-4">
              <div>
                <h3 className="text-sm font-bold text-navy-900">{metrics.algorithm}</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Score Regressor: {metrics.scoreRegressor} · Dataset: {metrics.datasetPath} ({metrics.trainSize} train / {metrics.testSize} test) · Vocab: {metrics.vocabularySize.toLocaleString('en-US')} n-grams
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowMetricsReport(false)}
                className="text-xs font-medium text-slate-500 hover:text-navy-900 cursor-pointer"
              >
                Close
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
              <div className="bg-white border border-slate-200 rounded-lg p-3">
                <p className="text-[11px] text-slate-500">Test Accuracy</p>
                <p className="font-mono text-lg font-semibold text-navy-900 tabular-nums mt-0.5">{metrics.testAccuracy}%</p>
              </div>
              <div className="bg-white border border-slate-200 rounded-lg p-3">
                <p className="text-[11px] text-slate-500">Macro Precision</p>
                <p className="font-mono text-lg font-semibold text-navy-900 tabular-nums mt-0.5">{metrics.macroPrecision}%</p>
              </div>
              <div className="bg-white border border-slate-200 rounded-lg p-3">
                <p className="text-[11px] text-slate-500">Macro Recall</p>
                <p className="font-mono text-lg font-semibold text-navy-900 tabular-nums mt-0.5">{metrics.macroRecall}%</p>
              </div>
              <div className="bg-white border border-slate-200 rounded-lg p-3">
                <p className="text-[11px] text-slate-500">Macro F1</p>
                <p className="font-mono text-lg font-semibold text-emerald-700 tabular-nums mt-0.5">{metrics.macroF1}%</p>
              </div>
              <div className="bg-white border border-slate-200 rounded-lg p-3">
                <p className="text-[11px] text-slate-500">Score MAE</p>
                <p className="font-mono text-lg font-semibold text-navy-900 tabular-nums mt-0.5">{metrics.regressorMae} pts</p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div>
                <p className="text-xs font-semibold text-navy-900 mb-2">Held-Out Test Confusion Matrix</p>
                <div className="overflow-x-auto table-scroll bg-white border border-slate-200 rounded-lg">
                  <table className="w-full text-xs text-center border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                        <th className="py-2 px-2 text-left font-medium">Actual / Pred</th>
                        {metrics.labels.map((lbl) => (
                          <th key={lbl} className="py-2 px-2 font-medium whitespace-nowrap">
                            {lbl.split(' ')[0]}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-mono tabular-nums">
                      {metrics.confusionMatrix.map((row, rIdx) => (
                        <tr key={metrics.labels[rIdx]}>
                          <td className="py-2 px-2 text-left font-sans font-medium text-slate-700 whitespace-nowrap">
                            {metrics.labels[rIdx]}
                          </td>
                          {row.map((val, cIdx) => (
                            <td
                              key={cIdx}
                              className={`py-2 px-2 ${
                                rIdx === cIdx ? 'font-semibold text-emerald-800 bg-emerald-50/70' : val > 0 ? 'text-amber-700 bg-amber-50/50' : 'text-slate-400'
                              }`}
                            >
                              {val}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-navy-900 mb-2">Learned Ridge Feature Weights</p>
                <div className="bg-white border border-slate-200 rounded-lg p-3.5 space-y-2.5">
                  {metrics.featureWeights.map((fw) => (
                    <div key={fw.feature} className="flex items-center justify-between gap-3 text-xs">
                      <span className="text-slate-700">{fw.feature}</span>
                      <span className={`font-mono font-semibold tabular-nums ${fw.scoreWeight >= 0 ? 'text-cobalt-700' : 'text-slate-500'}`}>
                        {fw.scoreWeight >= 0 ? `+${fw.scoreWeight}` : fw.scoreWeight}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* History panel */}
        {showHistory && history.length > 0 && (
          <div className="mt-6 p-4 bg-surface-canvas border border-slate-200 rounded-xl">
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm font-semibold text-navy-900">Recent Shortlists (saved in your browser)</p>
              <button
                type="button"
                onClick={() => setShowHistory(false)}
                className="text-xs font-medium text-slate-500 hover:text-navy-900 cursor-pointer"
              >
                Close
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {history.map((item, idx) => (
                <button
                  key={`${item.screenedAt}-${idx}`}
                  type="button"
                  onClick={() => {
                    setResult(item);
                    setExpandedId(item.candidates?.[0]?.id ?? null);
                    setShowHistory(false);
                  }}
                  className="text-left p-3 bg-white border border-slate-200 hover:border-cobalt-500 rounded-lg transition-colors cursor-pointer"
                >
                  <p className="text-xs font-semibold text-navy-900 truncate">
                    {item.jobTitle || 'Screened Role'}
                  </p>
                  <p className="text-xs text-slate-500 mt-1 tabular-nums">
                    {item.candidates.length} CVs · Top {item.candidates[0]?.matchScore ?? 0}%
                  </p>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Main 2-column Workbench */}
        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Input Panel */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <label htmlFor="wb-job-title" className="text-sm font-semibold text-navy-900">
                  1. Job Role &amp; Description
                </label>
                <button
                  type="button"
                  onClick={handleAnalyzeJD}
                  disabled={isParsingJd || jobDescription.trim().length < 20}
                  className="text-xs font-semibold text-cobalt-700 hover:text-navy-900 transition-colors disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {isParsingJd ? 'Extracting...' : 'Auto-Extract Skills'}
                </button>
              </div>
              <input
                id="wb-job-title"
                type="text"
                value={jobTitle}
                onChange={(e) => setJobTitle(e.target.value)}
                placeholder="Enter job title (optional)"
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-navy-900 focus:outline-none focus:ring-2 focus:ring-cobalt-600 focus:border-cobalt-600"
              />

              <textarea
                rows={5}
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="Paste the complete job description here..."
                className="mt-3 w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-navy-900 leading-relaxed focus:outline-none focus:ring-2 focus:ring-cobalt-600 focus:border-cobalt-600"
              />

              <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label htmlFor="wb-skills" className="block text-xs font-medium text-slate-600 mb-1">
                    Priority Skills (comma separated)
                  </label>
                  <input
                    id="wb-skills"
                    type="text"
                    value={skillsInput}
                    onChange={(e) => setSkillsInput(e.target.value)}
                    placeholder="e.g., React, Sales, Excel"
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg text-navy-900 focus:outline-none focus:ring-2 focus:ring-cobalt-600"
                  />
                </div>
                <div>
                  <label htmlFor="wb-exp" className="block text-xs font-medium text-slate-600 mb-1">
                    Min Years
                  </label>
                  <input
                    id="wb-exp"
                    type="number"
                    min={0}
                    max={25}
                    value={minExperience}
                    onChange={(e) => setMinExperience(Math.max(0, Number(e.target.value)))}
                    className="w-full px-3 py-2 text-xs font-mono tabular-nums bg-white border border-slate-300 rounded-lg text-navy-900 focus:outline-none focus:ring-2 focus:ring-cobalt-600"
                  />
                </div>
              </div>
            </div>

            {/* CVs input & upload */}
            <div className="pt-5 border-t border-slate-200">
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="text-sm font-semibold text-navy-900">
                  2. Add Candidate CVs ({cvs.length}/15)
                </span>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-navy-900 hover:text-cobalt-700 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload CV Files</span>
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.doc,.docx,.txt,.md,.csv,.rtf,.png,.jpg,.jpeg,.webp,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain,image/*"
                  multiple
                  onChange={(e) => handleFilesSelected(e.target.files)}
                  className="hidden"
                />
              </div>

              <form onSubmit={handleAddPastedCV} className="p-4 bg-surface-canvas border border-slate-200 rounded-lg space-y-2.5">
                <input
                  type="text"
                  value={newCvName}
                  onChange={(e) => setNewCvName(e.target.value)}
                  placeholder="Candidate label or name (optional)"
                  className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cobalt-600"
                />
                <textarea
                  rows={4}
                  value={newCvText}
                  onChange={(e) => setNewCvText(e.target.value)}
                  placeholder="Paste candidate CV text (summary, experience, skills, education)..."
                  className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cobalt-600"
                />
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[11px] text-slate-500">
                    Or drag &amp; drop files below
                  </span>
                  <button
                    type="submit"
                    disabled={!newCvText.trim()}
                    className="inline-flex items-center gap-1 px-3.5 py-1.5 text-xs font-semibold text-white bg-navy-900 hover:bg-cobalt-700 disabled:opacity-40 disabled:cursor-not-allowed rounded-md cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add CV</span>
                  </button>
                </div>
              </form>

              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                  void handleFilesSelected(e.dataTransfer.files);
                }}
                className={`mt-3 p-3 rounded-lg border border-dashed text-center text-xs transition-colors ${
                  isDragging
                    ? 'border-cobalt-600 bg-cobalt-50 text-cobalt-700'
                    : 'border-slate-300 bg-white text-slate-500'
                }`}
              >
                Drop PDF, DOCX, DOC, TXT, MD, CSV, RTF, or scanned image CVs here (max 5 MB each)
              </div>

              {cvs.length > 0 && (
                <ul className="mt-3 divide-y divide-slate-200 border border-slate-200 rounded-lg bg-white max-h-48 overflow-y-auto">
                  {cvs.map((cv) => {
                    const ext = cv.fileName.includes('.')
                      ? cv.fileName.split('.').pop()?.toUpperCase() || 'FILE'
                      : 'TEXT';
                    const sizeLabel = cv.sizeBytes
                      ? cv.sizeBytes >= 1024 * 1024
                        ? `${(cv.sizeBytes / (1024 * 1024)).toFixed(1)} MB`
                        : `${Math.max(1, Math.round(cv.sizeBytes / 1024))} KB`
                      : `${cv.text.trim().split(/\s+/).length}w`;
                    return (
                    <li key={cv.id} className="px-3.5 py-2.5 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <FileText className="w-4 h-4 text-slate-400 shrink-0" />
                        <span className="text-xs font-medium text-navy-900 truncate">{cv.fileName}</span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-[11px] font-mono text-slate-400 tabular-nums">
                          {ext} · {sizeLabel}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRemoveCV(cv.id)}
                          aria-label={`Remove ${cv.fileName}`}
                          className="p-1 text-slate-400 hover:text-rose-600 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {errorMessage && (
              <div
                role="alert"
                className="flex items-start gap-2.5 p-3.5 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-800"
              >
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <span>{errorMessage}</span>
              </div>
            )}

            <button
              type="button"
              onClick={handleRunScreening}
              disabled={isScreening || cvs.length === 0 || jobDescription.trim().length < 20}
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold text-white bg-cobalt-700 hover:bg-navy-900 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt-600"
            >
              {isScreening ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Screening {cvs.length} CVs...</span>
                </>
              ) : (
                <span>Rank {cvs.length > 0 ? `${cvs.length} ` : ''}Candidate {cvs.length === 1 ? 'CV' : 'CVs'}</span>
              )}
            </button>
          </div>

          {/* Right Results Panel */}
          <div className="lg:col-span-7 bg-surface-canvas border border-slate-200 rounded-xl p-5 sm:p-6 min-h-[540px] flex flex-col">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200">
              <div>
                <h3 className="text-base font-semibold text-navy-900">Ranked Shortlist Output</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {result
                    ? `${result.candidates.length} screened · ${strongCount} Strong Match · ${shortlistCount} Shortlist`
                    : 'Waiting for your job description and candidate CVs'}
                </p>
              </div>

              {result && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setBlindMode((prev) => !prev)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      blindMode
                        ? 'bg-navy-900 text-white border-navy-900'
                        : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    {blindMode ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    <span>Blind Mode</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleExportCSV}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-navy-900 bg-white border border-slate-200 hover:border-slate-300 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Export CSV</span>
                  </button>
                </div>
              )}
            </div>

            {isScreening ? (
              <div className="flex-1 flex flex-col items-center justify-center py-16 text-center">
                <Loader2 className="w-8 h-8 text-cobalt-700 animate-spin mb-4" />
                <p className="text-sm font-semibold text-navy-900">Evaluating your candidate CVs...</p>
                <p className="text-xs text-slate-500 mt-1 max-w-sm">
                  Matching skills, years of experience, role alignment, and generating interview questions.
                </p>
              </div>
            ) : !result ? (
              <div className="flex-1 flex flex-col items-center justify-center py-16 text-center px-6">
                <FileText className="w-10 h-10 text-slate-300 mb-3" />
                <p className="text-base font-semibold text-navy-900">Ready when you are</p>
                <p className="text-sm text-slate-500 mt-1.5 max-w-md leading-relaxed">
                  Paste your job description in Step 1, add one or more candidate CVs in Step 2, and click <strong className="font-semibold text-navy-900">Rank Candidate CVs</strong>. Raw CV text is never saved on our server — only summary counts are logged to CSV.
                </p>
              </div>
            ) : (
              <div className="flex-1 flex flex-col">
                <p className="mt-4 text-xs text-slate-600 leading-relaxed">{result.roleSummary}</p>

                {/* Filter tabs */}
                <div className="mt-4 flex flex-wrap items-center gap-1.5">
                  {TIER_FILTERS.map((tier) => {
                    const count =
                      tier === 'All'
                        ? result.candidates.length
                        : result.candidates.filter((c) => c.recommendation === tier).length;
                    const active = tierFilter === tier;
                    return (
                      <button
                        key={tier}
                        type="button"
                        onClick={() => setTierFilter(tier)}
                        className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          active
                            ? 'bg-white text-navy-900 border border-slate-300 font-semibold'
                            : 'text-slate-600 hover:text-navy-900 hover:bg-slate-200/60 border border-transparent'
                        }`}
                      >
                        {tier} ({count})
                      </button>
                    );
                  })}
                </div>

                {/* Ranked candidates */}
                <div className="mt-4 space-y-3">
                  {filteredCandidates.length === 0 ? (
                    <div className="p-8 text-center text-xs text-slate-500 bg-white border border-slate-200 rounded-lg">
                      No candidates matched the &ldquo;{tierFilter}&rdquo; filter.
                    </div>
                  ) : (
                    filteredCandidates.map((candidate) => {
                      const rankIndex = result.candidates.findIndex((c) => c.id === candidate.id);
                      const isExpanded = expandedId === candidate.id;
                      const isBookmarked = bookmarkedIds.includes(candidate.id);
                      const tierStyle = getTierStyles(candidate.recommendation);

                      return (
                        <div
                          key={candidate.id}
                          className="bg-white border border-slate-200 rounded-lg overflow-hidden"
                        >
                          <div className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div className="flex items-start gap-3 min-w-0">
                              <span className="font-mono text-sm font-semibold text-slate-400 tabular-nums mt-0.5 shrink-0">
                                #{rankIndex + 1}
                              </span>
                              <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                                  <h4 className="text-sm font-bold text-navy-900 truncate">
                                    {blindMode ? anonymizeLabel(rankIndex) : candidate.candidateName}
                                  </h4>
                                  <span aria-hidden="true" className="text-slate-300">·</span>
                                  <span className={`text-xs font-semibold ${tierStyle.text}`}>
                                    {candidate.recommendation}
                                  </span>
                                </div>
                                <p className="text-xs text-slate-500 mt-0.5 truncate">
                                  {candidate.currentTitle}
                                  {!blindMode && candidate.location ? ` · ${candidate.location}` : ''}
                                  {` · ${candidate.yearsExperience} yrs`}
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center gap-4 shrink-0">
                              <div className="w-28">
                                <div className="flex items-center justify-between text-xs mb-1">
                                  <span className="text-slate-500">Match</span>
                                  <span className="font-mono font-semibold text-navy-900 tabular-nums">
                                    {candidate.matchScore}%
                                  </span>
                                </div>
                                <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                  <div
                                    className={`h-full rounded-full ${tierStyle.bar}`}
                                    style={{ width: `${Math.min(100, Math.max(0, candidate.matchScore))}%` }}
                                  />
                                </div>
                              </div>

                              <button
                                type="button"
                                onClick={() => toggleBookmark(candidate.id)}
                                aria-label={isBookmarked ? 'Remove from shortlist' : 'Bookmark to shortlist'}
                                className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                                  isBookmarked
                                    ? 'text-cobalt-700 bg-cobalt-50'
                                    : 'text-slate-400 hover:text-navy-900 hover:bg-slate-100'
                                }`}
                              >
                                <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-current' : ''}`} />
                              </button>

                              <button
                                type="button"
                                onClick={() => setExpandedId(isExpanded ? null : candidate.id)}
                                aria-expanded={isExpanded}
                                className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-navy-900 cursor-pointer"
                              >
                                <span>{isExpanded ? 'Hide' : 'Details'}</span>
                                {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                              </button>
                            </div>
                          </div>

                          {isExpanded && (
                            <div className="px-4 pb-4 pt-3 border-t border-slate-100 bg-slate-50/70 space-y-3 text-xs">
                              <div>
                                <p className="font-semibold text-navy-900 mb-1">ML Evaluation Rationale</p>
                                <p className="text-slate-700 leading-relaxed">{candidate.reasoning}</p>
                              </div>

                              {(typeof candidate.cosineSimilarity === 'number' || candidate.classProbabilities) && (
                                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                                  {typeof candidate.cosineSimilarity === 'number' && (
                                    <div className="bg-white border border-slate-200 rounded-md p-2">
                                      <p className="text-[10px] text-slate-500">TF-IDF Cosine</p>
                                      <p className="font-mono font-semibold text-navy-900 tabular-nums">{candidate.cosineSimilarity}%</p>
                                    </div>
                                  )}
                                  {typeof candidate.skillOverlapPct === 'number' && (
                                    <div className="bg-white border border-slate-200 rounded-md p-2">
                                      <p className="text-[10px] text-slate-500">Skill Overlap</p>
                                      <p className="font-mono font-semibold text-navy-900 tabular-nums">{candidate.skillOverlapPct}%</p>
                                    </div>
                                  )}
                                  {candidate.classProbabilities && (
                                    <div className="col-span-2 bg-white border border-slate-200 rounded-md p-2">
                                      <p className="text-[10px] text-slate-500 mb-0.5">Model Class Probabilities</p>
                                      <p className="font-mono text-[11px] text-slate-700 tabular-nums truncate">
                                        {Object.entries(candidate.classProbabilities)
                                          .map(([k, v]) => `${k.split(' ')[0]} ${v}%`)
                                          .join(' · ')}
                                      </p>
                                    </div>
                                  )}
                                </div>
                              )}

                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                                <div>
                                  <p className="font-semibold text-emerald-800 mb-1">Matched Skills</p>
                                  <p className="text-slate-700 leading-relaxed">
                                    {candidate.matchedSkills.length > 0
                                      ? candidate.matchedSkills.join(', ')
                                      : 'No direct core matches listed'}
                                  </p>
                                </div>
                                <div>
                                  <p className="font-semibold text-slate-700 mb-1">Missing / Unclear Skills</p>
                                  <p className="text-slate-600 leading-relaxed">
                                    {candidate.missingSkills.length > 0
                                      ? candidate.missingSkills.join(', ')
                                      : 'Covers all primary listed skills'}
                                  </p>
                                </div>
                              </div>

                              {candidate.redFlags && candidate.redFlags.length > 0 && (
                                <div className="pt-1">
                                  <p className="font-semibold text-rose-700 mb-1">Considerations / Gaps</p>
                                  <ul className="list-disc list-inside text-slate-700 space-y-0.5">
                                    {candidate.redFlags.map((flag, i) => (
                                      <li key={i}>{flag}</li>
                                    ))}
                                  </ul>
                                </div>
                              )}

                              {candidate.interviewQuestions && candidate.interviewQuestions.length > 0 && (
                                <div className="pt-2 border-t border-slate-200/70">
                                  <p className="font-semibold text-navy-900 mb-1">Suggested Interview Questions</p>
                                  <ol className="list-decimal list-inside text-slate-700 space-y-1">
                                    {candidate.interviewQuestions.map((q, i) => (
                                      <li key={i} className="leading-relaxed">{q}</li>
                                    ))}
                                  </ol>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
