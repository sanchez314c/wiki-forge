'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  Search,
  BookOpen,
  PenLine,
  Settings,
  Flame,
} from 'lucide-react';

const NAV_ITEMS = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/analyze', label: 'Page Analyzer', icon: Search },
  { href: '/citations', label: 'Citation Hunter', icon: BookOpen },
  { href: '/writer', label: 'Content Writer', icon: PenLine },
  { href: '/settings', label: 'Settings', icon: Settings },
];

export default function Sidebar() {
  const pathname = usePathname();
  const [aiConfigured, setAiConfigured] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem('wikiforge_settings');
      if (stored) {
        const parsed = JSON.parse(stored);
        // Use setTimeout to avoid synchronous setState in effect
        setTimeout(() => setAiConfigured(!!parsed.activeProvider), 0);
      }
    } catch {
      // localStorage unavailable or corrupted — treat as unconfigured
    }
  }, [pathname]); // re-check on route change so it updates after Settings page saves

  return (
    <aside className="wf-sidebar">
      <div className="p-5 pb-6">
        <Link href="/" className="flex items-center gap-3 group">
          <div
            className="w-9 h-9 rounded-lg flex items-center justify-center"
            style={{
              background: 'linear-gradient(135deg, var(--wf-accent) 0%, var(--wf-accent-dim) 100%)',
            }}
          >
            <Flame size={18} color="#0d0e13" strokeWidth={2.5} />
          </div>
          <div>
            <h1
              className="text-[15px] font-bold tracking-tight"
              style={{ color: 'var(--wf-text-primary)' }}
            >
              WikiForge
            </h1>
            <p
              className="text-[11px] font-medium tracking-wide uppercase"
              style={{ color: 'var(--wf-text-muted)' }}
            >
              AI Citation Engine
            </p>
          </div>
        </Link>
      </div>

      <nav className="flex-1 py-2">
        <div
          className="px-5 pb-2 text-[11px] font-semibold tracking-wider uppercase"
          style={{ color: 'var(--wf-text-muted)' }}
        >
          Navigation
        </div>
        {NAV_ITEMS.map((item) => {
          const isActive =
            pathname === item.href ||
            (item.href !== '/' && pathname.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`wf-sidebar-link ${isActive ? 'active' : ''}`}
            >
              <item.icon size={18} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 m-3 mb-4 rounded-lg" style={{ background: 'var(--wf-bg-secondary)', border: '1px solid var(--wf-border)' }}>
        <div className="flex items-center gap-2 mb-2">
          <div className="wf-pulse" style={{ background: aiConfigured ? 'var(--wf-success)' : 'var(--wf-text-muted)', animationPlayState: aiConfigured ? 'running' : 'paused' }} />
          <span className="text-xs font-medium" style={{ color: aiConfigured ? 'var(--wf-text-secondary)' : 'var(--wf-text-muted)' }}>
            {aiConfigured ? 'AI Ready' : 'No Provider'}
          </span>
        </div>
        <p className="text-[11px] leading-relaxed" style={{ color: 'var(--wf-text-muted)' }}>
          {aiConfigured ? 'AI provider configured and ready.' : 'Configure your AI provider in Settings to get started.'}
        </p>
      </div>
    </aside>
  );
}
