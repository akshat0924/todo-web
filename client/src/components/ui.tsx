import React from 'react';

export const Input: React.FC<
  React.InputHTMLAttributes<HTMLInputElement> & { label: string; error?: string }
> = ({ label, error, className = '', ...props }) => (
  <label className="block text-sm font-medium text-slate-200">
    <span>{label}</span>
    <input
      className={`mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none focus:ring-1 focus:ring-emerald-500 ${className}`}
      {...props}
    />
    {error && <p className="mt-1 text-xs text-red-400">{error}</p>}
  </label>
);

export const TextArea: React.FC<
  React.TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string; error?: string }
> = ({ label, error, className = '', ...props }) => (
  <label className="block text-sm font-medium text-slate-200">
    <span>{label}</span>
    <textarea
      className={`mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none focus:ring-1 focus:ring-emerald-500 ${className}`}
      {...props}
    />
    {error && <p className="mt-1 text-xs text-red-400">{error}</p>}
  </label>
);

export const Button: React.FC<
  React.ButtonHTMLAttributes<HTMLButtonElement> & { loading?: boolean }
> = ({ children, loading, className = '', ...props }) => (
  <button
    className={`inline-flex items-center justify-center rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-900 shadow-sm hover:bg-emerald-400 disabled:cursor-not-allowed disabled:bg-slate-600 ${className}`}
    disabled={loading || props.disabled}
    {...props}
  >
    {loading && (
      <span className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-slate-900 border-t-transparent" />
    )}
    {children}
  </button>
);

export const Card: React.FC<{ children: React.ReactNode; className?: string }> = ({
  children,
  className = '',
}) => (
  <div className={`rounded-2xl border border-slate-800 bg-slate-900/70 p-6 shadow-lg ${className}`}>
    {children}
  </div>
);


