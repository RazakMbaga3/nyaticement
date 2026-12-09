'use client';

import { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { api } from '../_components/api';
import { Alert, Spinner, btn, inputClass } from '../_components/ui';

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [info, setInfo] = useState(null);
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api('/api/admin/login').then(setInfo).catch(() => setInfo({ needsName: true }));
  }, []);

  async function submit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await api('/api/admin/login', { json: { name, password } });
      const next = params.get('next');
      router.replace(next && next.startsWith('/admin') ? next : '/admin');
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-nyati-navy px-4 py-12">
      <div className="w-full max-w-sm bg-white">
        <div className="border-t-4 border-nyati-orange px-8 pb-8 pt-7">
          <p className="text-xs font-semibold uppercase tracking-widest text-nyati-orange-dark">Nyati Cement</p>
          <h1 className="mt-1 text-2xl font-bold text-nyati-navy">Website admin</h1>
          <p className="mt-2 text-sm text-gray-600">Sign in to manage news, jobs, blog posts, tenders and documents.</p>

          {info?.problem && (
            <div className="mt-5">
              <Alert tone="warning" title="The admin is not set up yet">
                {info.problem} Ask the web team to add it in the Vercel project settings.
              </Alert>
            </div>
          )}

          <form onSubmit={submit} className="mt-6 space-y-4">
            {info?.needsName && (
              <div>
                <label htmlFor="name" className="mb-1 block text-sm font-medium text-gray-800">Your name</label>
                <input
                  id="name"
                  className={inputClass}
                  autoComplete="username"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  autoFocus
                />
              </div>
            )}
            <div>
              <label htmlFor="password" className="mb-1 block text-sm font-medium text-gray-800">Password</label>
              <input
                id="password"
                type="password"
                className={inputClass}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoFocus={info && !info.needsName}
              />
            </div>
            {error && <Alert tone="error">{error}</Alert>}
            <button type="submit" className={`${btn.primary} w-full py-2.5`} disabled={busy || !info}>
              {busy && <Spinner />} Sign in
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginForm />
    </Suspense>
  );
}
