import React from 'react';
import { Shield } from 'lucide-react';

export default function Footer({ onNavigate }) {
  return (
    <footer className="mt-16 border-t border-slate-200/70 dark:border-slate-800/80 bg-white/50 dark:bg-slate-950/50 backdrop-blur-md">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
        <div className="flex items-center gap-2">
          <Shield className="w-4 h-4 text-indigo-500" />
          <span>
            TempBox &copy; {new Date().getFullYear()} — For authorized testing, QA, and privacy protection.
          </span>
        </div>

        <div className="flex items-center gap-5 font-medium">
          <button type="button" onClick={() => onNavigate('home')} className="hover:text-indigo-600 dark:hover:text-indigo-400">
            Home
          </button>
          <button type="button" onClick={() => onNavigate('about')} className="hover:text-indigo-600 dark:hover:text-indigo-400">
            About
          </button>
          <button type="button" onClick={() => onNavigate('privacy')} className="hover:text-indigo-600 dark:hover:text-indigo-400">
            Privacy Policy
          </button>
          <button type="button" onClick={() => onNavigate('contact')} className="hover:text-indigo-600 dark:hover:text-indigo-400">
            Contact
          </button>
        </div>
      </div>
    </footer>
  );
}
