'use client';

import React, { useEffect, useRef, useState } from 'react';

interface ScoreCardProps {
  title: string;
  score: number;
  icon: string;
  color: 'blue' | 'purple' | 'green' | 'amber';
  description: string;
  delay?: number;
}

const colorConfig = {
  blue: {
    ring: 'score-ring-blue',
    text: 'text-primary',
    bar: 'bg-primary',
    bg: 'bg-primary/10',
    border: 'border-primary/20',
    glow: 'card-blue-glow',
    badge: 'bg-primary/15 text-primary',
    stroke: '#2563eb',
    gradient: ['#1d4ed8', '#60a5fa'],
  },
  purple: {
    ring: 'score-ring-purple',
    text: 'text-accent',
    bar: 'bg-accent',
    bg: 'bg-accent/10',
    border: 'border-accent/20',
    glow: 'card-purple-glow',
    badge: 'bg-accent/15 text-accent',
    stroke: '#8b5cf6',
    gradient: ['#7c3aed', '#a78bfa'],
  },
  green: {
    ring: 'score-ring-green',
    text: 'text-success',
    bar: 'bg-success',
    bg: 'bg-success/10',
    border: 'border-success/20',
    glow: 'card-green-glow',
    badge: 'bg-success/15 text-success',
    stroke: '#10b981',
    gradient: ['#059669', '#34d399'],
  },
  amber: {
    ring: 'score-ring-amber',
    text: 'text-warning',
    bar: 'bg-warning',
    bg: 'bg-warning/10',
    border: 'border-warning/20',
    glow: 'card-amber-glow',
    badge: 'bg-warning/15 text-warning',
    stroke: '#f59e0b',
    gradient: ['#d97706', '#fbbf24'],
  },
};

function getScoreLabel(score: number): string {
  if (score >= 85) return 'Excellent';
  if (score >= 70) return 'Good';
  if (score >= 50) return 'Needs Work';
  if (score >= 30) return 'Poor';
  return 'Critical';
}

export default function ScoreCard({
  title,
  score,
  icon,
  color,
  description,
  delay = 0,
}: ScoreCardProps) {
  const [displayScore, setDisplayScore] = useState(0);
  const [animated, setAnimated] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const cfg = colorConfig[color];

  // Animate score count-up
  useEffect(() => {
    const timer = setTimeout(() => {
      setAnimated(true);
      let start = 0;
      const duration = 1200;
      const step = 16;
      const increment = score / (duration / step);

      const counter = setInterval(() => {
        start += increment;
        if (start >= score) {
          setDisplayScore(score);
          clearInterval(counter);
        } else {
          setDisplayScore(Math.floor(start));
        }
      }, step);

      return () => clearInterval(counter);
    }, delay);

    return () => clearTimeout(timer);
  }, [score, delay]);

  // SVG ring calculation
  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  return (
    <div
      ref={cardRef}
      className={`glass-card rounded-2xl p-6 ${cfg.glow} border ${cfg.border} animate-score-reveal relative overflow-hidden`}
      style={{ animationDelay: `${delay}ms`, animationFillMode: 'both' }}
    >
      {/* Subtle background glow blob */}
      <div
        className={`absolute -top-8 -right-8 w-32 h-32 rounded-full ${cfg.bg} blur-2xl opacity-60 pointer-events-none`}
      />

      {/* Header */}
      <div className="flex items-start justify-between mb-5 relative">
        <div>
          <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${cfg.badge} mb-2`}>
            <span>{icon}</span>
            <span>{title}</span>
          </div>
          <p className="text-xs text-muted-foreground leading-relaxed max-w-[140px]">
            {description}
          </p>
        </div>

        {/* Ring gauge */}
        <div className="flex-shrink-0 relative w-[100px] h-[100px]">
          <svg
            width="100"
            height="100"
            viewBox="0 0 100 100"
            className="-rotate-90"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id={`grad-${color}`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor={cfg.gradient[0]} />
                <stop offset="100%" stopColor={cfg.gradient[1]} />
              </linearGradient>
            </defs>
            {/* Background ring */}
            <circle
              cx="50"
              cy="50"
              r={radius}
              fill="none"
              stroke="rgba(255,255,255,0.05)"
              strokeWidth="8"
            />
            {/* Score ring */}
            <circle
              cx="50"
              cy="50"
              r={radius}
              fill="none"
              stroke={`url(#grad-${color})`}
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={animated ? strokeDashoffset : circumference}
              className={`${cfg.ring} transition-all duration-1200 ease-out`}
              style={{
                transitionDelay: `${delay}ms`,
                transition: `stroke-dashoffset 1.4s cubic-bezier(0.4, 0, 0.2, 1) ${delay}ms`,
              }}
            />
          </svg>
          {/* Score number in center */}
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className={`text-2xl font-bold tabular-nums ${cfg.text}`}>
              {displayScore}
            </span>
            <span className="text-xs text-muted-foreground font-medium">/100</span>
          </div>
        </div>
      </div>

      {/* Score label */}
      <div className="flex items-center justify-between mb-3">
        <span className="text-sm font-medium text-foreground/70">Score Rating</span>
        <span className={`text-sm font-semibold ${cfg.text}`}>
          {getScoreLabel(score)}
        </span>
      </div>

      {/* Progress bar */}
      <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
        <div
          className={`h-full ${cfg.bar} rounded-full progress-bar-fill`}
          style={{
            '--progress-width': `${score}%`,
            animationDelay: `${delay + 200}ms`,
            animationFillMode: 'both',
          } as React.CSSProperties}
        />
      </div>

      {/* Score value below bar */}
      <div className="flex justify-between mt-2">
        <span className="text-xs text-muted-foreground">0</span>
        <span className="text-xs text-muted-foreground">100</span>
      </div>
    </div>
  );
}