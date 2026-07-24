import React from 'react';

interface RecommendationListProps {
  recommendations: string[];
}

const priorityLabels = ['Critical', 'High', 'High', 'Medium', 'Medium', 'Medium', 'Low', 'Low', 'Low', 'Low'];
const priorityColors = [
  'bg-destructive/15 text-destructive',
  'bg-warning/15 text-warning',
  'bg-warning/15 text-warning',
  'bg-primary/15 text-primary',
  'bg-primary/15 text-primary',
  'bg-primary/15 text-primary',
  'bg-muted text-muted-foreground',
  'bg-muted text-muted-foreground',
  'bg-muted text-muted-foreground',
  'bg-muted text-muted-foreground',
];

export default function RecommendationList({ recommendations }: RecommendationListProps) {
  if (recommendations.length === 0) {
    return (
      <div className="glass-card rounded-2xl p-6 border border-success/20">
        <p className="text-sm text-muted-foreground text-center">No recommendations available.</p>
      </div>
    );
  }

  return (
    <div className="glass-card rounded-2xl p-6 border border-success/20 card-green-glow">
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-success/15 flex items-center justify-center">
            <svg className="w-5 h-5 text-success" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div>
            <h3 className="text-base font-semibold text-foreground">✅ Recommendations</h3>
            <p className="text-xs text-muted-foreground">Prioritized actions to improve rankings</p>
          </div>
        </div>
        <span className="inline-flex items-center justify-center min-w-[28px] h-7 px-2 rounded-full bg-success/20 text-success text-xs font-bold tabular-nums">
          {recommendations.length}
        </span>
      </div>

      {/* Recommendations list */}
      <div className="space-y-2.5">
        {recommendations.map((rec, index) => (
          <div
            key={`rec-${index}`}
            className="flex items-start gap-3 p-3 rounded-xl bg-success/5 border border-success/10 hover:bg-success/8 transition-colors duration-200"
            style={{ animationDelay: `${index * 60}ms` }}
          >
            {/* Checkmark */}
            <div className="flex-shrink-0 mt-0.5">
              <div className="w-5 h-5 rounded-full bg-success/20 flex items-center justify-center">
                <svg className="w-3 h-3 text-success" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                </svg>
              </div>
            </div>

            {/* Text */}
            <div className="flex-1 min-w-0">
              <p className="text-sm text-foreground/90 leading-relaxed">{rec}</p>
            </div>

            {/* Priority badge */}
            <div className="flex-shrink-0">
              <span
                className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                  priorityColors[Math.min(index, priorityColors.length - 1)]
                }`}
              >
                {priorityLabels[Math.min(index, priorityLabels.length - 1)]}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Footer note */}
      <p className="text-xs text-muted-foreground mt-4 text-center">
        Recommendations prioritized by impact on search rankings
      </p>
    </div>
  );
}