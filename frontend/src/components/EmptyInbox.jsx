import React from 'react';
import { Loader2, Mail } from 'lucide-react';

export default function EmptyInbox({ isRefreshing }) {
  return (
    <div className="py-16 px-6 flex flex-col items-center justify-center text-center">
      <div className="relative mb-4">
        <div className="w-16 h-16 rounded-2xl bg-indigo-50 dark:bg-indigo-500/10 text-indigo-500 dark:text-indigo-400 flex items-center justify-center">
          <Mail className="w-8 h-8" />
        </div>
        {isRefreshing && (
          <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-center shadow-sm">
            <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-500" />
          </div>
        )}
      </div>

      <h3 className="text-base font-bold text-slate-900 dark:text-white">
        Your inbox is empty
      </h3>
      <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400 max-w-xs">
        Waiting for incoming emails. New messages and OTP codes will appear here automatically.
      </p>

      <div className="mt-5 inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-100 dark:bg-slate-800/80 text-xs font-medium text-slate-600 dark:text-slate-300">
        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
        <span>Listening for live deliveries</span>
      </div>
    </div>
  );
}
