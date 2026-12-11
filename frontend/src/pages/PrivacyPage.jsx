import React from 'react';
import { Lock } from 'lucide-react';

export default function PrivacyPage() {
  return (
    <div className="max-w-4xl mx-auto">
      <div className="rounded-3xl border border-slate-200/80 dark:border-slate-800 bg-white/90 dark:bg-slate-900/85 backdrop-blur-xl p-6 sm:p-10 shadow-xl shadow-slate-200/40 dark:shadow-black/30 space-y-6">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-indigo-100 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-300 flex items-center justify-center">
            <Lock className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Privacy Policy
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Effective Date: December 2026
            </p>
          </div>
        </div>

        <div className="space-y-5 text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed">
          <section>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-1.5">
              1. Ephemeral Data &amp; Automatic Deletion
            </h2>
            <p>
              Temporary email addresses and all received messages are stored solely for the active session window (default 15 minutes). MongoDB Time-To-Live (TTL) indexes automatically and permanently delete expired addresses and messages from the database.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-1.5">
              2. Token-Based Inbox Isolation
            </h2>
            <p>
              Each temporary address is protected by a cryptographically random 256-bit access token generated on creation. Only the SHA-256 hash of that token is stored on the server, preventing unauthorized users from reading or deleting your inbox.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-1.5">
              3. Acceptable Use
            </h2>
            <p>
              TempBox is intended for legitimate software testing, QA workflows, and personal spam protection. It must never be used to bypass verification controls, conduct abuse, or access accounts without authorization.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
