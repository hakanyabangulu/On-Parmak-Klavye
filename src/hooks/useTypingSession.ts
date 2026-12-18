import { useCallback, useEffect, useRef, useState } from 'react';
import { isLayoutMismatch } from '../engine/coach';
import { computeMetrics } from '../engine/metrics';
import { applyKey, createSession } from '../engine/session';
import { playKey } from '../engine/sound';
import { ensureTimedText, generateText } from '../engine/textGenerator';
import type { KeystrokeEvent, SessionMetrics, SessionMode, SessionState } from '../types';

function streakOf(events: KeystrokeEvent[]) {
  let n = 0;
  for (let i = events.length - 1; i >= 0; i--) {
    if (!events[i].correct) break;
    n++;
  }
  return n;
}

export function useTypingSession(mode: SessionMode, onFinish: (m: SessionMetrics, s: SessionState) => void, sound: boolean) {
  const [state, setState] = useState<SessionState>(() => createSession(mode, generateText(mode)));
  const [now, setNow] = useState(() => Date.now());
  const [paused, setPaused] = useState(false);
  const [capsLock, setCapsLock] = useState(false);
  const [layoutWarn, setLayoutWarn] = useState(false);
  const [focused, setFocused] = useState(false);

  const reported = useRef(false);
  const stateRef = useRef(state);
  const cb = useRef(onFinish);
  const soundRef = useRef(sound);
  const modeRef = useRef(mode);
  const pausedRef = useRef(false);
  const offsetRef = useRef(0);
  const pauseBegan = useRef<number | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const pendingCode = useRef('Unknown');
  const deadRef = useRef(false);
  const lastEmit = useRef({ ch: '', t: 0 });
  const capsRef = useRef(false);
  const mismatchRef = useRef(0);
  const layoutDismissed = useRef(false);

  stateRef.current = state;
  cb.current = onFinish;
  soundRef.current = sound;
  modeRef.current = mode;

  const reset = useCallback(() => {
    reported.current = false;
    offsetRef.current = 0;
    pauseBegan.current = null;
    pausedRef.current = false;
    deadRef.current = false;
    mismatchRef.current = 0;
    layoutDismissed.current = false;
    lastEmit.current = { ch: '', t: 0 };
    setPaused(false);
    setLayoutWarn(false);
    const next = createSession(modeRef.current, generateText(modeRef.current));
    stateRef.current = next;
    setState(next);
    setNow(Date.now());
    if (inputRef.current) inputRef.current.value = '';
    inputRef.current?.focus();
  }, []);

  const togglePause = useCallback(() => {
    if (stateRef.current.status !== 'running') return;
    if (pausedRef.current) {
      if (pauseBegan.current) offsetRef.current += Date.now() - pauseBegan.current;
      pauseBegan.current = null;
      pausedRef.current = false;
      setPaused(false);
      setNow(Date.now() - offsetRef.current);
      inputRef.current?.focus();
      return;
    }
    pauseBegan.current = Date.now();
    pausedRef.current = true;
    setPaused(true);
  }, []);

  const dismissLayout = useCallback(() => {
    layoutDismissed.current = true;
    setLayoutWarn(false);
  }, []);

  const emit = useCallback((ch: string, code: string) => {
    const s = stateRef.current;
    if (!ch || pausedRef.current || s.status === 'finished') return;
    const stamp = performance.now();
    if (lastEmit.current.ch === ch && stamp - lastEmit.current.t < 25) return;
    lastEmit.current = { ch, t: stamp };
    const extend = s.mode.kind === 'timed' ? ensureTimedText : undefined;
    const next = applyKey(s, ch, code || 'Unknown', Date.now() - offsetRef.current, extend);
    if (next === s) return;
    const expected = s.text[s.cursor] ?? '';
    if (expected !== ch && isLayoutMismatch(expected, ch, code, capsRef.current)) {
      mismatchRef.current += 1;
      if (mismatchRef.current >= 2 && !layoutDismissed.current) setLayoutWarn(true);
    }
    if (soundRef.current) playKey(expected === ch);
    stateRef.current = next;
    setState(next);
    setNow(Date.now() - offsetRef.current);
  }, []);

  useEffect(() => { inputRef.current?.focus(); }, []);

  useEffect(() => {
    if (state.status === 'finished') inputRef.current?.blur();
  }, [state.status]);

  useEffect(() => {
    const syncCaps = (e: KeyboardEvent) => {
      const next = e.getModifierState('CapsLock');
      capsRef.current = next;
      setCapsLock((c) => (c === next ? c : next));
    };
    const onKey = (e: KeyboardEvent) => {
      syncCaps(e);
      if (e.key === 'F2' && !e.repeat) {
        if (e.defaultPrevented || stateRef.current.status !== 'running') return;
        e.preventDefault();
        togglePause();
        return;
      }
      if ((e.key === 'Tab' || e.key === 'Escape') && !e.repeat) {
        if (e.defaultPrevented || stateRef.current.status === 'finished') return;
        e.preventDefault();
        reset();
        return;
      }
      if (e.target === inputRef.current) return;
      if (e.target instanceof HTMLElement && e.target.closest('button, a, input, textarea, select')) return;
      if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
      if (stateRef.current.status === 'finished' || pausedRef.current) return;
      if (e.key === 'Dead') {
        deadRef.current = true;
        pendingCode.current = e.code;
        inputRef.current?.focus();
        return;
      }
      if (e.key.length === 1) {
        e.preventDefault();
        emit(e.key, e.code);
      }
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('keyup', syncCaps);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('keyup', syncCaps);
    };
  }, [emit, reset, togglePause]);

  const limit = mode.kind === 'timed' ? mode.durationSec * 1000 : null;

  useEffect(() => {
    if (state.status !== 'running' || paused) return;
    const id = window.setInterval(() => {
      const n = Date.now() - offsetRef.current;
      setNow(n);
      if (!limit) return;
      const s = stateRef.current;
      if (s.status === 'running' && s.startedAt !== null && n - s.startedAt >= limit) {
        const next: SessionState = { ...s, status: 'finished', endedAt: s.startedAt + limit };
        stateRef.current = next;
        setState(next);
      }
    }, 100);
    return () => window.clearInterval(id);
  }, [state.status, paused, limit]);

  useEffect(() => {
    if (!state.lastFeedback) return;
    const id = window.setTimeout(() => {
      const s = stateRef.current;
      if (!s.lastFeedback) return;
      const next = { ...s, lastFeedback: null };
      stateRef.current = next;
      setState(next);
    }, 170);
    return () => window.clearTimeout(id);
  }, [state.events.length]);

  useEffect(() => {
    if (state.status === 'finished' && !reported.current) {
      reported.current = true;
      const dur = (state.endedAt ?? Date.now()) - (state.startedAt ?? Date.now());
      cb.current(computeMetrics(state.events, Math.max(0, dur)), state);
    }
  }, [state]);

  const elapsed = state.startedAt === null ? 0 : Math.max(0, (state.endedAt ?? now) - state.startedAt);

  const inputProps = {
    ref: inputRef,
    type: 'text' as const,
    autoCapitalize: 'none' as const,
    autoCorrect: 'off' as const,
    autoComplete: 'off' as const,
    spellCheck: false as const,
    'aria-label': 'Yazma alanı',
    tabIndex: -1,
    className: 'capture-input',
    onFocus: () => setFocused(true),
    onBlur: () => setFocused(false),
    onKeyDown: (e: React.KeyboardEvent<HTMLInputElement>) => {
      const native = e.nativeEvent;
      if (native.repeat) {
        e.preventDefault();
        return;
      }
      if (native.metaKey || native.ctrlKey || native.altKey) return;
      if (native.key === 'Backspace') {
        e.preventDefault();
        return;
      }
      if (native.key === 'Dead') {
        deadRef.current = true;
        pendingCode.current = native.code;
        return;
      }
      if (native.key === 'Tab' || native.key === 'Escape' || native.key === 'F2') return;
      if (deadRef.current) {
        deadRef.current = false;
        pendingCode.current = native.code;
        if (native.key.length === 1 && native.key !== ' ') {
          e.preventDefault();
          emit(native.key, native.code);
        }
        return;
      }
      if (native.key.length === 1) {
        e.preventDefault();
        emit(native.key, native.code);
      }
    },
    onInput: (e: React.FormEvent<HTMLInputElement>) => {
      const el = e.currentTarget;
      const value = el.value;
      el.value = '';
      if (!value) return;
      for (const ch of value) emit(ch, pendingCode.current || 'Unknown');
      deadRef.current = false;
    },
    onCompositionEnd: (e: React.CompositionEvent<HTMLInputElement>) => {
      deadRef.current = false;
      if (e.data) {
        for (const ch of e.data) emit(ch, pendingCode.current || 'Unknown');
      }
      if (inputRef.current) inputRef.current.value = '';
    },
  };

  return {
    state,
    reset,
    metrics: computeMetrics(state.events, elapsed),
    elapsed,
    limit,
    paused,
    togglePause,
    capsLock,
    layoutWarn,
    dismissLayout,
    focused,
    inputProps,
    typeChar: emit,
    focusInput: () => inputRef.current?.focus(),
    streak: streakOf(state.events),
  };
}
