import React, { useCallback, useRef, useState } from 'react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Toast from './components/Toast';
import HomePage from './pages/HomePage';
import AboutPage from './pages/AboutPage';
import PrivacyPage from './pages/PrivacyPage';
import ContactPage from './pages/ContactPage';
import { useTheme } from './hooks/useTheme';
import { useInbox } from './hooks/useInbox';

export default function App() {
  const { theme, toggleTheme } = useTheme();
  const [activePage, setActivePage] = useState('home');
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  const notify = useCallback((message, type = 'success') => {
    setToast({ message, type });
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
    }, 3500);
  }, []);

  const inbox = useInbox(notify);

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-slate-50 via-indigo-50/40 to-cyan-50/40 dark:from-slate-950 dark:via-slate-900 dark:to-indigo-950/30 text-slate-900 dark:text-slate-100 transition-colors duration-300">
      <Navbar
        activePage={activePage}
        onNavigate={setActivePage}
        theme={theme}
        onToggleTheme={toggleTheme}
      />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-10">
        {activePage === 'home' && <HomePage inbox={inbox} notify={notify} />}
        {activePage === 'about' && <AboutPage />}
        {activePage === 'privacy' && <PrivacyPage />}
        {activePage === 'contact' && <ContactPage notify={notify} />}
      </main>

      <Footer onNavigate={setActivePage} />

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
