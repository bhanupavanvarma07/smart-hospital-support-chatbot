import React, { useEffect, useState } from 'react';
import { Sun, Moon } from 'lucide-react';

export default function ThemeToggle() {
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('theme') || 'light';
  });

  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => (prev === 'light' ? 'dark' : 'light'));
  };

  return (
    <button
      onClick={toggleTheme}
      type="button"
      className="p-2.5 rounded-xl border border-slate-200/60 dark:border-slate-800 bg-white/70 dark:bg-slate-900/70 backdrop-blur-md text-slate-600 dark:text-slate-300 hover:text-brand-purple dark:hover:text-brand-accent transition-all duration-300 shadow-sm hover:shadow-md hover:scale-105 active:scale-95"
      aria-label="Toggle dark mode theme"
    >
      <div className="relative w-5 h-5 flex items-center justify-center overflow-hidden">
        {theme === 'light' ? (
          <Sun className="w-5 h-5 transition-transform duration-500 rotate-0 scale-100" />
        ) : (
          <Moon className="w-5 h-5 transition-transform duration-500 rotate-0 scale-100" />
        )}
      </div>
    </button>
  );
}
