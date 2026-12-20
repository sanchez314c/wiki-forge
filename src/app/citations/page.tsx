'use client';

import { useState, FormEvent } from 'react';
import { BookOpen, Search, Globe, Loader2, ExternalLink, Copy, Check, ChevronDown, ChevronRight } from 'lucide-react';

interface CitationResult {
  claim: string;
  section: string;
  severity: string;
  sources: { title: string; url: string; snippet: string; relevance: number }[];
  wikiMarkup?: string;
}

export default function CitationsPage() {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<CitationResult[]>([]);
  const [error, setError] = useState('');
  const [expanded, setExpanded] = useState<Set<number>>(new Set());
  const [copied, setCopied] = useState<number | null>(null);

  const handleSearch = async (e: FormEvent) => {
    e.preventDefault();
    if (!url.trim()) return;
    setLoading(true);
    setError('');
    setResults([]);

    try {
      const settings = JSON.parse(localStorage.getItem('wikiforge_settings') || '{}');
      const resp = await fetch('/api/citations', {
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
        const errData = await resp.json().catch(() => ({ error: 'Citation search failed' }));
        throw new Error(errData.error || `HTTP ${resp.status}`);
      }
      const data = await resp.json();
      setResults(data.results || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Citation search failed');
    } finally {
      setLoading(false);
    }
  };

  const toggleExpand = (i: number) => {
    setExpanded((prev) => { const n = new Set(prev); if (n.has(i)) { n.delete(i); } else { n.add(i); } return n; });
  };

  const copyMarkup = (text: string, i: number) => {
    navigator.clipboard.writeText(text).catch(() => {});
    setCopied(i);
    setTimeout(() => setCopied(null), 2000);
  };

  const safeHref = (url: string): string => {
    try {
      const parsed = new URL(url);
      if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return '#';
    } catch {
      return '#';
    }
    return url;
  };

  return (
    <div className="max-w-5xl">
      <div className="mb-8">
        <h1 className="text-2xl font-bold mb-2" style={{ color: 'var(--wf-text-primary)' }}>Citation Hunter</h1>
        <p style={{ color: 'var(--wf-text-secondary)' }} className="text-sm">Find missing citations and discover reliable sources for unsupported claims.</p>
      </div>

      <form onSubmit={handleSearch} className="mb-8">
        <div className="flex gap-3">
          <div className="relative flex-1">
            <Globe size={18} className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: 'var(--wf-text-muted)' }} />
            <input type="url" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://en.wikipedia.org/wiki/Example" className="wf-input-hero pl-11" disabled={loading} />
          </div>
          <button type="submit" disabled={loading || !url.trim()} className="wf-btn wf-btn-primary px-6">
            {loading ? (<><Loader2 size={16} className="animate-spin" />Hunting...</>) : (<><BookOpen size={16} />Find Citations</>)}
          </button>
        </div>
      </form>

      {error && (
        <div className="wf-card mb-6" style={{ borderColor: 'rgba(217, 68, 68, 0.3)', background: 'rgba(217, 68, 68, 0.05)' }}>
          <p className="text-sm" style={{ color: 'var(--wf-danger)' }}>{error}</p>
        </div>
      )}

      {loading && (
        <div className="wf-card">
          <div className="flex items-center gap-3 mb-4">
            <div className="wf-spinner" />
            <span className="text-sm" style={{ color: 'var(--wf-text-secondary)' }}>Fetching page and analyzing claims...</span>
          </div>
          <div className="space-y-3">
            {[1, 2, 3, 4].map((i) => (<div key={i}><div className="wf-skeleton h-4 w-3/4 mb-2" /><div className="wf-skeleton h-3 w-1/2" /></div>))}
          </div>
        </div>
      )}

      {results.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-sm font-semibold mb-2" style={{ color: 'var(--wf-text-primary)' }}>
            Found {results.length} claims needing citations
          </h2>
          {results.map((result, i) => (
            <div key={i} className="wf-card">
              <button onClick={() => toggleExpand(i)} className="w-full flex items-start gap-3 text-left">
                {expanded.has(i) ? <ChevronDown size={16} className="mt-0.5 shrink-0" style={{ color: 'var(--wf-text-muted)' }} /> : <ChevronRight size={16} className="mt-0.5 shrink-0" style={{ color: 'var(--wf-text-muted)' }} />}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`wf-badge wf-badge-${result.severity}`}>{result.severity}</span>
                    <span className="text-xs" style={{ color: 'var(--wf-text-muted)' }}>{result.section}</span>
                  </div>
                  <p className="text-sm" style={{ color: 'var(--wf-text-primary)' }}>&ldquo;{result.claim}&rdquo;</p>
                  {!expanded.has(i) && result.sources.length > 0 && (
                    <p className="text-xs mt-1" style={{ color: 'var(--wf-accent-dim)' }}>{result.sources.length} potential source{result.sources.length !== 1 ? 's' : ''} found</p>
                  )}
                </div>
              </button>
              {expanded.has(i) && (
                <div className="mt-4 ml-7 space-y-3">
                  {result.sources.length === 0 ? (
                    <p className="text-sm italic" style={{ color: 'var(--wf-text-muted)' }}>No sources found yet. Try running with AI enabled for intelligent source discovery.</p>
                  ) : result.sources.map((src, j) => (
                    <div key={j} className="p-3 rounded-lg" style={{ background: 'var(--wf-bg-secondary)' }}>
                      <a href={safeHref(src.url)} target="_blank" rel="noopener noreferrer" className="text-sm font-medium inline-flex items-center gap-1 hover:underline" style={{ color: 'var(--wf-info)' }}>
                        {src.title} <ExternalLink size={11} />
                      </a>
                      <p className="text-xs mt-1 line-clamp-2" style={{ color: 'var(--wf-text-secondary)' }}>{src.snippet}</p>
                      <div className="flex items-center gap-2 mt-2">
                        <div className="h-1.5 rounded-full" style={{ width: `${src.relevance}%`, maxWidth: '100px', background: src.relevance >= 80 ? 'var(--wf-success)' : src.relevance >= 50 ? 'var(--wf-warning)' : 'var(--wf-text-muted)' }} />
                        <span className="text-[11px]" style={{ color: 'var(--wf-text-muted)' }}>{src.relevance}% match</span>
                      </div>
                    </div>
                  ))}
                  {result.wikiMarkup && (
                    <div className="p-3 rounded-lg" style={{ background: 'var(--wf-bg-secondary)', border: '1px solid var(--wf-border)' }}>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-semibold" style={{ color: 'var(--wf-accent)' }}>Wiki Markup</span>
                        <button onClick={() => copyMarkup(result.wikiMarkup!, i)} className="wf-btn wf-btn-ghost text-xs px-2 py-1">
                          {copied === i ? <Check size={12} style={{ color: 'var(--wf-success)' }} /> : <Copy size={12} />}
                        </button>
                      </div>
                      <pre className="text-xs overflow-x-auto font-mono" style={{ color: 'var(--wf-text-secondary)' }}>{result.wikiMarkup}</pre>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {!loading && !error && results.length === 0 && (
        <div className="wf-card text-center py-16">
          <Search size={48} className="mx-auto mb-4" style={{ color: 'var(--wf-text-muted)', opacity: 0.4 }} />
          <h3 className="text-sm font-semibold mb-2" style={{ color: 'var(--wf-text-secondary)' }}>No analysis yet</h3>
          <p className="text-xs" style={{ color: 'var(--wf-text-muted)' }}>Enter a Wikipedia URL above to find claims that need citations.</p>
        </div>
      )}
    </div>
  );
}
