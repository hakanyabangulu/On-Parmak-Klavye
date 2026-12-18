import { useEffect, useState } from 'react';

const KEY = 'tr-typing-settings';

export interface Settings {
  sound: boolean;
  assist: boolean;
  introSeen: boolean;
}

const DEFAULTS: Settings = { sound: false, assist: true, introSeen: false };

function load(): Settings {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return DEFAULTS;
    const p = JSON.parse(raw) as Partial<Settings>;
    return {
      sound: typeof p.sound === 'boolean' ? p.sound : DEFAULTS.sound,
      assist: typeof p.assist === 'boolean' ? p.assist : DEFAULTS.assist,
      introSeen: typeof p.introSeen === 'boolean' ? p.introSeen : DEFAULTS.introSeen,
    };
  } catch {
    return DEFAULTS;
  }
}

export function useSettings() {
  const [settings, setSettings] = useState<Settings>(load);
  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(settings)); } catch { /* yoksay */ }
  }, [settings]);

  return {
    ...settings,
    toggleSound: () => setSettings((s) => ({ ...s, sound: !s.sound })),
    toggleAssist: () => setSettings((s) => ({ ...s, assist: !s.assist })),
    dismissIntro: () => setSettings((s) => ({ ...s, introSeen: true })),
    showIntro: () => setSettings((s) => ({ ...s, introSeen: false })),
  };
}
