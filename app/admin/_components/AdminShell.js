'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { COLLECTIONS, COLLECTION_KEYS } from '@/app/lib/content/collections';
import { api } from './api';
import { Alert } from './ui';

const SessionContext = createContext(null);
export const useSession = () => useContext(SessionContext);

const ICONS = {
  dashboard: 'M3 12l2-2 7-7 7 7 2 2M5 10v10h4v-6h6v6h4V10',
  news: 'M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10l4 4v10a2 2 0 01-2 2zM7 8h6M7 12h10M7 16h10',
  jobs: 'M20 7H4a1 1 0 00-1 1v11a1 1 0 001 1h16a1 1 0 001-1V8a1 1 0 00-1-1zM16 7V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v2',
  blog: 'M12 6.253v13M12 6.253C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253',
  tenders: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4',
  certificates: 'M12 21a9 9 0 100-18 9 9 0 000 18zM9 12l2 2 4-4',
  documents: 'M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z',
};

function Icon({ d }) {
  return (
    <svg className="h-5 w-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8} aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d={d} />
    </svg>
  );
}

export default function AdminShell({ title, actions, children }) {
  const pathname = usePathname();
  const [session, setSession] = useState(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    api('/api/admin/session').then(setSession).catch(() => {});
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  async function signOut() {
    try { await api('/api/admin/login', { method: 'DELETE' }); } catch {}
    window.location.href = '/admin/login';
  }

  const navItem = (href, label, icon, active) => (
    <Link
      key={href}
      href={href}
      className={`flex items-center gap-3 px-4 py-2.5 text-sm transition-colors ${
        active ? 'bg-white/10 text-white border-l-4 border-nyati-orange pl-3' : 'text-white/75 hover:bg-white/5 hover:text-white'
      }`}
      aria-current={active ? 'page' : undefined}
    >
      <Icon d={icon} />
      {label}
    </Link>
  );

  const b = session?.backend;

  return (
    <SessionContext.Provider value={session}>
        <div className="flex min-h-screen">
          {/* Sidebar */}
          <aside
            className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-nyati-navy text-white transition-transform lg:static lg:translate-x-0 ${
              open ? 'translate-x-0' : '-translate-x-full'
            }`}
          >
            <div className="border-b border-white/10 px-4 py-5">
              <Link href="/admin" className="block">
                <span className="block text-xs font-semibold uppercase tracking-widest text-nyati-orange">Nyati Cement</span>
                <span className="block text-lg font-bold">Website admin</span>
              </Link>
            </div>
            <nav className="flex-1 overflow-y-auto py-3" aria-label="Admin">
              {navItem('/admin', 'Dashboard', ICONS.dashboard, pathname === '/admin')}
              <p className="px-4 pb-1 pt-4 text-xs font-semibold uppercase tracking-wider text-white/50">Content</p>
              {COLLECTION_KEYS.map((key) =>
                navItem(`/admin/${key}`, COLLECTIONS[key].label, ICONS[key], pathname?.startsWith(`/admin/${key}`))
              )}
            </nav>
            <div className="space-y-3 border-t border-white/10 px-4 py-4 text-sm">
              <a href="/" target="_blank" rel="noopener noreferrer" className="block text-white/80 hover:text-white">
                View website ↗
              </a>
              {session?.user && (
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-white/70" title={session.user}>Signed in as <strong className="text-white">{session.user}</strong></span>
                  <button type="button" onClick={signOut} className="text-nyati-orange hover:underline">
                    Sign out
                  </button>
                </div>
              )}
            </div>
          </aside>
          {open && <div className="fixed inset-0 z-30 bg-black/40 lg:hidden" onClick={() => setOpen(false)} />}

          {/* Main */}
          <div className="flex min-w-0 flex-1 flex-col">
            <header className="sticky top-0 z-20 border-b border-gray-200 bg-white">
              <div className="flex items-center gap-3 px-4 py-3 sm:px-6">
                <button
                  type="button"
                  className="-ml-1 p-1 text-nyati-navy lg:hidden"
                  onClick={() => setOpen(true)}
                  aria-label="Open menu"
                >
                  <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" d="M4 6h16M4 12h16M4 18h16" />
                  </svg>
                </button>
                <h1 className="min-w-0 flex-1 truncate text-lg font-bold text-nyati-navy sm:text-xl">{title}</h1>
                {actions && <div className="flex flex-shrink-0 items-center gap-2">{actions}</div>}
              </div>
              {b && (
                <p className="border-t border-gray-100 bg-gray-50 px-4 py-1.5 text-xs text-gray-600 sm:px-6">
                  {b.kind === 'github' && (
                    <>Saving to GitHub ({b.repo}, branch <strong>{b.branch}</strong>). The website updates a few minutes after each save.</>
                  )}
                  {b.kind === 'local' && <>Local development: saves go straight to the files in your working copy.</>}
                  {b.kind === 'none' && <>Saving is not set up on this server.</>}
                </p>
              )}
            </header>
            <main className="flex-1 px-4 py-6 sm:px-6">
              {session?.problem && (
                <div className="mb-6">
                  <Alert tone="error" title="Changes cannot be saved yet">{session.problem}</Alert>
                </div>
              )}
              {children}
            </main>
          </div>
        </div>
    </SessionContext.Provider>
  );
}
