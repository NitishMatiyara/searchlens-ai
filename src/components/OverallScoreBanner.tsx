'use client';

import React, { useEffect, useState } from 'react';
import type { AnalysisReport } from '@/types/report';

interface OverallScoreBannerProps {
  report: AnalysisReport;
  analyzedUrl: string;
}

function getOverallGrade(score: number): { grade: string; color: string; label: string } {
  if (score >= 85) return { grade: 'A', color: 'text-success', label: 'Excellent' };
  if (score >= 70) return { grade: 'B', color: 'text-primary', label: 'Good' };
  if (score >= 55) return { grade: 'C', color: 'text-warning', label: 'Average' };
  if (score >= 40) return { grade: 'D', color: 'text-orange-400', label: 'Below Average' };
  return { grade: 'F', color: 'text-destructive', label: 'Needs Urgent Attention' };
}

export default function OverallScoreBanner({ report, analyzedUrl }: OverallScoreBannerProps) {
  const overallScore = Math.round(
    (report.seoScore + report.technicalScore + report.contentScore + report.aiVisibilityScore) / 4
  );

  const [displayScore, setDisplayScore] = useState(0);
  const grade = getOverallGrade(overallScore);

  useEffect(() => {
    let start = 0;
    const duration = 1500;
    const step = 16;
    const increment = overallScore / (duration / step);

    const counter = setInterval(() => {
      start += increment;
      if (start >= overallScore) {
        setDisplayScore(overallScore);
        clearInterval(counter);
      } else {
        setDisplayScore(Math.floor(start));
      }
    }, step);

    return () => clearInterval(counter);
  }, [overallScore]);

  const circumference = 2 * Math.PI * 52;
  const strokeDashoffset = circumference - (overallScore / 100) * circumference;

  return (
    <div className="glass-card rounded-2xl border border-border/60 p-6 sm:p-8 mb-6 relative overflow-hidden">
      {/* Background blobs */}
      <div className="absolute -top-16 -left-16 w-48 h-48 blob-blue opacity-40 pointer-events-none" />
      <div className="absolute -bottom-16 -right-16 w-48 h-48 blob-purple opacity-30 pointer-events-none" />

      <div className="relative flex flex-col sm:flex-row items-center gap-6">
        {/* Large circular gauge */}
        <div className="relative flex-shrink-0 w-[140px] h-[140px]">
          <svg width="140" height="140" viewBox="0 0 140 140" className="-rotate-90" aria-hidden="true">
            <defs>
              <linearGradient id="overall-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#2563eb" />
                <stop offset="50%" stopColor="#8b5cf6" />
                <stop offset="100%" stopColor="#60a5fa" />
              </linearGradient>
            </defs>
            <circle cx="70" cy="70" r="52" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="10" />
            <circle
              cx="70"
              cy="70"
              r="52"
              fill="none"
              stroke="url(#overall-grad)"
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              style={{
                transition: 'stroke-dashoffset 1.6s cubic-bezier(0.4, 0, 0.2, 1)',
                filter: 'drop-shadow(0 0 12px rgba(37, 99, 235, 0.5))',
              }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-4xl font-bold tabular-nums gradient-text">{displayScore}</span>
            <span className="text-xs text-muted-foreground font-medium">/100</span>
          </div>
        </div>

        {/* Score info */}
        <div className="flex-1 text-center sm:text-left">
          <div className="flex items-center justify-center sm:justify-start gap-2 mb-1">
            <span className={`text-4xl font-black ${grade.color}`}>{grade.grade}</span>
            <div>
              <p className="text-lg font-bold text-foreground">Overall Score</p>
              <p className={`text-sm font-semibold ${grade.color}`}>{grade.label}</p>
            </div>
          </div>

          <div className="flex items-center justify-center sm:justify-start gap-2 mt-3 mb-4">
            <svg className="w-4 h-4 text-muted-foreground flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064" />
            </svg>
            <span className="text-sm text-muted-foreground font-mono truncate max-w-[280px]">
              {analyzedUrl}
            </span>
          </div>

          {/* Mini score breakdown */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: 'SEO', score: report.seoScore, color: 'text-primary' },
              { label: 'Technical', score: report.technicalScore, color: 'text-accent' },
              { label: 'Content', score: report.contentScore, color: 'text-success' },
              { label: 'AI Visibility', score: report.aiVisibilityScore, color: 'text-warning' },
            ].map((item) => (
              <div key={`banner-score-${item.label}`} className="text-center bg-muted/30 rounded-xl p-2.5">
                <div className={`text-lg font-bold tabular-nums ${item.color}`}>{item.score}</div>
                <div className="text-xs text-muted-foreground font-medium">{item.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Timestamp */}
        <div className="absolute top-4 right-4 sm:top-6 sm:right-6 text-right">
          <div className="flex items-center gap-1.5 badge-gradient px-2.5 py-1 rounded-full">
            <span className="w-1.5 h-1.5 rounded-full bg-success animate-pulse-slow" />
            <span className="text-xs text-muted-foreground font-medium">Analysis Complete</span>
          </div>
        </div>
      </div>
    </div>
  );
}