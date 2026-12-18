import { useState } from 'react';
import { KeyAnalysis } from '../components/KeyAnalysis';
import { LESSONS } from '../data/lessons';
import type { Progress } from '../store/progress';

function Sparkline({ values }: { values: number[] }) {
  if (values.length < 2) {
    return <p className="text-sm text-slate-500">İkinci oturumdan sonra hız çizgin burada belirir.</p>;
  }
  const w = 320;
  const h = 72;
  const pad = 6;
  const max = Math.max(...values);
  const min = Math.min(...values);
  const span = max - min || 1;
  const pts = values.map((v, i) => {
    const x = pad + (i / (values.length - 1)) * (w - pad * 2);
    const y = h - pad - ((v - min) / span) * (h - pad * 2);
    return `${x},${y}`;
  }).join(' ');
  return (
    <div>
      <svg viewBox={`0 0 ${w} ${h}`} className="h-20 w-full text-indigo-600" role="img" aria-label={`Son hız ${values[values.length - 1]} WPM`}>
        <polyline fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" points={pts} />
      </svg>
      <p className="text-xs text-slate-500">Son {values.length} oturum · {min}–{max} WPM</p>
    </div>
  );
}

export function StatsPage({ progress, onReset, onPracticeWeak }: {
  progress: Progress;
  onReset: () => void;
  onPracticeWeak: (keys: string[]) => void;
}) {
  const h = progress.history;
  const [ask, setAsk] = useState(false);
  const avg = h.length ? Math.round(h.reduce((a, x) => a + x.wpm, 0) / h.length) : 0;
  const avgAcc = h.length ? Math.round(h.reduce((a, x) => a + x.accuracy, 0) / h.length) : 0;
  const best = h.length ? Math.max(...h.map((x) => x.wpm)) : 0;
  const done = LESSONS.filter((l) => progress.lessons[l.id]?.completed).length;
  const todayKey = new Date().toDateString();
  const today = h.filter((x) => new Date(x.date).toDateString() === todayKey).length;
  const recent = h.slice(-24).map((x) => x.wpm);
  const cards: [string, string | number][] = [
    ['Oturum', h.length],
    ['Ortalama WPM', avg],
    ['En yüksek', best],
    ['Ortalama isabet', h.length ? `%${avgAcc}` : '–'],
  ];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {cards.map(([k, v]) => (
          <div key={k} className="card py-4 text-center">
            <div className="text-2xl font-bold tabular-nums">{v}</div>
            <div className="text-xs text-slate-500">{k}</div>
          </div>
        ))}
      </div>
      <p className="text-sm text-slate-500">Bugün {today} oturum · {done}/{LESSONS.length} ders tamam</p>
      <div className="card p-4">
        <h3 className="mb-2 font-semibold">Hızın</h3>
        <Sparkline values={recent} />
      </div>
      <KeyAnalysis stats={progress.keyStats} onPractice={onPracticeWeak} />
      <div className="card p-4">
        <h3 className="mb-3 font-semibold">Son oturumlar</h3>
        {h.length === 0 ? <p className="text-sm text-slate-500">Henüz oturum yok.</p> : (
          <ul className="divide-y divide-slate-100 text-sm dark:divide-slate-800">
            {[...h].reverse().slice(0, 12).map((x, i) => (
              <li key={`${x.date}-${i}`} className="flex flex-wrap items-baseline justify-between gap-2 py-1.5">
                <span>{x.mode}</span>
                <span className="text-slate-500">
                  {x.wpm} WPM · %{x.accuracy} · {new Date(x.date).toLocaleString('tr-TR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
      {ask ? (
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span>Tüm dersler, rekorlar ve tuş istatistikleri silinsin mi?</span>
          <button type="button" className="btn-primary" onClick={() => { setAsk(false); onReset(); }}>Sil</button>
          <button type="button" className="btn" onClick={() => setAsk(false)}>Vazgeç</button>
        </div>
      ) : (
        <button type="button" className="btn" onClick={() => setAsk(true)}>İlerlemeyi sıfırla</button>
      )}
    </div>
  );
}
