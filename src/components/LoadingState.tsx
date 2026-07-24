'use client';

import React, { useEffect, useState } from 'react';

interface LoadingStateProps {
  currentStep: number;
}

const LOADING_STEPS = [
  { icon: '🌐', label: 'Downloading Website...', description: 'Fetching HTML from target URL' },
  { icon: '🔍', label: 'Extracting Metadata...', description: 'Parsing title, meta tags, headings' },
  { icon: '📊', label: 'Analyzing SEO Signals...', description: 'Evaluating on-page SEO factors' },
  { icon: '🤖', label: 'Running AI Analysis...', description: 'Groq AI processing content quality' },
  { icon: '📝', label: 'Generating Report...', description: 'Compiling scores and recommendations' },
];

export default function LoadingState({ currentStep }: LoadingStateProps) {
  const [dots, setDots] = useState('');

  useEffect(() => {
    const interval = setInterval(() => {
      setDots((prev) => (prev.length >= 3 ? '' : prev + '.'));
    }, 400);
    return () => clearInterval(interval);
  }, []);

  const progressPercent = Math.round(((currentStep + 1) / LOADING_STEPS.length) * 100);

  return (
    <div className="w-full max-w-2xl mx-auto animate-fade-in">
      <div className="glass-card rounded-2xl p-8 shadow-card">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/10 border border-primary/20 mb-4">
            <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
          <h3 className="text-xl font-semibold text-foreground mb-1">
            Analyzing Your Website{dots}
          </h3>
          <p className="text-sm text-muted-foreground">
            Our AI is performing a comprehensive audit
          </p>
        </div>

        {/* Progress bar */}
        <div className="mb-6">
          <div className="flex justify-between items-center mb-2">
            <span className="text-xs font-medium text-muted-foreground">Progress</span>
            <span className="text-xs font-semibold text-primary">{progressPercent}%</span>
          </div>
          <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
            <div
              className="h-full loading-bar rounded-full transition-all duration-700 ease-out"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        {/* Steps */}
        <div className="space-y-3">
          {LOADING_STEPS.map((step, index) => {
            const isCompleted = index < currentStep;
            const isCurrent = index === currentStep;
            const isPending = index > currentStep;

            return (
              <div
                key={`loading-step-${index}`}
                className={`flex items-center gap-4 p-3 rounded-xl transition-all duration-500 ${
                  isCurrent
                    ? 'bg-primary/10 border border-primary/20'
                    : isCompleted
                    ? 'bg-success/5 border border-success/15' :'border border-transparent opacity-40'
                }`}
              >
                {/* Status icon */}
                <div className="flex-shrink-0 w-8 h-8 flex items-center justify-center">
                  {isCompleted ? (
                    <div className="w-6 h-6 rounded-full bg-success/20 flex items-center justify-center">
                      <svg className="w-3.5 h-3.5 text-success" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                  ) : isCurrent ? (
                    <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <div className="w-5 h-5 rounded-full border-2 border-border" />
                  )}
                </div>

                {/* Step info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-base leading-none">{step.icon}</span>
                    <span
                      className={`text-sm font-medium ${
                        isCurrent
                          ? 'text-foreground'
                          : isCompleted
                          ? 'text-success' :'text-muted-foreground'
                      }`}
                    >
                      {step.label}
                    </span>
                    {isCurrent && (
                      <span className="text-xs badge-gradient px-2 py-0.5 rounded-full text-primary font-medium animate-pulse-slow">
                        Running
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">{step.description}</p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer note */}
        <p className="text-center text-xs text-muted-foreground mt-6">
          Analysis typically takes 10–20 seconds depending on site size
        </p>
      </div>
    </div>
  );
}