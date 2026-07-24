export interface QuickWin {
  title: string;
  impact: string;
  effort: 'Low' | 'Medium' | 'High';
  category: string;
}

export interface AnalysisReport {
  seoScore: number;
  technicalScore: number;
  contentScore: number;
  aiVisibilityScore: number;
  issues: string[];
  recommendations: string[];
  quickWins?: QuickWin[];
  aiSearchSummary?: string;
}

export interface AnalysisState {
  status: 'idle' | 'loading' | 'success' | 'error';
  loadingStep: number;
  report: AnalysisReport | null;
  error: string | null;
  analyzedUrl: string;
}

export interface ExtractedData {
  url: string;
  title: string;
  metaDescription: string;
  h1Tags: string[];
  h2Tags: string[];
  h3Tags: string[];
  canonicalUrl: string;
  schemaTypes: string[];
  robotsMeta: string;
  bodyText: string;
  totalImages: number;
  imagesWithAlt: number;
  imagesWithoutAlt: number;
  internalLinksCount: number;
  externalLinksCount: number;
  wordCount: number;
  hasViewport: boolean;
  hasOpenGraph: boolean;
  hasTwitterCard: boolean;
  pageLoadHint: string;
}

export interface ApiAnalyzeRequest {
  url: string;
}

export interface ApiAnalyzeResponse {
  success: boolean;
  report?: AnalysisReport;
  error?: string;
}

export interface ShareableReport {
  id: string;
  url: string;
  report: AnalysisReport;
  createdAt: string;
}