'use client';

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import type { ShareableReport } from '@/types/report';
import ScoreCard from '@/components/ScoreCard';
import IssueList from '@/components/IssueList';
import RecommendationList from '@/components/RecommendationList';
import OverallScoreBanner from '@/components/OverallScoreBanner';
import QuickWinsPanel from '@/components/QuickWinsPanel';
import AISearchPanel from '@/components/AISearchPanel';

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

export default function ReportPage() {
  const params = useParams();
  const id = params?.id as string;
  const [data, setData] = useState<ShareableReport | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!id) return;
    try {
      const stored = localStorage.getItem(`searchlens_report_${id}`);
      if (stored) {
        setData(JSON.parse(stored) as ShareableReport);
      } else {
        setNotFound(true);
      }
    } catch {
      setNotFound(true);
    }
  }, [id]);

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const handlePrint = () => {
    window.print();
  };

  if (notFound) {
    return (
      <div className="min-h-screen bg-background text-foreground flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <div className="text-5xl mb-4">🔍</div>
          <h1 className="text-2xl font-bold text-foreground mb-2">Report Not Found</h1>
          <p className="text-muted-foreground text-sm mb-6">
            This report link may have expired or was generated in a different browser session.
          </p>
          <Link
            href="/"
            className="btn-primary px-6 py-3 rounded-xl text-primary-foreground font-semibold text-sm inline-flex items-center gap-2"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Analyze a New Site
          </Link>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen bg-background text-foreground flex items-center justify-center">
        <div className="flex items-center gap-3 text-muted-foreground">
          <div className="w-5 h-5 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
          <span className="text-sm">Loading report...</span>
        </div>
      </div>
    );
  }

  const { report, url, createdAt } = data;

  let formattedDate = '';
  try {
    formattedDate = new Date(createdAt).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  } catch {
    formattedDate = createdAt;
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Print-friendly header */}
      <div className="border-b border-border/40 bg-background/95 backdrop-blur-xl print:bg-white print:border-gray-200">
        <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <AppLogo size={36} />
              <div>
                <div className="font-bold text-base text-foreground">
                  SearchLens <span className="gradient-text-blue">AI</span>
                </div>
                <div className="text-xs text-muted-foreground">SEO Analysis Report</div>
              </div>
            </div>

            {/* Action buttons — hidden on print */}
            <div className="flex items-center gap-2 print:hidden">
              <button
                onClick={handleCopyLink}
                className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-card border border-border/60 text-sm text-foreground/80 hover:text-foreground hover:border-border transition-all duration-200"
              >
                {copied ? (
                  <>
                    <svg className="w-4 h-4 text-success" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    <span className="text-success">Copied!</span>
                  </>
                ) : (
                  <>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                    <span>Copy Link</span>
                  </>
                )}
              </button>
              <button
                onClick={handlePrint}
                className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-card border border-border/60 text-sm text-foreground/80 hover:text-foreground hover:border-border transition-all duration-200"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                </svg>
                <span>Print / PDF</span>
              </button>
              <Link
                href="/"
                className="btn-primary px-3 py-2 rounded-lg text-primary-foreground font-semibold text-sm inline-flex items-center gap-1.5"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                New Analysis
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Report content */}
      <main className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Report meta */}
        <div className="mb-6">
          <div className="inline-flex items-center gap-2 badge-gradient px-4 py-2 rounded-full mb-3">
            <span className="w-2 h-2 rounded-full bg-success" />
            <span className="text-sm font-semibold text-foreground/90">Analysis Complete</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground mb-1">
            SEO Report
          </h1>
          <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
              </svg>
              <a href={url} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline font-medium truncate max-w-xs">
                {url}
              </a>
            </span>
            {formattedDate && (
              <span className="flex items-center gap-1.5">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                {formattedDate}
              </span>
            )}
          </div>
        </div>

        {/* Overall score */}
        <OverallScoreBanner report={report} analyzedUrl={url} />

        {/* Score cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
          <ScoreCard title="SEO Score" score={report.seoScore} icon="🔍" color="blue" description="On-page SEO signals, meta tags, heading structure" delay={0} />
          <ScoreCard title="Technical Score" score={report.technicalScore} icon="⚙️" color="purple" description="Canonicals, viewport, schema, crawlability" delay={0} />
          <ScoreCard title="Content Score" score={report.contentScore} icon="📝" color="green" description="Content depth, word count, E-E-A-T signals" delay={0} />
          <ScoreCard title="AI Visibility" score={report.aiVisibilityScore} icon="🤖" color="amber" description="ChatGPT, Gemini, Perplexity citation readiness" delay={0} />
        </div>

        {/* AI Search + Quick Wins */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
          {report.aiSearchSummary && (
            <AISearchPanel summary={report.aiSearchSummary} analyzedUrl={url} />
          )}
          {report.quickWins && report.quickWins.length > 0 && (
            <QuickWinsPanel quickWins={report.quickWins} />
          )}
        </div>

        {/* Issues + Recommendations */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-8">
          <IssueList issues={report.issues} />
          <RecommendationList recommendations={report.recommendations} />
        </div>

        {/* Footer */}
        <div className="text-center border-t border-border/40 pt-6">
          <p className="text-xs text-muted-foreground">
            Generated by <span className="text-primary font-medium">SearchLens AI</span> · Powered by Google Gemini
          </p>
        </div>
      </main>
    </div>
  );
}
