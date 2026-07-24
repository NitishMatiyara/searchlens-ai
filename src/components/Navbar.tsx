import React from 'react';
import AppLogo from '@/components/ui/AppLogo';

export default function Navbar() {
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 border-b border-border/40 backdrop-blur-xl bg-background/80">
      <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center gap-2.5">
            <AppLogo size={32} />
            <span className="font-bold text-lg text-foreground tracking-tight">
              SearchLens <span className="gradient-text-blue">AI</span>
            </span>
          </div>

          {/* Center badge */}
          <div className="hidden sm:flex items-center gap-2 badge-gradient px-3 py-1.5 rounded-full">
            <span className="w-1.5 h-1.5 rounded-full bg-success animate-pulse-slow" />
            <span className="text-xs font-medium text-foreground/80">Powered by Groq AI</span>
          </div>

          {/* Right — Gemini badge on mobile */}
          <div className="flex items-center gap-3">
            <div className="badge-gradient px-3 py-1.5 rounded-full sm:hidden">
              <span className="text-xs font-medium text-foreground/80">Groq AI</span>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}