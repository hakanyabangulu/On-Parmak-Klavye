import type { SessionMetrics } from '../types';

export const fmtTime = (ms: number) => {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

export function StatsBar({ m, timeMs, timeLabel, wpmHot, started, speedReady }: {
  m: SessionMetrics; timeMs: number; timeLabel: string; wpmHot?: boolean; started: boolean; speedReady: boolean;
}) {
  const items: [string, string][] = [
    ['WPM', speedReady ? String(Math.round(m.wpm)) : '–'],
    ['CPM', speedReady ? String(Math.round(m.cpm)) : '–'],
    ['İsabet', started ? `%${Math.round(m.accuracy)}` : '–'],
    ['Hata', started ? String(m.errors) : '–'],
    [timeLabel, fmtTime(timeMs)],
  ];
  return (
    <div className="grid grid-cols-5 gap-2 sm:gap-3">
      {items.map(([k, v]) => (
        <div key={k} className="card px-1 py-3 text-center">
          <div className={`text-lg font-bold tabular-nums sm:text-2xl ${k === 'WPM' && wpmHot ? 'text-emerald-600 dark:text-emerald-400' : ''}`}>{v}</div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 sm:text-xs">{k}</div>
        </div>
      ))}
    </div>
  );
}
