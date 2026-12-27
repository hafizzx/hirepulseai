export interface CVEntry {
  id: string;
  fileName: string;
  text: string;
  data?: string;
  mimeType?: string;
  sizeBytes?: number;
}

export type RecommendationTier = 'Strong Match' | 'Shortlist' | 'Review' | 'Not Recommended';

export interface ModelMetrics {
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

export interface ScreenedCandidate {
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
  cosineSimilarity?: number;
  skillOverlapPct?: number;
  classProbabilities?: Record<RecommendationTier, number>;
}

export interface ScreeningResult {
  runId?: string;
  roleSummary: string;
  extractedKeySkills: string[];
  candidates: ScreenedCandidate[];
  screenedAt: string;
  jobTitle?: string;
  modelMetrics?: ModelMetrics;
}

export interface PricingPlan {
  id: string;
  name: string;
  monthlyPricePkr: number;
  cvsLimit: string;
  cvNumeric: number;
  jobsLimit: string;
  validity: string;
  ctaLabel: string;
  featured?: boolean;
  highlightNote?: string;
  perCvCostLabel: string;
}

export interface FooterDoc {
  label: string;
  category: string;
  title: string;
  summary: string;
  highlights: string[];
}

export interface TestimonialItem {
  name: string;
  role: string;
  language: 'Roman Urdu' | 'English';
  quote: string;
  avatar: string;
  initials: string;
}

export type CurrencyCode = 'PKR' | 'USD' | 'AED';
