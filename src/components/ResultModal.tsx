import { useEffect, useRef } from 'react';
import { type Lesson } from '../data/lessons';
import { mergeKeyStats, weakKeys } from '../engine/keyStats';
import { glyphName } from '../engine/turkish';
import type { KeystrokeEvent, SessionMetrics } from '../types';
import { fmtTime } from './StatsBar';

export function ResultModal({ m, events, passed, lesson, hasNext, isRecord, previousBest, heading, onRetry, onNext, onExit }: {
  m: SessionMetrics;
  events: KeystrokeEvent[];
  passed: boolean;
  lesson?: Lesson;
  hasNext: boolean;
  isRecord: boolean;
  previousBest: number;
  heading: string;
  onRetry: () => void;
  onNext: () => void;
  onExit: () => void;
}) {
  const weak = weakKeys(mergeKeyStats({}, events), 5, 1).filter((w) => w.errorRate > 0);
  const primary = useRef<HTMLButtonElement>(null);
  const goNext = lesson && passed && hasNext;

  useEffect(() => {
    primary.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onRetry();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onRetry]);

  const speedOk = !!lesson && Math.round(m.wpm) >= lesson.passCriteria.minWpm;
  const accOk = !!lesson && Math.round(m.accuracy) >= lesson.passCriteria.minAccuracy;
  const row = (ok: boolean) => ok ? 'text-emerald-700 dark:text-emerald-400' : 'text-amber-800 dark:text-amber-300';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div role="dialog" aria-modal="true" aria-labelledby="result-title" className="card rise w-full max-w-md p-6">
        <h2 id="result-title" className="text-xl font-bold">{heading}</h2>
        {isRecord && <p className="mt-1 text-sm font-medium text-indigo-600 dark:text-indigo-300">Yeni rekor.</p>}
        {!isRecord && previousBest > 0 && (
          <p className="mt-1 text-sm text-slate-500">Rekorun {previousBest} WPM.</p>
        )}
        <div className="my-4 grid grid-cols-3 gap-2 text-center">
          {([['WPM', Math.round(m.wpm)], ['İsabet', `%${Math.round(m.accuracy)}`], ['Akıcılık', m.consistency ?? '–']] as const).map(([k, v]) => (
            <div key={k} className="rounded-xl bg-slate-100 py-3 dark:bg-slate-800">
              <div className="text-2xl font-bold tabular-nums">{v}</div>
              <div className="text-xs text-slate-500">{k}</div>
            </div>
          ))}
        </div>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          {m.errors} hata · brüt {Math.round(m.grossWpm)} WPM · {fmtTime(m.durationMs)}
          {m.consistency !== null && ' · akıcılık tempo düzenini ölçer'}
        </p>
        {lesson && (
          <ul className="mt-3 space-y-1 text-sm">
            <li className={row(speedOk)}>Hız {Math.round(m.wpm)} WPM, hedef {lesson.passCriteria.minWpm}. {speedOk ? 'Tamam.' : 'Hedefin altında.'}</li>
            <li className={row(accOk)}>İsabet %{Math.round(m.accuracy)}, hedef %{lesson.passCriteria.minAccuracy}. {accOk ? 'Tamam.' : 'Hedefin altında.'}</li>
          </ul>
        )}
        {weak.length > 0 && (
          <p className="mt-3 text-sm">
            Zorlanan tuşlar:{' '}
            {weak.map((w) => (
              <b key={w.key} className="mx-0.5 rounded bg-red-100 px-1.5 py-0.5 font-mono dark:bg-red-900/50">{glyphName(w.key)}</b>
            ))}
          </p>
        )}
        <p className="mt-4 text-xs text-slate-500">Esc ile tekrar.</p>
        <div className="mt-3 flex flex-wrap justify-end gap-2">
          <button type="button" className="btn" onClick={onExit}>Çık</button>
          <button type="button" ref={goNext ? undefined : primary} className={goNext ? 'btn' : 'btn-primary'} onClick={onRetry}>Tekrar</button>
          {goNext && <button type="button" ref={primary} className="btn-primary" onClick={onNext}>Sonraki ders</button>}
        </div>
      </div>
    </div>
  );
}
