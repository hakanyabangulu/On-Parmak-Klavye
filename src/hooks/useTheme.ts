import { useEffect, useState } from 'react';

const KEY = 'tr-typing-theme';

export function useTheme() {
  const [dark, setDark] = useState<boolean>(() => {
    try {
      const v = localStorage.getItem(KEY);
      if (v) return v === 'dark';
    } catch { /* yoksay */ }
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });
  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    try { localStorage.setItem(KEY, dark ? 'dark' : 'light'); } catch { /* yoksay */ }
  }, [dark]);
  return { dark, toggle: () => setDark((d) => !d) };
}
