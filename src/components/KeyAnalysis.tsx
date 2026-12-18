import { KEYS } from '../data/keyboard';
import { weakKeys } from '../engine/keyStats';
import { glyphName, trLower } from '../engine/turkish';
import type { KeyStatsMap } from '../types';

const HEAT_CHARS = [...new Set(
  KEYS.flatMap((k) => [k.char, k.shiftChar])
    .filter((c): c is string => !!c && c !== ' ')
    .map((c) => trLower(c)),
)];

export function KeyAnalysis({ stats, onPractice }: {
  stats: KeyStatsMap;
  onPractice?: (keys: string[]) => void;
}) {
  const weak = weakKeys(stats, 8, 5);
  const color = (c: string) => {
    const s = stats[c];
    if (!s || s.attempts < 3) return 'bg-slate-100 text-slate-400 dark:bg-slate-800';
    const r = s.errors / s.attempts;
    return r < 0.05 ? 'bg-emerald-200 dark:bg-emerald-900' : r < 0.15 ? 'bg-amber-200 dark:bg-amber-800' : 'bg-red-300 dark:bg-red-900';
  };
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div className="card p-4">
        <h3 className="mb-3 font-semibold">Tuş ısı haritası</h3>
        <div className="flex flex-wrap gap-1.5">
          {HEAT_CHARS.map((c) => (
            <span key={c} title={stats[c] ? `${stats[c].attempts} deneme, ${stats[c].errors} hata` : 'Henüz veri yok'}
              className={`flex h-9 min-w-9 items-center justify-center rounded-lg px-1 font-mono text-sm font-semibold ${color(c)}`}>{glyphName(c)}</span>
          ))}
        </div>
        <p className="mt-3 text-xs text-slate-500">Yeşil iyi, sarı orta, kırmızı sık hata, gri veri yok. I noktasız, İ noktalıdır.</p>
      </div>
      <div className="card p-4">
        <h3 className="mb-3 font-semibold">En zayıf tuşlar</h3>
        {weak.length === 0 ? <p className="text-sm text-slate-500">Henüz yeterli veri yok. Birkaç ders veya testten sonra burada belirecek.</p> : (
          <>
            <table className="w-full text-sm">
              <thead className="text-left text-xs text-slate-500"><tr><th>Tuş</th><th>Hata</th><th>Ort. süre</th><th>Deneme</th></tr></thead>
              <tbody>
                {weak.map((w) => (
                  <tr key={w.key} className="border-t border-slate-100 dark:border-slate-800">
                    <td className="py-1.5 font-mono font-bold">{glyphName(w.key)}</td>
                    <td>%{Math.round(w.errorRate * 100)}</td>
                    <td>{w.avgLatency ? `${Math.round(w.avgLatency)} ms` : '–'}</td>
                    <td>{w.attempts}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {onPractice && (
              <button type="button" className="btn-primary mt-4" onClick={() => onPractice(weak.map((w) => w.key))}>
                Zayıf tuşları çalış
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
}
