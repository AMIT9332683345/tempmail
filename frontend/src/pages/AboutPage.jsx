import React from 'react';
import { Clock, KeyRound, ShieldCheck, Zap } from 'lucide-react';

const FEATURES = [
  {
    icon: Zap,
    title: 'Real-Time Inbound Delivery',
    description:
      'Powered by verified inbound email webhooks and Socket.IO, incoming messages appear in your dashboard the moment they arrive.',
  },
  {
    icon: KeyRound,
    title: 'Intelligent OTP Extraction',
    description:
      'Automatically identifies 4–8 digit verification codes in subjects and bodies while filtering out phone numbers, dates, and invoice IDs.',
  },
  {
    icon: ShieldCheck,
    title: 'Token-Protected & XSS-Safe',
    description:
      'Every generated address is paired with a 256-bit secret access token stored only as a SHA-256 hash. All HTML is sanitized and sandboxed.',
  },
  {
    icon: Clock,
    title: 'Automatic TTL Expiration',
    description:
      'MongoDB TTL indexes automatically purge expired email addresses and their messages so no temporary data lingers.',
  },
];

export default function AboutPage() {
  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="rounded-3xl border border-slate-200/80 dark:border-slate-800 bg-white/90 dark:bg-slate-900/85 backdrop-blur-xl p-6 sm:p-10 shadow-xl shadow-slate-200/40 dark:shadow-black/30">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          About TempBox
        </h1>
        <p className="mt-3 text-base text-slate-600 dark:text-slate-400 leading-relaxed">
          TempBox is a modern temporary email and demo inbox platform built for developers, QA engineers, and privacy-conscious users. It provides instant disposable email addresses backed by real MX routing, signed inbound webhooks, and zero-trust inbox isolation.
        </p>

        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-5">
          {FEATURES.map((feat) => {
            const Icon = feat.icon;
            return (
              <div
                key={feat.title}
                className="p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/60"
              >
                <div className="w-10 h-10 rounded-xl bg-indigo-100 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-300 flex items-center justify-center mb-3">
                  <Icon className="w-5 h-5" />
                </div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  {feat.title}
                </h2>
                <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {feat.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
