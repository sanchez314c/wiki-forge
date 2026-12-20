'use client';

import { useState, FormEvent } from 'react';
import {
  Search,
  Globe,
  AlertTriangle,
  CheckCircle,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  BookOpen,
  Loader2,
} from 'lucide-react';

interface AnalysisResult {
  title: string;
  url: string;
  score: number;
  totalCitations: number;
  missingCitations: { claim: string; section: string; severity: string }[];
  sections: { title: string; level: number; citationCount: number; hasCitations: boolean }[];
  issues: { type: string; severity: string; description: string; section?: string; suggestion?: string }[];
  suggestions: string[];
}

export default function AnalyzePage() {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState('');
  const [expandedSections, setExpandedSections] = useState<Set<number>>(new Set());

  const handleAnalyze = async (e: FormEvent) => {
    e.preventDefault();
    if (!url.trim()) return;

    setLoading(true);
    setError('');
    setResult(null);

    try {
      const settings = JSON.parse(localStorage.getItem('wikiforge_settings') || '{}');

      const resp = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          url: url.trim(),
          provider: settings.activeProvider,
          model: settings.activeModel,
          providerConfig: settings.providers?.[settings.activeProvider],
        }),
      });

      if (!resp.ok) {
        const errData = await resp.json().catch(() => ({ error: 'Analysis failed' }));
        throw new Error(errData.error || `HTTP ${resp.status}`);
      }

      const data = await resp.json();
      setResult(data);

      const history = JSON.parse(localStorage.getItem('wikiforge_history') || '[]');
      history.unshift({
        title: data.title,
        url: data.url,
        score: data.score,
        issues: data.issues.length,
        timestamp: new Date().toLocaleString(),
      });
      localStorage.setItem('wikiforge_history', JSON.stringify(history.slice(0, 20)));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Analysis failed');
    } finally {
      setLoading(false);
    }
  };

  const toggleSection = (i: number) => {
    setExpandedSections((prev) => {
      const next = new Set(prev);
      if (next.has(i)) { next.delete(i); } else { next.add(i); }
      return next;
    });
  };

  const scoreColor = !result ? 'var(--wf-text-muted)' : result.score >= 80 ? 'var(--wf-success)' : result.score >= 50 ? 'var(--wf-warning)' : 'var(--wf-danger)';

  return (
    <div className="max-w-5xl">
      <div className="mb-8">
        <h1 className="text-2xl font-bold mb-2" style={{ color: 'var(--wf-text-primary)' }}>
          Page Analyzer
        </h1>
        <p style={{ color: 'var(--wf-text-secondary)' }} className="text-sm">
          Paste a Wikipedia or IMDb URL to get a comprehensive quality analysis.
        </p>
      </div>

      <form onSubmit={handleAnalyze} className="mb-8">
        <div className="flex gap-3">
          <div className="relative flex-1">
            <Globe size={18} className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: 'var(--wf-text-muted)' }} />
            <input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://en.wikipedia.org/wiki/Example"
              className="wf-input-hero pl-11"
              disabled={loading}
            />
          </div>
          <button type="submit" disabled={loading || !url.trim()} className="wf-btn wf-btn-primary px-6">
            {loading ? (<><Loader2 size={16} className="animate-spin" />Analyzing...</>) : (<><Search size={16} />Analyze</>)}
          </button>
        </div>
      </form>

      {error && (
        <div className="wf-card mb-6 flex items-start gap-3" style={{ borderColor: 'rgba(217, 68, 68, 0.3)', background: 'rgba(217, 68, 68, 0.05)' }}>
          <AlertTriangle size={18} style={{ color: 'var(--wf-danger)', flexShrink: 0, marginTop: 2 }} />
          <div>
            <h3 className="text-sm font-semibold mb-1" style={{ color: 'var(--wf-danger)' }}>Analysis Failed</h3>
            <p className="text-sm" style={{ color: 'var(--wf-text-secondary)' }}>{error}</p>
          </div>
        </div>
      )}

      {loading && (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="wf-card">
              <div className="wf-skeleton h-4 w-1/3 mb-3" />
              <div className="wf-skeleton h-3 w-full mb-2" />
              <div className="wf-skeleton h-3 w-2/3" />
            </div>
          ))}
        </div>
      )}

      {result && (
        <div className="space-y-6">
          <div className="wf-card flex items-center gap-8">
            <div className="wf-score-ring" style={{ color: scoreColor, '--ring-color': scoreColor, '--ring-pct': `${result.score}%` } as React.CSSProperties}>
              {result.score}
            </div>
            <div className="flex-1">
              <h2 className="text-lg font-bold mb-1" style={{ color: 'var(--wf-text-primary)' }}>{result.title}</h2>
              <a href={result.url} target="_blank" rel="noopener noreferrer" className="text-xs inline-flex items-center gap-1 hover:underline" style={{ color: 'var(--wf-accent)' }}>
                {result.url} <ExternalLink size={11} />
              </a>
              <div className="flex gap-4 mt-3">
                <span className="text-xs" style={{ color: 'var(--wf-text-secondary)' }}><strong style={{ color: 'var(--wf-text-primary)' }}>{result.totalCitations}</strong> citations</span>
                <span className="text-xs" style={{ color: 'var(--wf-text-secondary)' }}><strong style={{ color: 'var(--wf-warning)' }}>{result.missingCitations.length}</strong> missing</span>
                <span className="text-xs" style={{ color: 'var(--wf-text-secondary)' }}><strong style={{ color: 'var(--wf-danger)' }}>{result.issues.length}</strong> issues</span>
              </div>
            </div>
          </div>

          {result.issues.length > 0 && (
            <div className="wf-card">
              <h3 className="text-sm font-semibold mb-4 flex items-center gap-2" style={{ color: 'var(--wf-text-primary)' }}>
                <AlertTriangle size={16} style={{ color: 'var(--wf-warning)' }} />Issues ({result.issues.length})
              </h3>
              <div className="space-y-3">
                {result.issues.map((issue, i) => (
                  <div key={i} className="flex items-start gap-3 p-3 rounded-lg" style={{ background: 'var(--wf-bg-secondary)' }}>
                    <span className={`wf-badge wf-badge-${issue.severity} mt-0.5 shrink-0`}>{issue.severity}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm" style={{ color: 'var(--wf-text-primary)' }}>{issue.description}</p>
                      {issue.section && <p className="text-xs mt-1" style={{ color: 'var(--wf-text-muted)' }}>Section: {issue.section}</p>}
                      {issue.suggestion && <p className="text-xs mt-1" style={{ color: 'var(--wf-accent-dim)' }}>Suggestion: {issue.suggestion}</p>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {result.missingCitations.length > 0 && (
            <div className="wf-card">
              <h3 className="text-sm font-semibold mb-4 flex items-center gap-2" style={{ color: 'var(--wf-text-primary)' }}>
                <BookOpen size={16} style={{ color: 'var(--wf-accent)' }} />Missing Citations ({result.missingCitations.length})
              </h3>
              <div className="space-y-2">
                {result.missingCitations.map((mc, i) => (
                  <div key={i} className="p-3 rounded-lg" style={{ background: 'var(--wf-bg-secondary)' }}>
                    <div className="flex items-start gap-2">
                      <span className={`wf-badge wf-badge-${mc.severity} mt-0.5 shrink-0`}>{mc.severity}</span>
                      <div className="min-w-0">
                        <p className="text-sm" style={{ color: 'var(--wf-text-primary)' }}>&ldquo;{mc.claim}&rdquo;</p>
                        <p className="text-xs mt-1" style={{ color: 'var(--wf-text-muted)' }}>{mc.section}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="wf-card">
            <h3 className="text-sm font-semibold mb-4" style={{ color: 'var(--wf-text-primary)' }}>
              Sections ({result.sections.length})
            </h3>
            <div className="space-y-1">
              {result.sections.map((section, i) => (
                <button key={i} onClick={() => toggleSection(i)} className="w-full flex items-center gap-3 p-3 rounded-lg text-left transition-colors" style={{ background: expandedSections.has(i) ? 'var(--wf-bg-secondary)' : 'transparent' }}>
                  {expandedSections.has(i) ? <ChevronDown size={14} style={{ color: 'var(--wf-text-muted)' }} /> : <ChevronRight size={14} style={{ color: 'var(--wf-text-muted)' }} />}
                  <span className="text-sm flex-1" style={{ color: 'var(--wf-text-primary)', paddingLeft: `${(section.level - 2) * 16}px` }}>{section.title}</span>
                  <span className="text-xs" style={{ color: section.hasCitations ? 'var(--wf-success)' : 'var(--wf-text-muted)' }}>
                    {section.citationCount > 0 ? (<><CheckCircle size={12} className="inline mr-1" style={{ color: 'var(--wf-success)' }} />{section.citationCount} refs</>) : ('No refs')}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {result.suggestions.length > 0 && (
            <div className="wf-card-accent wf-card">
              <h3 className="text-sm font-semibold mb-3 flex items-center gap-2" style={{ color: 'var(--wf-accent-light)' }}>AI Suggestions</h3>
              <ul className="space-y-2">
                {result.suggestions.map((s, i) => (
                  <li key={i} className="text-sm flex items-start gap-2" style={{ color: 'var(--wf-text-secondary)' }}>
                    <span style={{ color: 'var(--wf-accent)' }}>&#8226;</span>{s}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
