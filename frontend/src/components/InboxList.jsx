import React from 'react';
import { Inbox, KeyRound, RefreshCw, Trash2 } from 'lucide-react';
import EmptyInbox from './EmptyInbox';

function formatRelativeTime(dateInput) {
  const date = new Date(dateInput);
  const diffSec = Math.max(0, Math.floor((Date.now() - date.getTime()) / 1000));
  if (diffSec < 60) return 'Just now';
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export default function InboxList({
  messages,
  selectedMessageId,
  isRefreshing,
  onSelectMessage,
  onRefresh,
  onDeleteMessage,
  onDeleteAll,
}) {
  return (
    <div className="rounded-3xl border border-slate-200/80 dark:border-slate-800 bg-white/90 dark:bg-slate-900/85 backdrop-blur-xl shadow-lg shadow-slate-200/40 dark:shadow-black/30 overflow-hidden flex flex-col">
      {/* Header */}
      <div className="px-5 py-4 border-b border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-indigo-50 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
            <Inbox className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              Inbox
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                {messages.length}
              </span>
            </h2>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Auto-refreshes every 5 seconds
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onRefresh}
            disabled={isRefreshing}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-indigo-500' : ''}`} />
            <span>Refresh</span>
          </button>

          {messages.length > 0 && (
            <button
              type="button"
              onClick={onDeleteAll}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border border-rose-200 dark:border-rose-500/30 bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-500/20 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete All</span>
            </button>
          )}
        </div>
      </div>

      {/* Message List */}
      <div className="divide-y divide-slate-100 dark:divide-slate-800/80 max-h-[540px] overflow-y-auto">
        {messages.length === 0 ? (
          <EmptyInbox isRefreshing={isRefreshing} />
        ) : (
          messages.map((msg) => {
            const isSelected = msg._id === selectedMessageId;
            return (
              <div
                key={msg._id}
                onClick={() => onSelectMessage(msg._id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectMessage(msg._id);
                  }
                }}
                className={`group p-4 sm:px-5 cursor-pointer transition-all flex items-start justify-between gap-3 ${
                  isSelected
                    ? 'bg-indigo-50/80 dark:bg-indigo-500/10 border-l-4 border-l-indigo-600'
                    : 'hover:bg-slate-50 dark:hover:bg-slate-800/40 border-l-4 border-l-transparent'
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                      {msg.sender}
                    </span>
                    <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500 shrink-0">
                      {formatRelativeTime(msg.receivedAt)}
                    </span>
                  </div>

                  <p className="text-sm font-medium text-slate-700 dark:text-slate-300 truncate">
                    {msg.subject || '(No Subject)'}
                  </p>

                  <div className="mt-1.5 flex items-center gap-2">
                    {msg.otpCode && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-mono font-bold bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">
                        <KeyRound className="w-3 h-3" />
                        OTP: {msg.otpCode}
                      </span>
                    )}
                    {msg.textBody && (
                      <span className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        {msg.textBody.slice(0, 75)}
                      </span>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  aria-label="Delete email"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteMessage(msg._id);
                  }}
                  className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:text-rose-400 dark:hover:bg-rose-500/10 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-all shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
