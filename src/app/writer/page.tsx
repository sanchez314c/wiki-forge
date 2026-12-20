'use client';

import { useState } from 'react';
import { PenLine, Loader2, Copy, Check, RotateCcw, Sparkles } from 'lucide-react';

const PLATFORMS = [
  { id: 'wikipedia', label: 'Wikipedia (NPOV)' },
  { id: 'imdb', label: 'IMDb Biography' },
  { id: 'general', label: 'General / Freeform' },
];

const SECTION_TYPES: Record<string, string[]> = {
  wikipedia: ['Biography Introduction', 'Early Life', 'Career', 'Personal Life', 'Filmography', 'Discography', 'Awards & Nominations', 'Legacy', 'Custom Section'],
  imdb: ['Mini Bio', 'Trivia', 'Personal Quotes', 'Salary', 'Trademark', 'Custom Section'],
  general: ['Biography', 'Overview', 'Summary', 'Custom Section'],
};

export default function WriterPage() {
  const [platform, setPlatform] = useState('wikipedia');
  const [sectionType, setSectionType] = useState('Biography Introduction');
  const [topic, setTopic] = useState('');
  const [context, setContext] = useState('');
  const [instructions, setInstructions] = useState('');
  const [loading, setLoading] = useState(false);
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  const handleGenerate = async () => {
    if (!topic.trim()) return;
    setLoading(true);
    setError('');
    setOutput('');

    try {
      const settings = JSON.parse(localStorage.getItem('wikiforge_settings') || '{}');
      const resp = await fetch('/api/writer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: topic.trim(), platform, sectionType,
          context: context.trim(), instructions: instructions.trim(),
          provider: settings.activeProvider, model: settings.activeModel,
          providerConfig: settings.providers?.[settings.activeProvider],
        }),
      });
      if (!resp.ok) {
        const errData = await resp.json().catch(() => ({ error: 'Generation failed' }));
        throw new Error(errData.error || `HTTP ${resp.status}`);
      }
      const data = await resp.json();
      setOutput(data.content || '');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Generation failed');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => { navigator.clipboard.writeText(output).catch(() => {}); setCopied(true); setTimeout(() => setCopied(false), 2000); };

  return (
    <div className="max-w-6xl">
      <div className="mb-8">
        <h1 className="text-2xl font-bold mb-2" style={{ color: 'var(--wf-text-primary)' }}>Content Writer</h1>
        <p style={{ color: 'var(--wf-text-secondary)' }} className="text-sm">Generate platform-appropriate content for Wikipedia, IMDb, or general use.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-4">
          <div className="wf-card">
            <label className="block text-xs font-semibold mb-3 uppercase tracking-wider" style={{ color: 'var(--wf-text-muted)' }}>Platform Style</label>
            <div className="wf-tabs">
              {PLATFORMS.map((p) => (
                <button key={p.id} onClick={() => { setPlatform(p.id); setSectionType(SECTION_TYPES[p.id][0]); }} className={`wf-tab ${platform === p.id ? 'active' : ''}`}>{p.label}</button>
              ))}
            </div>
          </div>

          <div className="wf-card">
            <label className="block text-xs font-semibold mb-2 uppercase tracking-wider" style={{ color: 'var(--wf-text-muted)' }}>Section Type</label>
            <select value={sectionType} onChange={(e) => setSectionType(e.target.value)} className="wf-select w-full">
              {SECTION_TYPES[platform].map((s) => (<option key={s} value={s}>{s}</option>))}
            </select>
          </div>

          <div className="wf-card">
            <label className="block text-xs font-semibold mb-2 uppercase tracking-wider" style={{ color: 'var(--wf-text-muted)' }}>Subject / Topic</label>
            <input type="text" value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="e.g., Keanu Reeves, The Matrix, SpaceX" className="wf-input" />
          </div>

          <div className="wf-card">
            <label className="block text-xs font-semibold mb-2 uppercase tracking-wider" style={{ color: 'var(--wf-text-muted)' }}>
              Context / Existing Content <span className="text-[10px] font-normal ml-2">(optional)</span>
            </label>
            <textarea value={context} onChange={(e) => setContext(e.target.value)} placeholder="Paste any existing content or notes for the AI to reference..." className="wf-textarea" rows={4} />
          </div>

          <div className="wf-card">
            <label className="block text-xs font-semibold mb-2 uppercase tracking-wider" style={{ color: 'var(--wf-text-muted)' }}>
              Additional Instructions <span className="text-[10px] font-normal ml-2">(optional)</span>
            </label>
            <textarea value={instructions} onChange={(e) => setInstructions(e.target.value)} placeholder="e.g., Focus on their early career, include awards, keep it under 300 words..." className="wf-textarea" rows={3} />
          </div>

          <button onClick={handleGenerate} disabled={loading || !topic.trim()} className="wf-btn wf-btn-primary w-full">
            {loading ? (<><Loader2 size={16} className="animate-spin" />Generating...</>) : (<><Sparkles size={16} />Generate Content</>)}
          </button>
        </div>

        <div className="space-y-4">
          {error && (
            <div className="wf-card" style={{ borderColor: 'rgba(217, 68, 68, 0.3)', background: 'rgba(217, 68, 68, 0.05)' }}>
              <p className="text-sm" style={{ color: 'var(--wf-danger)' }}>{error}</p>
            </div>
          )}

          <div className="wf-card min-h-[500px] flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--wf-text-muted)' }}>Generated Output</h3>
              {output && (
                <div className="flex gap-2">
                  <button onClick={() => { setOutput(''); handleGenerate(); }} className="wf-btn wf-btn-ghost text-xs px-2 py-1"><RotateCcw size={12} /> Regenerate</button>
                  <button onClick={handleCopy} className="wf-btn wf-btn-ghost text-xs px-2 py-1">
                    {copied ? (<><Check size={12} style={{ color: 'var(--wf-success)' }} /> Copied</>) : (<><Copy size={12} /> Copy</>)}
                  </button>
                </div>
              )}
            </div>

            {loading ? (
              <div className="flex-1 space-y-3">
                <div className="flex items-center gap-3 mb-4">
                  <div className="wf-spinner" />
                  <span className="text-sm" style={{ color: 'var(--wf-text-secondary)' }}>AI is writing your {sectionType.toLowerCase()}...</span>
                </div>
                {[1, 2, 3, 4, 5].map((i) => (<div key={i}><div className="wf-skeleton h-3 mb-2" style={{ width: `${90 - i * 8}%` }} /></div>))}
              </div>
            ) : output ? (
              <div className="flex-1">
                <div className="wf-prose text-sm whitespace-pre-wrap" style={{ color: 'var(--wf-text-primary)' }}>{output}</div>
              </div>
            ) : (
              <div className="flex-1 flex items-center justify-center">
                <div className="text-center">
                  <PenLine size={48} className="mx-auto mb-4" style={{ color: 'var(--wf-text-muted)', opacity: 0.3 }} />
                  <p className="text-sm" style={{ color: 'var(--wf-text-muted)' }}>Fill in the details and click Generate to create content.</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
