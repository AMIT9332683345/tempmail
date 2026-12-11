import React, { useMemo, useState } from 'react';
import DOMPurify from 'dompurify';
import {
  ArrowLeft,
  Check,
  Clock,
  Code,
  Copy,
  FileText,
  KeyRound,
  MailOpen,
  Trash2,
  User,
} from 'lucide-react';

export default function MessageViewer({
  message,
  onClose,
  onDelete,
  onCopySuccess,
}) {
  const [viewMode, setViewMode] = useState('html');
  const [copiedOtp, setCopiedOtp] = useState(false);

  const sanitizedSrcDoc = useMemo(() => {
    if (!message?.htmlBody) return '';
    const clean = DOMPurify.sanitize(message.htmlBody, {
      FORBID_TAGS: ['script', 'iframe', 'object', 'embed', 'form'],
      FORBID_ATTR: ['onerror', 'onload', 'onclick', 'onmouseover'],
    });
    return `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<style>
  body {
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    font-size: 14px;
    line-height: 1.6;
    color: #1e293b;
    margin: 16px;
    word-break: break-word;
  }
  a { color: #4f46e5; }
  img { max-width: 100%; height: auto; }
  pre, code { background: #f1f5f9; padding: 2px 6px; border-radius: 4px; }
</style>
</head>
<body>${clean}</body>
</html>`;
  }, [message?.htmlBody]);

  if (!message) {
    return (
      <div className="rounded-3xl border border-slate-200/80 dark:border-slate-800 bg-white/80 dark:bg-slate-900/75 backdrop-blur-xl shadow-lg shadow-slate-200/40 dark:shadow-black/30 p-8 flex flex-col items-center justify-center text-center min-h-[420px]">
        <div className="w-14 h-14 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 flex items-center justify-center mb-4">
          <MailOpen className="w-7 h-7" />
        </div>
        <h3 className="text-base font-bold text-slate-900 dark:text-white">
          Select an email to read
        </h3>
        <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400 max-w-xs">
          Click any message from your inbox to inspect its full content, sender details, and extracted verification codes.
        </p>
      </div>
    );
  }

  const hasHtml = Boolean(message.htmlBody && message.htmlBody.trim().length > 0);
  const showHtml = hasHtml && viewMode === 'html';

  const handleCopyOtp = async () => {
    if (!message.otpCode) return;
    try {
      await navigator.clipboard.writeText(message.otpCode);
      setCopiedOtp(true);
      if (onCopySuccess) onCopySuccess(`OTP ${message.otpCode} copied!`);
      setTimeout(() => setCopiedOtp(false), 2000);
    } catch {
      if (onCopySuccess) onCopySuccess('Failed to copy OTP.', 'error');
    }
  };

  return (
    <div className="rounded-3xl border border-slate-200/80 dark:border-slate-800 bg-white/95 dark:bg-slate-900/90 backdrop-blur-xl shadow-lg shadow-slate-200/40 dark:shadow-black/30 overflow-hidden flex flex-col min-h-[420px]">
      {/* Top Toolbar */}
      <div className="px-5 py-3.5 border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onClose}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to list</span>
        </button>

        <div className="flex items-center gap-2">
          {hasHtml && (
            <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-0.5">
              <button
                type="button"
                onClick={() => setViewMode('html')}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
                  viewMode === 'html'
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                <Code className="w-3.5 h-3.5" />
                <span>HTML</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('text')}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
                  viewMode === 'text'
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Text</span>
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => onDelete(message._id)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border border-rose-200 dark:border-rose-500/30 bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-500/20 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Delete</span>
          </button>
        </div>
      </div>

      {/* Message Metadata */}
      <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800/80 space-y-2.5">
        <h3 className="text-lg font-bold text-slate-900 dark:text-white break-words">
          {message.subject || '(No Subject)'}
        </h3>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-400">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-7 h-7 rounded-full bg-indigo-100 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-300 flex items-center justify-center shrink-0">
              <User className="w-3.5 h-3.5" />
            </div>
            <span className="font-medium text-slate-800 dark:text-slate-200 truncate">
              {message.sender}
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <Clock className="w-3.5 h-3.5" />
            <span>{new Date(message.receivedAt).toLocaleString()}</span>
          </div>
        </div>

        {/* Inline OTP Highlight inside message */}
        {message.otpCode && (
          <div className="mt-2 flex flex-wrap items-center justify-between gap-3 p-3 rounded-xl bg-indigo-50 dark:bg-indigo-500/15 border border-indigo-200/80 dark:border-indigo-500/30">
            <div className="flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-indigo-600 dark:text-indigo-300" />
              <span className="text-xs font-semibold text-indigo-800 dark:text-indigo-200">
                Verification Code:
              </span>
              <span className="font-mono text-base font-bold tracking-widest text-indigo-700 dark:text-indigo-300">
                {message.otpCode}
              </span>
            </div>

            <button
              type="button"
              onClick={handleCopyOtp}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                copiedOtp
                  ? 'bg-emerald-600 text-white'
                  : 'bg-indigo-600 hover:bg-indigo-700 text-white'
              }`}
            >
              {copiedOtp ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedOtp ? 'Copied' : 'Copy OTP'}</span>
            </button>
          </div>
        )}
      </div>

      {/* Email Body */}
      <div className="flex-1 bg-white dark:bg-slate-950/60 p-4 sm:p-5 overflow-auto">
        {showHtml ? (
          <iframe
            title="Sanitized Email Content"
            sandbox=""
            srcDoc={sanitizedSrcDoc}
            className="w-full min-h-[340px] rounded-xl border border-slate-200 dark:border-slate-800 bg-white"
          />
        ) : (
          <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-slate-700 dark:text-slate-300">
            {message.textBody || 'This email has no plain-text body.'}
          </pre>
        )}
      </div>
    </div>
  );
}
