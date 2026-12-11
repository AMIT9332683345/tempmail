import React from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';

const STYLES = {
  success: 'bg-emerald-600 text-white shadow-emerald-500/25',
  error: 'bg-rose-600 text-white shadow-rose-500/25',
  info: 'bg-indigo-600 text-white shadow-indigo-500/25',
};

export default function Toast({ toast, onDismiss }) {
  if (!toast) return null;

  const Icon =
    toast.type === 'error'
      ? AlertCircle
      : toast.type === 'info'
      ? Info
      : CheckCircle2;

  return (
    <div className="fixed bottom-5 right-5 z-50 animate-bounce-in">
      <div
        className={`flex items-center gap-2.5 px-4 py-3 rounded-2xl shadow-xl text-sm font-semibold ${
          STYLES[toast.type] || STYLES.success
        }`}
      >
        <Icon className="w-4 h-4 shrink-0" />
        <span>{toast.message}</span>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notification"
          className="ml-1 p-0.5 rounded-lg hover:bg-white/20 transition-colors"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
