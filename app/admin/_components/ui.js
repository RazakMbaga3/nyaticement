'use client';

import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';

export const btn = {
  primary:
    'inline-flex items-center justify-center gap-2 bg-nyati-navy text-white px-4 py-2 text-sm font-semibold hover:bg-navy-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors',
  accent:
    'inline-flex items-center justify-center gap-2 bg-nyati-orange text-nyati-navy px-4 py-2 text-sm font-semibold hover:bg-orange-400 disabled:opacity-50 disabled:cursor-not-allowed transition-colors',
  secondary:
    'inline-flex items-center justify-center gap-2 border border-gray-300 bg-white text-gray-800 px-4 py-2 text-sm font-medium hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors',
  danger:
    'inline-flex items-center justify-center gap-2 bg-red-700 text-white px-4 py-2 text-sm font-semibold hover:bg-red-800 disabled:opacity-50 transition-colors',
  small:
    'inline-flex items-center gap-1 border border-gray-300 bg-white text-gray-700 px-2 py-1 text-xs font-medium hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed',
  link: 'text-sm font-medium text-nyati-orange-dark hover:underline',
};

export const inputClass =
  'block w-full border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder-gray-400 focus:border-nyati-navy focus:outline-none focus:ring-1 focus:ring-nyati-navy';

const BADGE = {
  green: 'bg-green-50 text-green-800 border-green-200',
  gray: 'bg-gray-100 text-gray-700 border-gray-200',
  orange: 'bg-orange-50 text-orange-800 border-orange-200',
  red: 'bg-red-50 text-red-800 border-red-200',
  navy: 'bg-navy-50 text-nyati-navy border-navy-100',
};

export function Badge({ color = 'gray', children }) {
  return (
    <span className={`inline-block whitespace-nowrap border px-2 py-0.5 text-xs font-medium ${BADGE[color]}`}>
      {children}
    </span>
  );
}

export function Spinner({ className = 'h-4 w-4' }) {
  return (
    <svg className={`animate-spin ${className}`} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" className="opacity-25" />
      <path d="M22 12a10 10 0 00-10-10" stroke="currentColor" strokeWidth="3" />
    </svg>
  );
}

export function Alert({ tone = 'error', title, children, action }) {
  const tones = {
    error: 'border-red-300 bg-red-50 text-red-900',
    warning: 'border-orange-300 bg-orange-50 text-orange-900',
    info: 'border-navy-200 bg-navy-50 text-nyati-navy',
    success: 'border-green-300 bg-green-50 text-green-900',
  };
  return (
    <div role={tone === 'error' ? 'alert' : 'status'} className={`border-l-4 px-4 py-3 text-sm ${tones[tone]}`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          {title && <p className="font-semibold">{title}</p>}
          {children && <div className={title ? 'mt-1' : ''}>{children}</div>}
        </div>
        {action}
      </div>
    </div>
  );
}

// ---- Toasts ----------------------------------------------------------------

const ToastContext = createContext(() => {});

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const show = useCallback((message, tone = 'success') => {
    const id = Math.random().toString(36).slice(2);
    setToasts((t) => [...t, { id, message, tone }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 6000);
  }, []);
  return (
    <ToastContext.Provider value={show}>
      {children}
      <div className="fixed bottom-4 right-4 z-[100] flex max-w-sm flex-col gap-2" aria-live="polite">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`border-l-4 bg-white px-4 py-3 text-sm shadow-md ${
              t.tone === 'error' ? 'border-red-600 text-red-900' : 'border-green-600 text-gray-900'
            }`}
          >
            {t.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);

// ---- Confirm dialog --------------------------------------------------------

export function ConfirmDialog({ open, title, children, confirmLabel = 'Delete', busy, onConfirm, onCancel }) {
  const cancelRef = useRef(null);
  const onCancelRef = useRef(onCancel);
  onCancelRef.current = onCancel;
  useEffect(() => {
    if (!open) return;
    cancelRef.current?.focus();
    const onKey = (e) => e.key === 'Escape' && onCancelRef.current();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/40 p-4" onClick={onCancel}>
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        className="w-full max-w-md border border-gray-200 bg-white p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id="confirm-title" className="text-lg font-bold text-nyati-navy">{title}</h2>
        <div className="mt-2 text-sm text-gray-700">{children}</div>
        <div className="mt-6 flex justify-end gap-2">
          <button ref={cancelRef} type="button" className={btn.secondary} onClick={onCancel} disabled={busy}>
            Cancel
          </button>
          <button type="button" className={btn.danger} onClick={onConfirm} disabled={busy}>
            {busy && <Spinner />} {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
