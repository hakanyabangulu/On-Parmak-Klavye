import type { KeystrokeEvent, SessionMode, SessionState } from '../types';

export type TextExtender = (text: string, cursor: number) => string;

export const createSession = (mode: SessionMode, text: string): SessionState => ({
  mode, text, cursor: 0, status: 'idle', startedAt: null, endedAt: null, events: [], lastFeedback: null,
});

/** Saf fonksiyon: bir tuş vuruşunu işler ve yeni durumu döner. Hatada imleç ilerlemez. */
export function processKey(s: SessionState, key: string, code: string, now: number): SessionState {
  if (s.status === 'finished' || key.length !== 1 || s.cursor >= s.text.length) return s;
  const startedAt = s.startedAt ?? now;
  const t = now - startedAt;
  const prev = s.events[s.events.length - 1];
  const expected = s.text[s.cursor];
  const correct = key === expected;
  const ev: KeystrokeEvent = {
    index: s.cursor, expected, typed: key, correct, t, latency: prev ? t - prev.t : 0,
  };
  const cursor = correct ? s.cursor + 1 : s.cursor;
  const done = cursor >= s.text.length;
  return {
    ...s, startedAt, cursor,
    events: [...s.events, ev],
    status: done ? 'finished' : 'running',
    endedAt: done ? now : null,
    lastFeedback: { code, correct },
  };
}

/**
 * Zamanlı testte metin biterse oturumu kapatma; extender yeni cümle eklediyse devam et.
 * Extender yoksa processKey ile aynıdır.
 */
export function applyKey(
  s: SessionState, key: string, code: string, now: number, extend?: TextExtender,
): SessionState {
  const next = processKey(s, key, code, now);
  if (next === s || !extend) return next;
  const text = extend(next.text, next.cursor);
  if (text === next.text) return next;
  const open = next.cursor < text.length;
  if (next.status === 'finished' && open) return { ...next, text, status: 'running', endedAt: null };
  return { ...next, text };
}
