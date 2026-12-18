import { modeLabel } from '../data/lessons';
import { mergeKeyStats } from '../engine/keyStats';
import type { KeyStatsMap, KeystrokeEvent, SessionMetrics, SessionMode } from '../types';

export interface HistoryItem { date: string; mode: string; wpm: number; accuracy: number }
export interface Progress {
  version: 1;
  unlockAll: boolean;
  lessons: Record<string, { bestWpm: number; bestAccuracy: number; completed: boolean }>;
  keyStats: KeyStatsMap;
  history: HistoryItem[];
}

const STORAGE_KEY = 'tr-typing-progress-v1';

export const emptyProgress = (): Progress => ({
  version: 1, unlockAll: false, lessons: {}, keyStats: {}, history: [],
});

export function loadProgress(): Progress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const p = JSON.parse(raw);
      if (p?.version === 1) return { ...emptyProgress(), ...p };
    }
  } catch { /* yoksay */ }
  return emptyProgress();
}

export function saveProgress(p: Progress) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(p)); } catch { /* yoksay */ }
}

export function bestWpmFor(p: Progress, mode: SessionMode): number {
  if (mode.kind === 'lesson') return p.lessons[mode.lessonId]?.bestWpm ?? 0;
  const label = modeLabel(mode);
  return p.history.reduce((best, h) => (h.mode === label ? Math.max(best, h.wpm) : best), 0);
}

export function recordSession(
  p: Progress, label: string, lessonId: string | undefined,
  m: SessionMetrics, events: KeystrokeEvent[], passed: boolean,
): Progress {
  const lessons = { ...p.lessons };
  if (lessonId) {
    const old = lessons[lessonId];
    lessons[lessonId] = {
      bestWpm: Math.max(old?.bestWpm ?? 0, Math.round(m.wpm)),
      bestAccuracy: Math.max(old?.bestAccuracy ?? 0, Math.round(m.accuracy)),
      completed: (old?.completed ?? false) || passed,
    };
  }
  return {
    ...p, lessons,
    keyStats: mergeKeyStats(p.keyStats, events),
    history: [...p.history, { date: new Date().toISOString(), mode: label, wpm: Math.round(m.wpm), accuracy: Math.round(m.accuracy) }].slice(-200),
  };
}
