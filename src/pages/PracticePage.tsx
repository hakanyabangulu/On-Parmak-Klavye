import { useCallback, useEffect, useState, type MouseEvent } from 'react';
import { ResultModal } from '../components/ResultModal';
import { StatsBar } from '../components/StatsBar';
import { TextDisplay } from '../components/TextDisplay';
import { VisualKeyboard } from '../components/VisualKeyboard';
import { LESSONS, lessonPassed, modeLabel } from '../data/lessons';
import { confusionHint } from '../engine/coach';
import { glyphName } from '../engine/turkish';
import { useTypingSession } from '../hooks/useTypingSession';
import { bestWpmFor, type Progress } from '../store/progress';
import type { KeystrokeEvent, SessionMetrics, SessionMode, SessionState } from '../types';

interface Props {
  mode: SessionMode;
  progress: Progress;
  sound: boolean;
  assist: boolean;
  onToggleAssist: () => void;
  onRecord: (label: string, lessonId: string | undefined, m: SessionMetrics, events: KeystrokeEvent[], passed: boolean) => void;
  onStart: (m: SessionMode) => void;
  onExit: () => void;
}

export function PracticePage({ mode, progress, sound, assist, onToggleAssist, onRecord, onStart, onExit }: Props) {
  const lesson = mode.kind === 'lesson' ? LESSONS.find((l) => l.id === mode.lessonId) : undefined;
  const label = modeLabel(mode);
  const [result, setResult] = useState<{
    m: SessionMetrics; passed: boolean; events: KeystrokeEvent[]; isRecord: boolean; previousBest: number;
  } | null>(null);

  const handleFinish = (m: SessionMetrics, s: SessionState) => {
    const passed = lesson ? lessonPassed(lesson, m) : true;
    const previousBest = bestWpmFor(progress, mode);
    const isRecord = Math.round(m.wpm) > previousBest && previousBest > 0;
    if (s.events.length > 0) onRecord(label, lesson?.id, m, s.events, passed);
    setResult({ m, passed, events: s.events, isRecord, previousBest });
  };

  const session = useTypingSession(mode, handleFinish, sound);
  const { state, reset, metrics, elapsed, limit, paused, togglePause, capsLock, layoutWarn, dismissLayout, focused, inputProps, typeChar, focusInput, streak } = session;
  useEffect(() => { if (state.status !== 'finished') setResult(null); }, [state.status]);

  const next = lesson ? LESSONS[LESSONS.indexOf(lesson) + 1] : undefined;
  const last = state.events[state.events.length - 1];
  const wrong = state.lastFeedback?.correct === false;
  const hint = last && !last.correct ? confusionHint(last.expected, last.typed) : null;
  const progressPct = limit
    ? Math.min(100, (elapsed / limit) * 100)
    : (state.text.length ? (state.cursor / state.text.length) * 100 : 0);
  const hot = !!lesson && elapsed > 3000
    && Math.round(metrics.wpm) >= lesson.passCriteria.minWpm
    && Math.round(metrics.accuracy) >= lesson.passCriteria.minAccuracy;
  const retry = useCallback(() => { setResult(null); reset(); }, [reset]);
  const keep = (e: MouseEvent) => e.preventDefault();

  const blurb = lesson
    ? `${lesson.tip} Hedef ${lesson.passCriteria.minWpm} WPM, %${lesson.passCriteria.minAccuracy}.`
    : mode.kind === 'weak'
      ? `Odak: ${mode.keys.map(glyphName).join(', ') || 'genel'}.`
      : 'Büyük harf ve noktalama var. Süre ilk tuşla başlar.';

  const heading = lesson
    ? (result?.passed ? 'Ders tamamlandı' : 'Biraz daha pratik')
    : mode.kind === 'weak' ? 'Çalışma bitti' : 'Süre doldu';

  return (
    <div className="space-y-4" onPointerDown={(e) => {
      if (state.status === 'finished') return;
      const t = e.target as HTMLElement;
      if (t.closest('button, a, label, input')) return;
      e.preventDefault();
      focusInput();
    }}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-bold">{label}</h2>
            {streak >= 5 && (
              <span key={streak} className="pop rounded-full bg-indigo-100 px-2 py-0.5 text-xs font-semibold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-200">
                {streak} seri
              </span>
            )}
          </div>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{blurb}</p>
          <p className="mt-1 text-xs text-slate-500">F2 duraklat · Tab veya Esc baştan · Yanlışta imleç durur</p>
        </div>
        <div className="flex flex-wrap justify-end gap-2">
          <button type="button" className="btn" onMouseDown={keep} onClick={onExit}>Geri</button>
          <button type="button" className="btn" onMouseDown={keep} onClick={onToggleAssist}>{assist ? 'Klavyeyi gizle' : 'Klavyeyi göster'}</button>
          <button type="button" className="btn" onMouseDown={keep} onClick={togglePause} disabled={state.status !== 'running'}>
            {paused ? 'Devam' : 'Duraklat'}
          </button>
          <button type="button" className="btn" onMouseDown={keep} onClick={reset}>Baştan</button>
        </div>
      </div>

      <div aria-live="polite" className="space-y-2">
        {capsLock && (
          <p className="rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-950 dark:border-amber-700 dark:bg-amber-950/40 dark:text-amber-100">
            Caps Lock açık. Küçük harfler için kapat.
          </p>
        )}
        {layoutWarn && (
          <p className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-sky-300 bg-sky-50 px-3 py-2 text-sm text-sky-950 dark:border-sky-800 dark:bg-sky-950/40 dark:text-sky-100">
            <span>Doğru tuşa basıyorsun ama harf farklı. Mac düzenin Türkçe Q olmalı.</span>
            <button type="button" className="btn" onMouseDown={keep} onClick={dismissLayout}>Gizle</button>
          </p>
        )}
        {hint && (
          <p className="rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-2 text-sm text-indigo-950 dark:border-indigo-800 dark:bg-indigo-950/40 dark:text-indigo-100">
            {hint}
          </p>
        )}
      </div>

      <StatsBar
        m={metrics}
        started={state.status !== 'idle'}
        speedReady={elapsed >= 1000}
        timeMs={limit ? limit - elapsed : elapsed}
        timeLabel={limit ? 'Kalan' : 'Süre'}
        wpmHot={hot}
      />

      {!focused && state.status !== 'finished' && !paused && (
        <p className="text-center text-xs text-slate-500">Yazmak için metne tıkla</p>
      )}
      <div className="relative">
        <TextDisplay
          text={state.text}
          cursor={state.cursor}
          wrong={wrong}
          wrongTick={last && !last.correct ? state.events.length : 0}
          progress={progressPct}
          hot={hot}
        />
        <input {...inputProps} />
        {paused && (
          <button type="button" className="absolute inset-0 z-30 grid place-items-center rounded-2xl bg-white/80 text-lg font-semibold backdrop-blur-sm dark:bg-slate-950/80" onClick={togglePause}>
            <span>Duraklatıldı<span className="mt-1 block text-sm font-normal text-slate-500">Devam etmek için tıkla</span></span>
          </button>
        )}
      </div>

      {assist && (
        <div className={paused ? 'pointer-events-none opacity-40' : undefined}>
          <VisualKeyboard target={state.text[state.cursor]} feedback={state.lastFeedback} onType={typeChar} />
        </div>
      )}

      {result && (
        <ResultModal
          m={result.m}
          events={result.events}
          passed={result.passed}
          lesson={lesson}
          hasNext={!!next}
          isRecord={result.isRecord}
          previousBest={result.previousBest}
          heading={heading}
          onRetry={retry}
          onExit={onExit}
          onNext={() => next && onStart({ kind: 'lesson', lessonId: next.id })}
        />
      )}
    </div>
  );
}
