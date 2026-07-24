import React from 'react';

interface IssueListProps {
  issues: string[];
}

export default function IssueList({ issues }: IssueListProps) {
  if (issues.length === 0) {
    return (
      <div className="glass-card rounded-2xl p-6 border border-success/20 card-green-glow">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-9 h-9 rounded-xl bg-success/15 flex items-center justify-center">
            <svg className="w-5 h-5 text-success" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div>
            <h3 className="text-base font-semibold text-foreground">No Critical Issues</h3>
            <p className="text-xs text-muted-foreground">This website has excellent SEO health</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="glass-card rounded-2xl p-6 border border-destructive/20 card-amber-glow">
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-destructive/15 flex items-center justify-center">
            <svg className="w-5 h-5 text-destructive" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <div>
            <h3 className="text-base font-semibold text-foreground">⚠️ Issues Found</h3>
            <p className="text-xs text-muted-foreground">Problems requiring your attention</p>
          </div>
        </div>
        <span className="inline-flex items-center justify-center min-w-[28px] h-7 px-2 rounded-full bg-destructive/20 text-destructive text-xs font-bold tabular-nums">
          {issues.length}
        </span>
      </div>

      {/* Issues list */}
      <div className="space-y-2.5">
        {issues.map((issue, index) => (
          <div
            key={`issue-${index}`}
            className="flex items-start gap-3 p-3 rounded-xl bg-destructive/5 border border-destructive/10 hover:bg-destructive/8 transition-colors duration-200"
            style={{ animationDelay: `${index * 60}ms` }}
          >
            <div className="flex-shrink-0 mt-0.5">
              <div className="w-5 h-5 rounded-full bg-destructive/20 flex items-center justify-center">
                <svg className="w-3 h-3 text-destructive" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
              </div>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm text-foreground/90 leading-relaxed">{issue}</p>
            </div>
            <div className="flex-shrink-0">
              <span className="text-xs bg-destructive/15 text-destructive px-2 py-0.5 rounded-full font-medium">
                #{index + 1}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}