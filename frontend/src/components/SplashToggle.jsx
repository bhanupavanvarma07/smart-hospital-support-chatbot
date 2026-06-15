import React, { useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';

export default function SplashToggle() {
  const [enabled, setEnabled] = useState(() => {
    return localStorage.getItem('smart_hospital_splash_cursor_enabled') !== 'false';
  });

  const toggleSplash = () => {
    const nextVal = !enabled;
    setEnabled(nextVal);
    localStorage.setItem('smart_hospital_splash_cursor_enabled', String(nextVal));
    window.dispatchEvent(new Event('smart_hospital_splash_cursor_toggle'));
  };

  return (
    <button
      onClick={toggleSplash}
      type="button"
      className={`p-2.5 rounded-xl border backdrop-blur-md transition-all duration-300 shadow-sm hover:shadow-md hover:scale-105 active:scale-95 flex items-center justify-center ${
        enabled
          ? 'border-brand-purple/40 bg-brand-purple/10 text-brand-purple dark:text-brand-accent shadow-brand-purple/5'
          : 'border-slate-200/60 dark:border-slate-800 bg-white/70 dark:bg-slate-900/70 text-slate-450 dark:text-slate-400 hover:text-brand-indigo dark:hover:text-white'
      }`}
      title={enabled ? "Disable fluid cursor trails" : "Enable fluid cursor trails"}
      aria-label="Toggle fluid cursor simulation"
    >
      <div className="relative w-5 h-5 flex items-center justify-center">
        <Sparkles className={`w-5 h-5 transition-transform duration-300 ${enabled ? 'scale-110 rotate-12 animate-pulse' : 'scale-90 rotate-0 opacity-60'}`} />
      </div>
    </button>
  );
}
