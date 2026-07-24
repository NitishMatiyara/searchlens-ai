'use client';

import React, { useState, useRef, useCallback } from 'react';
import type { AnalysisState } from '@/types/report';
import type { ApiAnalyzeResponse } from '@/types/report';
import Navbar from '@/components/Navbar';
import LoadingState from '@/components/LoadingState';
import ScoreCard from '@/components/ScoreCard';
import IssueList from '@/components/IssueList';
import RecommendationList from '@/components/RecommendationList';
import OverallScoreBanner from '@/components/OverallScoreBanner';
import QuickWinsPanel from '@/components/QuickWinsPanel';
import AISearchPanel from '@/components/AISearchPanel';

const LOADING_STEP_DURATIONS = [2000, 2500, 2500, 3000, 2000];

const FEATURES = [
  {
    id: 'feature-technical',
    icon: '🔍',
    title: 'Technical SEO Audit',
    description:
      'Crawl errors, meta tags, canonical URLs, robots directives, viewport, Open Graph — every technical signal that affects rankings.',
    color: 'border-primary/20 hover:border-primary/40',
    iconBg: 'bg-primary/10',
  },
  {
    id: 'feature-content',
    icon: '📊',
    title: 'Content Quality Score',
    description:
      'Heading structure analysis, content depth evaluation, keyword optimization signals, and E-E-A-T scoring.',
    color: 'border-accent/20 hover:border-accent/40',
    iconBg: 'bg-accent/10',
  },
  {
    id: 'feature-ai',
    icon: '🤖',
    title: 'AI Visibility Score',
    description:
      'Measure how well AI engines like ChatGPT, Gemini, Groq and Perplexity can understand, extract answers from, and cite your content.',
    color: 'border-success/20 hover:border-success/40',
    iconBg: 'bg-success/10',
  },
  {
    id: 'feature-geo',
    icon: '🎯',
    title: 'GEO & AEO Analysis',
    description:
      'Generative Engine Optimization and Answer Engine Optimization — the new frontier of search that most agencies ignore.',
    color: 'border-warning/20 hover:border-warning/40',
    iconBg: 'bg-warning/10',
  },
  {
    id: 'feature-schema',
    icon: '📋',
    title: 'Schema.org Detection',
    description:
      'Detect and validate all structured data types — Article, FAQPage, Product, Organization, BreadcrumbList, and more.',
    color: 'border-primary/20 hover:border-primary/40',
    iconBg: 'bg-primary/10',
  },
  {
    id: 'feature-recommendations',
    icon: '⚡',
    title: 'Instant Recommendations',
    description:
      'AI-generated, prioritized action items specific to your website — not generic checklists, but targeted improvements.',
    color: 'border-accent/20 hover:border-accent/40',
    iconBg: 'bg-accent/10',
  },
];

const STATS = [
  { id: 'stat-sites', value: '10,000+', label: 'Sites Analyzed' },
  { id: 'stat-categories', value: '4', label: 'Score Categories' },
  { id: 'stat-groq', value: 'Groq', label: 'AI Engine' },
  { id: 'stat-realtime', value: 'Real-time', label: 'Analysis Speed' },
];

const HOW_IT_WORKS = [
  {
    id: 'step-enter',
    step: '01',
    icon: '🌐',
    title: 'Enter Your URL',
    description:
      'Paste any website URL. SearchLens AI downloads the live page HTML — no browser extension needed.',
  },
  {
    id: 'step-analyze',
    step: '02',
    icon: '🤖',
    title: 'AI Analyzes Everything',
    description:
      'Groq AI evaluates 40+ SEO signals including title tags, schema markup, content depth, and AI visibility factors.',
  },
  {
    id: 'step-report',
    step: '03',
    icon: '📝',
    title: 'Get Your Report',
    description:
      'Receive 4 scored categories, a prioritized issues list, and specific recommendations — in under 20 seconds.',
  },
];

function normalizeUrl(input: string): string {
  const trimmed = input.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return trimmed;
  }
  return 'https://' + trimmed;
}

function isValidUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export default function LandingPage() {
  const [url, setUrl] = useState('');
  const [urlError, setUrlError] = useState('');
  const [shareId, setShareId] = useState<string | null>(null);
  const [shareCopied, setShareCopied] = useState(false);
  const [analysisState, setAnalysisState] = useState<AnalysisState>({
    status: 'idle',
    loadingStep: 0,
    report: null,
    error: null,
    analyzedUrl: '',
  });

  const resultsRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const scrollToResults = useCallback(() => {
    setTimeout(() => {
      resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
  }, []);

  const runLoadingSteps = useCallback(
    (onComplete: () => void) => {
      let step = 0;
      setAnalysisState((prev) => ({ ...prev, loadingStep: 0 }));

      const advance = () => {
        if (step < LOADING_STEP_DURATIONS.length - 1) {
          step++;
          setAnalysisState((prev) => ({ ...prev, loadingStep: step }));
          // Don't schedule more steps — the fetch completion will handle the final state
        }
      };

      // Schedule intermediate steps (not the last one — that waits for fetch)
      let elapsed = 0;
      for (let i = 1; i < LOADING_STEP_DURATIONS.length - 1; i++) {
        elapsed += LOADING_STEP_DURATIONS[i - 1];
        const capturedElapsed = elapsed;
        setTimeout(() => {
          setAnalysisState((prev) => {
            if (prev.status === 'loading') {
              return { ...prev, loadingStep: i };
            }
            return prev;
          });
        }, capturedElapsed);
      }

      onComplete();
    },
    []
  );

  const handleAnalyze = useCallback(async () => {
    setUrlError('');

    if (!url.trim()) {
      setUrlError('Please enter a website URL to analyze.');
      inputRef.current?.focus();
      return;
    }

    const normalized = normalizeUrl(url);
    if (!isValidUrl(normalized)) {
      setUrlError('Please enter a valid URL — e.g., wildnettechnologies.com or https://example.com');
      inputRef.current?.focus();
      return;
    }

    setAnalysisState({
      status: 'loading',
      loadingStep: 0,
      report: null,
      error: null,
      analyzedUrl: normalized,
    });

    scrollToResults();

    // Run loading steps while fetch is in progress
    runLoadingSteps(async () => {
      try {
        // Backend integration point: POST /api/analyze — replace with real endpoint in production
        const response = await fetch('/api/analyze', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ url: normalized }),
        });

        const data: ApiAnalyzeResponse = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(
            data.error ?? `Server error ${response.status} — please try again.`
          );
        }

        if (!data.report) {
          throw new Error('No report data received from server.');
        }

        // Advance to final step before showing results
        setAnalysisState((prev) => ({
          ...prev,
          loadingStep: LOADING_STEP_DURATIONS.length - 1,
        }));

        // Brief pause on final step for polish
        await new Promise((resolve) => setTimeout(resolve, 800));

        // Generate share ID and save to localStorage
        const reportId = Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
        try {
          localStorage.setItem(
            `searchlens_report_${reportId}`,
            JSON.stringify({
              id: reportId,
              url: normalized,
              report: data.report,
              createdAt: new Date().toISOString(),
            })
          );
          setShareId(reportId);
        } catch {
          // localStorage unavailable — share feature silently disabled
        }

        setAnalysisState({
          status: 'success',
          loadingStep: LOADING_STEP_DURATIONS.length - 1,
          report: data.report,
          error: null,
          analyzedUrl: normalized,
        });

        scrollToResults();
      } catch (err: unknown) {
        const message =
          err instanceof Error
            ? err.message
            : 'Analysis failed — please check the URL and try again.';

        setAnalysisState({
          status: 'error',
          loadingStep: 0,
          report: null,
          error: message,
          analyzedUrl: normalized,
        });

        scrollToResults();
      }
    });
  }, [url, scrollToResults, runLoadingSteps]);

  const handleReset = useCallback(() => {
    setAnalysisState({
      status: 'idle',
      loadingStep: 0,
      report: null,
      error: null,
      analyzedUrl: '',
    });
    setUrl('');
    setUrlError('');
    setShareId(null);
    setShareCopied(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === 'Enter' && analysisState.status !== 'loading') {
        handleAnalyze();
      }
    },
    [handleAnalyze, analysisState.status]
  );

  const isLoading = analysisState.status === 'loading';

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />

      {/* ═══════════════════════════════════════════
          HERO SECTION
      ═══════════════════════════════════════════ */}
      <section className="relative pt-24 pb-16 sm:pt-32 sm:pb-20 overflow-hidden">
        {/* Background effects */}
        <div className="absolute inset-0 hero-glow pointer-events-none" />
        <div className="absolute inset-0 hero-glow-bottom pointer-events-none" />
        <div className="absolute inset-0 bg-grid-pattern pointer-events-none" />

        {/* Decorative blobs */}
        <div
          className="absolute top-32 left-1/4 w-96 h-96 blob-blue pointer-events-none"
          aria-hidden="true"
        />
        <div
          className="absolute top-48 right-1/4 w-80 h-80 blob-purple pointer-events-none"
          aria-hidden="true"
        />

        <div className="relative max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8 xl:px-10">
          <div className="text-center max-w-4xl mx-auto">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 badge-gradient px-4 py-2 rounded-full mb-6">
              <span className="text-base">🚀</span>
              <span className="text-sm font-semibold text-foreground/90 tracking-wide">
                AI-Powered SEO Analysis
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse-slow" />
            </div>

            {/* H1 */}
            <h1 className="text-hero-xl font-black mb-5 tracking-tight">
              <span className="gradient-text">SearchLens AI</span>
            </h1>

            {/* Subtitle */}
            <p className="text-hero-subtitle text-foreground/80 font-medium mb-4 max-w-2xl mx-auto">
              Analyze your website for{' '}
              <span className="text-primary font-semibold">SEO</span>,{' '}
              <span className="text-accent font-semibold">GEO</span>,{' '}
              <span className="text-success font-semibold">AEO</span> and{' '}
              <span className="text-warning font-semibold">AI Visibility</span> in seconds.
            </p>

            <p className="text-sm text-muted-foreground mb-10 max-w-xl mx-auto leading-relaxed">
              Get instant insights on technical SEO, content quality, and how visible your site is
              to AI search engines like ChatGPT, Gemini, Groq &amp; Perplexity.
            </p>

            {/* URL Input */}
            <div className="max-w-2xl mx-auto mb-4">
              <div className="relative flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  {/* Globe icon */}
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none">
                    <svg
                      className="w-5 h-5 text-muted-foreground"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9"
                      />
                    </svg>
                  </div>
                  <input
                    ref={inputRef}
                    type="url"
                    value={url}
                    onChange={(e) => {
                      setUrl(e.target.value);
                      if (urlError) setUrlError('');
                    }}
                    onKeyDown={handleKeyDown}
                    placeholder="Enter website URL — e.g. wildnettechnologies.com"
                    disabled={isLoading}
                    aria-label="Website URL to analyze"
                    className={`w-full pl-12 pr-4 py-4 rounded-xl bg-input border text-foreground placeholder-muted-foreground text-sm sm:text-base font-medium transition-all duration-200 input-glow disabled:opacity-50 disabled:cursor-not-allowed ${
                      urlError ? 'border-destructive' : 'border-border'
                    }`}
                  />
                </div>
                <button
                  onClick={handleAnalyze}
                  disabled={isLoading}
                  aria-label="Analyze website"
                  className="btn-primary px-6 py-4 rounded-xl text-primary-foreground font-semibold text-sm sm:text-base whitespace-nowrap flex items-center justify-center gap-2 min-w-[160px]"
                >
                  {isLoading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      <span>Analyzing...</span>
                    </>
                  ) : (
                    <>
                      <span>Analyze Now</span>
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                      </svg>
                    </>
                  )}
                </button>
              </div>

              {/* URL error */}
              {urlError && (
                <p className="mt-2 text-sm text-destructive flex items-center gap-1.5 text-left">
                  <svg className="w-4 h-4 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                  {urlError}
                </p>
              )}

              {/* Try it hints */}
              <p className="mt-3 text-xs text-muted-foreground">
                Try it:{' '}
                {['wildnettechnologies.com', 'ahrefs.com', 'semrush.com'].map((hint, i) => (
                  <React.Fragment key={`hint-${hint}`}>
                    <button
                      onClick={() => setUrl(hint)}
                      disabled={isLoading}
                      className="text-primary/70 hover:text-primary transition-colors duration-150 hover:underline disabled:opacity-40"
                    >
                      {hint}
                    </button>
                    {i < 2 && <span className="mx-1.5 text-muted">•</span>}
                  </React.Fragment>
                ))}
              </p>
            </div>
          </div>

          {/* Stats row */}
          <div className="mt-14 grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-3xl mx-auto">
            {STATS.map((stat) => (
              <div key={stat.id} className="text-center">
                <div className="text-xl sm:text-2xl font-black gradient-text tabular-nums">
                  {stat.value}
                </div>
                <div className="text-xs sm:text-sm text-muted-foreground font-medium mt-0.5">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════
          LOADING / RESULTS SECTION
      ═══════════════════════════════════════════ */}
      <div ref={resultsRef} className="scroll-mt-20">
        {/* Loading state */}
        {isLoading && (
          <section className="py-12 px-4 sm:px-6 lg:px-8 animate-fade-in">
            <div className="max-w-screen-xl mx-auto">
              <LoadingState currentStep={analysisState.loadingStep} />
            </div>
          </section>
        )}

        {/* Error state */}
        {analysisState.status === 'error' && analysisState.error && (
          <section className="py-12 px-4 sm:px-6 lg:px-8 animate-fade-in-up">
            <div className="max-w-2xl mx-auto">
              <div className="glass-card rounded-2xl p-8 border border-destructive/30 text-center">
                <div className="w-14 h-14 rounded-2xl bg-destructive/15 flex items-center justify-center mx-auto mb-4">
                  <svg className="w-7 h-7 text-destructive" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-2">Analysis Failed</h3>
                <p className="text-sm text-muted-foreground mb-2 leading-relaxed">
                  {analysisState.error}
                </p>
                {analysisState.analyzedUrl && (
                  <p className="text-xs text-muted font-mono mb-6 truncate">
                    URL: {analysisState.analyzedUrl}
                  </p>
                )}
                <button
                  onClick={handleReset}
                  className="btn-primary px-6 py-3 rounded-xl text-primary-foreground font-semibold text-sm inline-flex items-center gap-2"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                  Try Another URL
                </button>
              </div>
            </div>
          </section>
        )}

        {/* Results */}
        {analysisState.status === 'success' && analysisState.report && (
          <section className="py-12 px-4 sm:px-6 lg:px-8 xl:px-10 animate-fade-in-up">
            <div className="max-w-screen-xl mx-auto">
              {/* Section header */}
              <div className="text-center mb-8">
                <div className="inline-flex items-center gap-2 badge-gradient px-4 py-2 rounded-full mb-4">
                  <span className="w-2 h-2 rounded-full bg-success animate-pulse-slow" />
                  <span className="text-sm font-semibold text-foreground/90">Analysis Complete</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-bold text-foreground mb-2">
                  Your SEO Report
                </h2>
                <p className="text-sm text-muted-foreground">
                  Powered by Groq AI — analyzed in real-time
                </p>
              </div>

              {/* Overall score banner */}
              <OverallScoreBanner
                report={analysisState.report}
                analyzedUrl={analysisState.analyzedUrl}
              />

              {/* Score cards — 4 cards in 2x2 or 4-col grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
                <ScoreCard
                  title="SEO Score"
                  score={analysisState.report.seoScore}
                  icon="🔍"
                  color="blue"
                  description="On-page SEO signals, meta tags, heading structure"
                  delay={0}
                />
                <ScoreCard
                  title="Technical Score"
                  score={analysisState.report.technicalScore}
                  icon="⚙️"
                  color="purple"
                  description="Canonicals, viewport, schema, crawlability"
                  delay={150}
                />
                <ScoreCard
                  title="Content Score"
                  score={analysisState.report.contentScore}
                  icon="📝"
                  color="green"
                  description="Content depth, word count, E-E-A-T signals"
                  delay={300}
                />
                <ScoreCard
                  title="AI Visibility"
                  score={analysisState.report.aiVisibilityScore}
                  icon="🤖"
                  color="amber"
                  description="ChatGPT, Gemini, Groq & Perplexity citation readiness"
                  delay={450}
                />
              </div>

              {/* AI Search Sees + Quick Wins — 2 column */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
                {analysisState.report.aiSearchSummary && (
                  <AISearchPanel
                    summary={analysisState.report.aiSearchSummary}
                    analyzedUrl={analysisState.analyzedUrl}
                  />
                )}
                {analysisState.report.quickWins && analysisState.report.quickWins.length > 0 && (
                  <QuickWinsPanel quickWins={analysisState.report.quickWins} />
                )}
              </div>

              {/* Issues + Recommendations — 2 column on large screens */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-8">
                <IssueList issues={analysisState.report.issues} />
                <RecommendationList recommendations={analysisState.report.recommendations} />
              </div>

              {/* Actions row */}
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                <button
                  onClick={handleReset}
                  className="btn-primary px-8 py-4 rounded-xl text-primary-foreground font-semibold text-base inline-flex items-center gap-2.5"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                  Analyze Another URL
                </button>
                {shareId && (
                  <button
                    onClick={() => {
                      const shareUrl = `${window.location.origin}/report/${shareId}`;
                      navigator.clipboard.writeText(shareUrl).then(() => {
                        setShareCopied(true);
                        setTimeout(() => setShareCopied(false), 2500);
                      });
                    }}
                    className="px-8 py-4 rounded-xl font-semibold text-base inline-flex items-center gap-2.5 bg-card border border-border/60 text-foreground hover:border-primary/40 hover:text-primary transition-all duration-200"
                  >
                    {shareCopied ? (
                      <>
                        <svg className="w-5 h-5 text-success" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        <span className="text-success">Link Copied!</span>
                      </>
                    ) : (
                      <>
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                        </svg>
                        Share Report
                      </>
                    )}
                  </button>
                )}
              </div>
              <p className="text-xs text-muted-foreground mt-3 text-center">
                {shareId ? 'Share this report with your team or clients' : 'Try your competitor\'s site or a different page'}
              </p>
            </div>
          </section>
        )}
      </div>

      {/* ═══════════════════════════════════════════
          FEATURES SECTION (shown when idle or after results)
      ═══════════════════════════════════════════ */}
      {analysisState.status !== 'loading' && (
        <section className="py-16 sm:py-20 px-4 sm:px-6 lg:px-8 xl:px-10 relative">
          {/* Divider */}
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-border to-transparent" />

          <div className="max-w-screen-xl mx-auto">
            <div className="text-center mb-12">
              <div className="inline-flex items-center gap-2 badge-gradient px-4 py-2 rounded-full mb-4">
                <span className="text-sm font-semibold text-foreground/90">Full Feature Suite</span>
              </div>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-foreground mb-4">
                Everything You Need to{' '}
                <span className="gradient-text">Dominate Search</span>
              </h2>
              <p className="text-muted-foreground max-w-xl mx-auto text-sm sm:text-base leading-relaxed">
                SearchLens AI covers every dimension of modern SEO — from classic on-page signals
                to next-generation AI search visibility.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 xl:gap-5">
              {FEATURES.map((feature) => (
                <div
                  key={feature.id}
                  className={`glass-card-hover rounded-2xl p-6 border ${feature.color} transition-all duration-300`}
                >
                  <div className={`w-11 h-11 rounded-xl ${feature.iconBg} flex items-center justify-center text-2xl mb-4`}>
                    {feature.icon}
                  </div>
                  <h3 className="text-base font-semibold text-foreground mb-2">{feature.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{feature.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ═══════════════════════════════════════════
          HOW IT WORKS SECTION
      ═══════════════════════════════════════════ */}
      {analysisState.status !== 'loading' && (
        <section className="py-16 sm:py-20 px-4 sm:px-6 lg:px-8 xl:px-10 relative">
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-border to-transparent" />
          <div className="absolute inset-0 hero-glow-bottom pointer-events-none opacity-50" />

          <div className="relative max-w-screen-xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-foreground mb-4">
                How It Works
              </h2>
              <p className="text-muted-foreground max-w-lg mx-auto text-sm sm:text-base">
                From URL to actionable insights in three steps — no setup, no login required.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative">
              {/* Connector lines (desktop) */}
              <div className="hidden md:block absolute top-12 left-1/3 right-1/3 h-px step-connector" aria-hidden="true" />

              {HOW_IT_WORKS.map((step, index) => (
                <div key={step.id} className="text-center relative">
                  {/* Step number */}
                  <div className="inline-flex flex-col items-center mb-6">
                    <div className="relative">
                      <div className="w-20 h-20 rounded-2xl glass-card border border-border/60 flex items-center justify-center text-3xl mb-3 mx-auto animate-float" style={{ animationDelay: `${index * 0.5}s` }}>
                        {step.icon}
                      </div>
                      <div className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-primary flex items-center justify-center">
                        <span className="text-xs font-black text-primary-foreground">{step.step}</span>
                      </div>
                    </div>
                  </div>
                  <h3 className="text-base sm:text-lg font-semibold text-foreground mb-2">
                    {step.title}
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed max-w-[260px] mx-auto">
                    {step.description}
                  </p>
                </div>
              ))}
            </div>

            {/* CTA */}
            <div className="text-center mt-12">
              <button
                onClick={() => {
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                  setTimeout(() => inputRef.current?.focus(), 600);
                }}
                className="btn-primary px-8 py-4 rounded-xl text-primary-foreground font-semibold text-base inline-flex items-center gap-2.5"
              >
                <span>Start Your Free Analysis</span>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
              </button>
            </div>
          </div>
        </section>
      )}

      {/* ═══════════════════════════════════════════
          WILDNET TECHNOLOGIES PITCH BANNER
      ═══════════════════════════════════════════ */}
      {analysisState.status !== 'loading' && (
        <section className="py-12 px-4 sm:px-6 lg:px-8 xl:px-10">
          <div className="max-w-screen-xl mx-auto">
            <div className="glass-card rounded-2xl border border-primary/20 p-6 sm:p-8 relative overflow-hidden">
              <div className="absolute -top-12 -right-12 w-48 h-48 blob-blue opacity-30 pointer-events-none" />
              <div className="absolute -bottom-12 -left-12 w-48 h-48 blob-purple opacity-20 pointer-events-none" />

              <div className="relative flex flex-col sm:flex-row items-center justify-between gap-6">
                <div>
                  <div className="inline-flex items-center gap-2 badge-gradient px-3 py-1.5 rounded-full mb-3">
                    <span className="text-xs font-semibold text-primary">WildNet Technologies</span>
                    <span className="text-xs text-muted-foreground">— 20+ Years of Digital Excellence</span>
                  </div>
                  <h3 className="text-xl sm:text-2xl font-bold text-foreground mb-2">
                    Want this for your clients?
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed max-w-lg">
                    WildNet Technologies specializes in AI SEO, GEO, AEO, and helping brands rank on
                    ChatGPT, Gemini, Groq &amp; Perplexity. 4,100+ brands served. 95% client retention.
                  </p>
                </div>
                <div className="flex flex-col sm:flex-row gap-3 flex-shrink-0">
                  <a
                    href="https://www.wildnettechnologies.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary px-6 py-3 rounded-xl text-primary-foreground font-semibold text-sm text-center inline-flex items-center justify-center gap-2"
                  >
                    Visit WildNet
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                    </svg>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ═══════════════════════════════════════════
          FOOTER
      ═══════════════════════════════════════════ */}
      <footer className="border-t border-border/40 py-8 px-4 sm:px-6 lg:px-8 mt-4">
        <div className="max-w-screen-xl mx-auto">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            {/* Brand */}
            <div className="flex items-center gap-2.5">
              <AppLogo size={28} />
              <div>
                <div className="text-sm font-bold text-foreground">
                  SearchLens <span className="gradient-text-blue">AI</span>
                </div>
                <div className="text-xs text-muted-foreground">
                  A WildNet Technologies Demo
                </div>
              </div>
            </div>

            {/* Center */}
            <p className="text-xs text-muted-foreground text-center">
              Built with SearchLens AI • Powered by{' '}
              <span className="text-primary font-medium">Groq</span>
            </p>

            {/* Links */}
            <div className="flex items-center gap-4">
              {['Privacy', 'Terms', 'Contact'].map((link) => (
                <a
                  key={`footer-${link}`}
                  href="#"
                  className="text-xs text-muted-foreground hover:text-foreground transition-colors duration-200"
                >
                  {link}
                </a>
              ))}
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

// Inline AppLogo usage in footer (direct import to avoid circular reference in this file)
function AppLogo({ size }: { size: number }) {
  return (
    <div
      className="rounded-lg bg-primary/15 border border-primary/30 flex items-center justify-center"
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <svg
        width={size * 0.6}
        height={size * 0.6}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        className="text-primary"
      >
        <circle cx="11" cy="11" r="8" strokeWidth="2" />
        <path d="M21 21l-4.35-4.35" strokeWidth="2" strokeLinecap="round" />
        <circle cx="11" cy="11" r="3" strokeWidth="1.5" />
      </svg>
    </div>
  );
}