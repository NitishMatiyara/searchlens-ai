'use client';

import React from 'react';
import type { QuickWin } from '@/types/report';

interface QuickWinsPanelProps {
  quickWins: QuickWin[];
}

const EFFORT_COLORS: Record<string, string> = {
  Low: 'text-success bg-success/10 border-success/20',
  Medium: 'text-warning bg-warning/10 border-warning/20',
  High: 'text-destructive bg-destructive/10 border-destructive/20',
};

const RANK_STYLES = [
  { bg: 'bg-primary/15 border-primary/30', text: 'text-primary', label: '#1' },
  { bg: 'bg-accent/15 border-accent/30', text: 'text-accent', label: '#2' },
  { bg: 'bg-success/15 border-success/30', text: 'text-success', label: '#3' },
];

export default function QuickWinsPanel({ quickWins }: QuickWinsPanelProps) {
  if (!quickWins || quickWins.length === 0) return null;

  return (
    <div className="glass-card rounded-2xl border border-warning/20 p-6">
      {/* Header */}
      <div className="flex items-center gap-3 mb-5">
        <div className="w-10 h-10 rounded-xl bg-warning/10 flex items-center justify-center text-xl flex-shrink-0">
          ⚡
        </div>
        <div>
          <h3 className="text-base font-semibold text-foreground">Quick Wins</h3>
          <p className="text-xs text-muted-foreground">Top 3 highest-impact fixes to implement first</p>
        </div>
      </div>

      {/* Wins list */}
      <div className="space-y-3">
        {quickWins.slice(0, 3).map((win, index) => {
          const rank = RANK_STYLES[index] ?? RANK_STYLES[0];
          const effortStyle = EFFORT_COLORS[win.effort] ?? EFFORT_COLORS['Medium'];

          return (
            <div
              key={`qw-${index}`}
              className="flex items-start gap-3 p-3.5 rounded-xl bg-card/40 border border-border/40 hover:border-border/70 transition-colors duration-200"
            >
              {/* Rank badge */}
              <div
                className={`w-8 h-8 rounded-lg border flex items-center justify-center flex-shrink-0 ${rank.bg}`}
              >
                <span className={`text-xs font-black ${rank.text}`}>{rank.label}</span>
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <span className="text-sm font-semibold text-foreground leading-tight">
                    {win.title}
                  </span>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20 font-medium">
                    {win.category}
                  </span>
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs text-success font-semibold">
                    📈 {win.impact}
                  </span>
                  <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${effortStyle}`}>
                    {win.effort} effort
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
