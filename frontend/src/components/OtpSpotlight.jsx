import React, { useState } from 'react';
import { Check, Copy, KeyRound } from 'lucide-react';

export default function OtpSpotlight({ messages, onCopySuccess, onSelectMessage }) {
  const [copiedId, setCopiedId] = useState(null);

  const otpMessages = messages.filter((m) => Boolean(m.otpCode));
  if (otpMessages.length === 0) return null;

  const latestOtpMsg = otpMessages[0];

  const handleCopyOtp = async (msg) => {
    try {
      await navigator.clipboard.writeText(msg.otpCode);
      setCopiedId(msg._id);
      if (onCopySuccess) onCopySuccess(`OTP ${msg.otpCode} copied!`);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      if (onCopySuccess) onCopySuccess('Failed to copy OTP code.', 'error');
    }
  };

  return (
    <section className="rounded-2xl border border-indigo-200/80 dark:border-indigo-500/30 bg-gradient-to-r from-indigo-50 via-violet-50 to-cyan-50 dark:from-indigo-950/50 dark:via-violet-950/40 dark:to-slate-900/90 p-5 sm:p-6 shadow-lg shadow-indigo-500/10 transition-all">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start sm:items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shrink-0 shadow-md shadow-indigo-500/25">
            <KeyRound className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-300">
                Detected Verification Code
              </span>
              {otpMessages.length > 1 && (
                <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-indigo-100 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300">
                  +{otpMessages.length - 1} more
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={() => onSelectMessage(latestOtpMsg._id)}
              className="mt-0.5 text-sm text-slate-700 dark:text-slate-300 hover:underline text-left line-clamp-1"
            >
              From <span className="font-semibold">{latestOtpMsg.sender}</span> — {latestOtpMsg.subject}
            </button>
          </div>
        </div>

        <div className="flex items-center gap-3 self-start sm:self-center">
          <div className="px-4 py-2 rounded-xl bg-white dark:bg-slate-950 border border-indigo-200 dark:border-indigo-500/40 font-mono text-xl sm:text-2xl font-bold tracking-[0.2em] text-indigo-700 dark:text-indigo-300 shadow-inner">
            {latestOtpMsg.otpCode}
          </div>

          <button
            type="button"
            onClick={() => handleCopyOtp(latestOtpMsg)}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all shadow-sm ${
              copiedId === latestOtpMsg._id
                ? 'bg-emerald-600 text-white'
                : 'bg-indigo-600 hover:bg-indigo-700 text-white'
            }`}
          >
            {copiedId === latestOtpMsg._id ? (
              <>
                <Check className="w-4 h-4" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                <span>Copy OTP</span>
              </>
            )}
          </button>
        </div>
      </div>
    </section>
  );
}
