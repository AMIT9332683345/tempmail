import React, { useState } from 'react';
import {
  Check,
  Clock,
  Copy,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { useCountdown } from '../hooks/useCountdown';

export default function EmailCard({
  session,
  isGenerating,
  isConnected,
  onGenerateNew,
  onCopySuccess,
}) {
  const [copied, setCopied] = useState(false);
  const { formatted, isExpired, progressPercent } = useCountdown(
    session?.expiresAt,
    session?.ttlSeconds || 900
  );

  const handleCopy = async () => {
    if (!session?.email) return;
    try {
      await navigator.clipboard.writeText(session.email);
      setCopied(true);
      if (onCopySuccess) onCopySuccess('Email address copied to clipboard!');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      if (onCopySuccess) onCopySuccess('Failed to copy email address.', 'error');
    }
  };

  return (
    <section className="relative overflow-hidden rounded-3xl border border-slate-200/80 dark:border-slate-800 bg-white/90 dark:bg-slate-900/85 backdrop-blur-xl shadow-xl shadow-slate-200/50 dark:shadow-black/40 p-6 sm:p-8 transition-all">
      {/* Subtle decorative glow */}
      <div className="pointer-events-none absolute -top-24 -right-24 w-64 h-64 rounded-full bg-indigo-500/10 dark:bg-indigo-500/15 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -left-24 w-64 h-64 rounded-full bg-cyan-500/10 dark:bg-cyan-500/10 blur-3xl" />

      <div className="relative z-10">
        {/* Top status row */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300 border border-emerald-200/60 dark:border-emerald-500/20">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Private &amp; Token-Protected Inbox</span>
          </div>

          <div className="flex items-center gap-3">
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${
                isConnected
                  ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300'
                  : 'bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300'
              }`}
            >
              {isConnected ? (
                <>
                  <Wifi className="w-3.5 h-3.5" />
                  <span>Real-time Active</span>
                </>
              ) : (
                <>
                  <WifiOff className="w-3.5 h-3.5" />
                  <span>Auto-Polling (5s)</span>
                </>
              )}
            </span>
          </div>
        </div>

        {/* Main Heading */}
        <div className="text-center max-w-2xl mx-auto mb-6">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Your Temporary Email Address
          </h1>
          <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-400">
            Receive real incoming emails, verification links, and OTP codes instantly without exposing your personal inbox.
          </p>
        </div>

        {/* Email Display & Buttons */}
        <div className="max-w-3xl mx-auto">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 p-2.5 rounded-2xl bg-slate-100/90 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800">
            <div className="flex-1 px-3 py-2.5 flex items-center justify-between min-w-0">
              {isGenerating && !session?.email ? (
                <div className="flex items-center gap-2.5 text-slate-500 dark:text-slate-400">
                  <Loader2 className="w-4 h-4 animate-spin text-indigo-500" />
                  <span className="text-sm font-medium">Generating secure address...</span>
                </div>
              ) : (
                <span
                  className="font-mono text-sm sm:text-base md:text-lg font-semibold text-slate-900 dark:text-slate-100 truncate select-all"
                  title={session?.email || ''}
                >
                  {session?.email || 'No address active'}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleCopy}
                disabled={!session?.email || isGenerating}
                className={`flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all shadow-sm ${
                  copied
                    ? 'bg-emerald-600 text-white shadow-emerald-500/25'
                    : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-500/25 disabled:opacity-50'
                }`}
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span>Copy Email</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => onGenerateNew(false)}
                disabled={isGenerating}
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all disabled:opacity-50"
              >
                {isGenerating ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <RefreshCw className="w-4 h-4" />
                )}
                <span>Generate New Email</span>
              </button>
            </div>
          </div>

          {/* Expiration Countdown Bar */}
          <div className="mt-4 flex flex-col gap-2">
            <div className="flex items-center justify-between text-xs sm:text-sm">
              <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400">
                <Clock className="w-4 h-4 text-indigo-500" />
                <span>
                  {isExpired
                    ? 'This temporary address has expired.'
                    : 'Auto-expires and purges all messages in:'}
                </span>
              </div>
              <div className="flex items-center gap-2">
                {isExpired ? (
                  <button
                    type="button"
                    onClick={() => onGenerateNew(false)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    Generate fresh address
                  </button>
                ) : (
                  <span className="font-mono font-bold text-slate-900 dark:text-white bg-slate-100 dark:bg-slate-800 px-2.5 py-0.5 rounded-md">
                    {formatted}
                  </span>
                )}
              </div>
            </div>

            <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-1000 ${
                  progressPercent < 20
                    ? 'bg-rose-500'
                    : progressPercent < 50
                    ? 'bg-amber-500'
                    : 'bg-gradient-to-r from-indigo-500 to-cyan-500'
                }`}
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
