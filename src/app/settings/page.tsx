'use client';

import { useState, useEffect } from 'react';
import { Check, Eye, EyeOff, Trash2, TestTube, Loader2, Zap } from 'lucide-react';
import { PROVIDERS } from '@/lib/ai/providers';
import type { UserSettings, ProviderConfig } from '@/types';

const DEFAULT_SETTINGS: UserSettings = { providers: {}, activeProvider: '', activeModel: '' };

export default function SettingsPage() {
  const [settings, setSettings] = useState<UserSettings>(DEFAULT_SETTINGS);
  const [saved, setSaved] = useState(false);
  const [visibleKeys, setVisibleKeys] = useState<Set<string>>(new Set());
  const [testing, setTesting] = useState<string | null>(null);
  const [testResult, setTestResult] = useState<Record<string, 'success' | 'error' | null>>({});

  useEffect(() => {
    try {
      const stored = localStorage.getItem('wikiforge_settings');
      if (stored) setTimeout(() => setSettings(JSON.parse(stored)), 0);
    } catch {}
  }, []);

  const save = (newSettings: UserSettings) => {
    setSettings(newSettings);
    localStorage.setItem('wikiforge_settings', JSON.stringify(newSettings));
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const updateProviderConfig = (providerId: string, field: keyof ProviderConfig, value: string) => {
    const current = settings.providers[providerId] || { apiKey: '', baseUrl: '', model: '' };
    save({ ...settings, providers: { ...settings.providers, [providerId]: { ...current, [field]: value } } });
  };

  const setActiveProvider = (providerId: string) => {
    const provider = PROVIDERS.find((p) => p.id === providerId);
    const config = settings.providers[providerId];
    save({ ...settings, activeProvider: providerId, activeModel: config?.model || provider?.models[0] || '' });
  };

  const toggleKeyVisibility = (id: string) => {
    setVisibleKeys((prev) => { const n = new Set(prev); if (n.has(id)) { n.delete(id); } else { n.add(id); } return n; });
  };

  const clearProvider = (id: string) => {
    const np = { ...settings.providers }; delete np[id];
    const ns = { ...settings, providers: np };
    if (settings.activeProvider === id) { ns.activeProvider = ''; ns.activeModel = ''; }
    save(ns);
  };

  const testProvider = async (providerId: string) => {
    setTesting(providerId);
    setTestResult((prev) => ({ ...prev, [providerId]: null }));
    try {
      const config = settings.providers[providerId];
      if (!config?.apiKey && PROVIDERS.find((p) => p.id === providerId)?.requiresKey) { setTestResult((prev) => ({ ...prev, [providerId]: 'error' })); return; }
      const provider = PROVIDERS.find((p) => p.id === providerId)!;
      const resp = await fetch('/api/writer', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic: 'test', platform: 'general', sectionType: 'test', instructions: 'Reply with just the word "connected" to confirm the API is working.', provider: providerId, model: config?.model || provider.models[0], providerConfig: config }),
      });
      setTestResult((prev) => ({ ...prev, [providerId]: resp.ok ? 'success' : 'error' }));
    } catch { setTestResult((prev) => ({ ...prev, [providerId]: 'error' })); }
    finally { setTesting(null); }
  };

  return (
    <div className="max-w-4xl">
      <div className="mb-8">
        <h1 className="text-2xl font-bold mb-2" style={{ color: 'var(--wf-text-primary)' }}>Settings</h1>
        <p style={{ color: 'var(--wf-text-secondary)' }} className="text-sm">
          Configure your AI providers. Bring your own API keys &mdash; they are stored locally in your browser and never sent to our servers.
        </p>
      </div>

      {saved && (
        <div className="wf-card mb-6 flex items-center gap-2 py-3" style={{ borderColor: 'rgba(61, 189, 110, 0.3)', background: 'rgba(61, 189, 110, 0.05)' }}>
          <Check size={16} style={{ color: 'var(--wf-success)' }} /><span className="text-sm" style={{ color: 'var(--wf-success)' }}>Settings saved</span>
        </div>
      )}

      {settings.activeProvider && (
        <div className="wf-card-accent wf-card mb-6 flex items-center gap-3">
          <Zap size={18} style={{ color: 'var(--wf-accent)' }} />
          <span className="text-sm font-medium" style={{ color: 'var(--wf-text-primary)' }}>
            Active: <strong style={{ color: 'var(--wf-accent-light)' }}>{PROVIDERS.find((p) => p.id === settings.activeProvider)?.name}</strong>
            {settings.activeModel && <span className="text-xs ml-2" style={{ color: 'var(--wf-text-muted)' }}>({settings.activeModel})</span>}
          </span>
        </div>
      )}

      <div className="space-y-4">
        {PROVIDERS.map((provider) => {
          const config = settings.providers[provider.id] || { apiKey: '', baseUrl: '', model: '' };
          const isActive = settings.activeProvider === provider.id;
          const hasKey = !!config.apiKey || !provider.requiresKey;

          return (
            <div key={provider.id} className="wf-card" style={isActive ? { borderColor: 'rgba(196, 155, 42, 0.3)', background: 'linear-gradient(135deg, var(--wf-bg-card) 0%, rgba(196, 155, 42, 0.03) 100%)' } : {}}>
              <div className="flex items-start justify-between mb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-semibold" style={{ color: 'var(--wf-text-primary)' }}>{provider.name}</h3>
                    {isActive && <span className="wf-badge wf-badge-info">Active</span>}
                    {testResult[provider.id] === 'success' && <span className="wf-badge wf-badge-low">Connected</span>}
                    {testResult[provider.id] === 'error' && <span className="wf-badge wf-badge-high">Failed</span>}
                  </div>
                  <p className="text-xs mt-1" style={{ color: 'var(--wf-text-muted)' }}>{provider.description}</p>
                </div>
                <div className="flex gap-2">
                  {hasKey && <button onClick={() => testProvider(provider.id)} disabled={testing === provider.id} className="wf-btn wf-btn-ghost text-xs px-2 py-1">{testing === provider.id ? <Loader2 size={12} className="animate-spin" /> : <TestTube size={12} />}</button>}
                  {config.apiKey && <button onClick={() => clearProvider(provider.id)} className="wf-btn wf-btn-ghost text-xs px-2 py-1"><Trash2 size={12} style={{ color: 'var(--wf-danger)' }} /></button>}
                </div>
              </div>

              {provider.requiresKey && (
                <div className="mb-3">
                  <label className="block text-[11px] font-medium mb-1 uppercase tracking-wider" style={{ color: 'var(--wf-text-muted)' }}>API Key</label>
                  <div className="relative">
                    <input type={visibleKeys.has(provider.id) ? 'text' : 'password'} value={config.apiKey} onChange={(e) => updateProviderConfig(provider.id, 'apiKey', e.target.value)} placeholder={`Enter your ${provider.name} API key`} className="wf-input pr-10" />
                    <button onClick={() => toggleKeyVisibility(provider.id)} className="absolute right-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--wf-text-muted)' }}>
                      {visibleKeys.has(provider.id) ? <EyeOff size={14} /> : <Eye size={14} />}
                    </button>
                  </div>
                </div>
              )}

              <div className="mb-3">
                <label className="block text-[11px] font-medium mb-1 uppercase tracking-wider" style={{ color: 'var(--wf-text-muted)' }}>Model</label>
                <select value={config.model || provider.models[0]} onChange={(e) => updateProviderConfig(provider.id, 'model', e.target.value)} className="wf-select w-full">
                  {provider.models.map((m) => (<option key={m} value={m}>{m}</option>))}
                </select>
              </div>

              {(provider.id === 'custom' || provider.id === 'ollama') && (
                <div className="mb-3">
                  <label className="block text-[11px] font-medium mb-1 uppercase tracking-wider" style={{ color: 'var(--wf-text-muted)' }}>Base URL</label>
                  <input type="url" value={config.baseUrl || provider.baseUrl} onChange={(e) => updateProviderConfig(provider.id, 'baseUrl', e.target.value)} placeholder={provider.baseUrl || 'https://your-api.com/v1'} className="wf-input" />
                </div>
              )}

              {!isActive && hasKey && (
                <button onClick={() => setActiveProvider(provider.id)} className="wf-btn wf-btn-secondary text-xs mt-2">Set as Active Provider</button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
