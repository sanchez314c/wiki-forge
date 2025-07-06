'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Search,
  BookOpen,
  PenLine,
  ArrowRight,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  Clock,
} from 'lucide-react';

interface RecentAnalysis {
  title: string;
  url: string;
  score: number;
  issues: number;
  timestamp: string;
}

export default function Dashboard() {
  const [recent, setRecent] = useState<RecentAnalysis[]>([]);
  const [hasProvider, setHasProvider] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem('wikiforge_history');
      if (stored) {
        const parsed = JSON.parse(stored);
        // Schema validation: ensure it's an array of valid RecentAnalysis objects
        if (Array.isArray(parsed)) {
          const validated = parsed.filter(
            (item): item is RecentAnalysis =>
              typeof item === 'object' &&
              item !== null &&
              typeof item.title === 'string' &&
              typeof item.url === 'string' &&
              typeof item.score === 'number' &&
              typeof item.issues === 'number' &&
              typeof item.timestamp === 'string'
          );
          // Use setTimeout to avoid synchronous setState in effect
          setTimeout(() => setRecent(validated), 0);
        }
      }

      const settings = localStorage.getItem('wikiforge_settings');
      if (settings) {
        const parsed = JSON.parse(settings);
        // Use setTimeout to avoid synchronous setState in effect
        setTimeout(() => setHasProvider(typeof parsed?.activeProvider === 'string' && parsed.activeProvider.length > 0), 0);
      }
    } catch {
      // localStorage unavailable or data corrupted — silently use defaults
    }
  }, []);

  return (
    <div className="max-w-6xl">
      <div className="mb-10">
        <h1
          className="text-3xl font-bold mb-2"
          style={{ color: 'var(--wf-text-primary)' }}
        >
          Welcome to WikiForge
        </h1>
        <p
          className="text-base"
          style={{ color: 'var(--wf-text-secondary)' }}
        >
          AI-powered citation hunting, content writing, and page analysis for
          Wikipedia &amp; IMDb.
        </p>
      </div>

      {!hasProvider && (
        <div className="wf-card-accent wf-card mb-8 flex items-center justify-between">
          <div>
            <h3
              className="text-sm font-semibold mb-1"
              style={{ color: 'var(--wf-accent-light)' }}
            >
              Get Started
            </h3>
            <p
              className="text-sm"
              style={{ color: 'var(--wf-text-secondary)' }}
            >
              Configure an AI provider to unlock all features. Bring your own
              API key for OpenAI, Anthropic, Gemini, Groq, or use a local
              Ollama instance.
            </p>
          </div>
          <Link href="/settings" className="wf-btn wf-btn-primary shrink-0 ml-4">
            Configure
            <ArrowRight size={16} />
          </Link>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10">
        <Link href="/analyze" className="wf-card group cursor-pointer">
          <div className="flex items-center gap-3 mb-3">
            <div
              className="w-10 h-10 rounded-lg flex items-center justify-center"
              style={{ background: 'rgba(74, 154, 222, 0.1)', border: '1px solid rgba(74, 154, 222, 0.15)' }}
            >
              <Search size={18} style={{ color: 'var(--wf-info)' }} />
            </div>
            <h3 className="text-sm font-semibold" style={{ color: 'var(--wf-text-primary)' }}>
              Analyze Page
            </h3>
          </div>
          <p className="text-[13px] leading-relaxed mb-3" style={{ color: 'var(--wf-text-secondary)' }}>
            Paste a Wikipedia or IMDb URL to get a comprehensive quality
            analysis with citation gaps and improvement suggestions.
          </p>
          <span
            className="text-[13px] font-medium inline-flex items-center gap-1 group-hover:gap-2 transition-all"
            style={{ color: 'var(--wf-accent)' }}
          >
            Start Analysis <ArrowRight size={14} />
          </span>
        </Link>

        <Link href="/citations" className="wf-card group cursor-pointer">
          <div className="flex items-center gap-3 mb-3">
            <div
              className="w-10 h-10 rounded-lg flex items-center justify-center"
              style={{ background: 'rgba(196, 155, 42, 0.1)', border: '1px solid rgba(196, 155, 42, 0.15)' }}
            >
              <BookOpen size={18} style={{ color: 'var(--wf-accent)' }} />
            </div>
            <h3 className="text-sm font-semibold" style={{ color: 'var(--wf-text-primary)' }}>
              Hunt Citations
            </h3>
          </div>
          <p className="text-[13px] leading-relaxed mb-3" style={{ color: 'var(--wf-text-secondary)' }}>
            Find reliable sources for unsupported claims. AI searches the web
            for credible references that match your content.
          </p>
          <span
            className="text-[13px] font-medium inline-flex items-center gap-1 group-hover:gap-2 transition-all"
            style={{ color: 'var(--wf-accent)' }}
          >
            Find Sources <ArrowRight size={14} />
          </span>
        </Link>

        <Link href="/writer" className="wf-card group cursor-pointer">
          <div className="flex items-center gap-3 mb-3">
            <div
              className="w-10 h-10 rounded-lg flex items-center justify-center"
              style={{ background: 'rgba(61, 189, 110, 0.1)', border: '1px solid rgba(61, 189, 110, 0.15)' }}
            >
              <PenLine size={18} style={{ color: 'var(--wf-success)' }} />
            </div>
            <h3 className="text-sm font-semibold" style={{ color: 'var(--wf-text-primary)' }}>
              Write Content
            </h3>
          </div>
          <p className="text-[13px] leading-relaxed mb-3" style={{ color: 'var(--wf-text-secondary)' }}>
            Draft new sections, bios, or trivia entries in the correct
            platform style — Wikipedia NPOV, IMDb format, or freeform.
          </p>
          <span
            className="text-[13px] font-medium inline-flex items-center gap-1 group-hover:gap-2 transition-all"
            style={{ color: 'var(--wf-accent)' }}
          >
            Start Writing <ArrowRight size={14} />
          </span>
        </Link>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
        {[
          { label: 'Pages Analyzed', value: recent.length.toString(), icon: TrendingUp, color: 'var(--wf-info)' },
          { label: 'Issues Found', value: recent.reduce((acc, r) => acc + r.issues, 0).toString(), icon: AlertTriangle, color: 'var(--wf-warning)' },
          { label: 'Citations Added', value: '0', icon: CheckCircle, color: 'var(--wf-success)' },
          { label: 'Avg Score', value: recent.length ? Math.round(recent.reduce((acc, r) => acc + r.score, 0) / recent.length).toString() : '\u2014', icon: Clock, color: 'var(--wf-accent)' },
        ].map((stat) => (
          <div key={stat.label} className="wf-card">
            <div className="flex items-center gap-2 mb-2">
              <stat.icon size={14} style={{ color: stat.color }} />
              <span className="text-[11px] font-medium uppercase tracking-wider" style={{ color: 'var(--wf-text-muted)' }}>
                {stat.label}
              </span>
            </div>
            <p className="text-2xl font-bold" style={{ color: 'var(--wf-text-primary)' }}>
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      {recent.length > 0 && (
        <div>
          <h2 className="text-sm font-semibold mb-4" style={{ color: 'var(--wf-text-primary)' }}>
            Recent Analyses
          </h2>
          <div className="space-y-2">
            {recent.slice(0, 5).map((item, i) => (
              <div key={i} className="wf-card flex items-center justify-between py-3">
                <div>
                  <h3 className="text-sm font-medium" style={{ color: 'var(--wf-text-primary)' }}>
                    {item.title}
                  </h3>
                  <p className="text-xs mt-0.5" style={{ color: 'var(--wf-text-muted)' }}>
                    {item.timestamp}
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <span className="wf-badge wf-badge-medium">{item.issues} issues</span>
                  <div
                    className="text-lg font-bold"
                    style={{
                      color: item.score >= 80 ? 'var(--wf-success)' : item.score >= 50 ? 'var(--wf-warning)' : 'var(--wf-danger)',
                    }}
                  >
                    {item.score}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
