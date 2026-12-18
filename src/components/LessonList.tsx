import { LESSONS, nextOpenLesson } from '../data/lessons';
import { trUpper } from '../engine/turkish';
import type { Progress } from '../store/progress';

export function LessonList({ progress, introSeen, onShowIntro, onDismissIntro, onStart, onToggleUnlock }: {
  progress: Progress;
  introSeen: boolean;
  onShowIntro: () => void;
  onDismissIntro: () => void;
  onStart: (id: string) => void;
  onToggleUnlock: (v: boolean) => void;
}) {
  const done = LESSONS.filter((l) => progress.lessons[l.id]?.completed).length;
  const next = nextOpenLesson(progress);
  const unlocked = (i: number) => progress.unlockAll || i === 0 || !!progress.lessons[LESSONS[i - 1].id]?.completed;

  return (
    <div>
      {!introSeen && (
        <section className="card mb-5 p-5">
          <h2 className="text-lg font-bold">Üç kural</h2>
          <ol className="mt-3 space-y-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            <li><b className="text-slate-900 dark:text-slate-100">1.</b> Sol işaret parmağın F çıkıntısında, sağ işaret parmağın J çıkıntısında durur.</li>
            <li><b className="text-slate-900 dark:text-slate-100">2.</b> Klavye düzenin Türkçe Q olsun. Caps Lock kapalı kalsın.</li>
            <li><b className="text-slate-900 dark:text-slate-100">3.</b> Tuşlara değil ekrana bak. Yanlışta imleç durur; silmeye çalışma, doğru tuşu bul.</li>
          </ol>
          <button type="button" className="btn-primary mt-4" onClick={onDismissIntro}>Tamam, başlayalım</button>
        </section>
      )}

      <div className="mb-4">
        <div className="mb-2 flex items-baseline justify-between gap-3 text-sm">
          <span className="font-medium">{done} / {LESSONS.length} ders</span>
          <span className="text-slate-500 dark:text-slate-400">{next ? `Sıradaki: ${next.title}` : 'Müfredat tamam'}</span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
          <div className="h-full rounded-full bg-indigo-600" style={{ width: `${(done / LESSONS.length) * 100}%` }} />
        </div>
      </div>

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 text-sm text-slate-600 dark:text-slate-300">
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={progress.unlockAll} onChange={(e) => onToggleUnlock(e.target.checked)} />
          Tüm dersleri aç
        </label>
        {introSeen && (
          <button type="button" className="btn" onClick={onShowIntro}>Kuralları göster</button>
        )}
      </div>

      {!next && (
        <p className="card mb-4 p-4 text-sm text-slate-600 dark:text-slate-300">
          Sekiz ders de tamam. Zamanlı testte ritmini ölç veya istatistikten zayıf tuşlarına dön.
        </p>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        {LESSONS.map((l, i) => {
          const p = progress.lessons[l.id];
          const open = unlocked(i);
          const speed = p ? Math.min(100, Math.round((p.bestWpm / l.passCriteria.minWpm) * 100)) : 0;
          const current = next?.id === l.id;
          return (
            <button key={l.id} type="button" disabled={!open} onClick={() => onStart(l.id)}
              title={open ? undefined : 'Önce önceki dersi bitir'}
              className={`card p-4 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${open ? 'hover:border-indigo-400' : 'cursor-not-allowed opacity-50'} ${current ? 'ring-2 ring-indigo-500' : ''}`}>
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs text-slate-500">Ders {l.level}</span>
                <span className="text-xs">{!open ? 'Kilitli' : p?.completed ? 'Tamamlandı' : current ? 'Devam et' : 'Başla'}</span>
              </div>
              <div className="mt-1 font-semibold">{l.title}</div>
              <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">{l.tip}</p>
              <div className="mt-2 flex flex-wrap gap-1">
                {l.focusKeys.map((k) => (
                  <span key={k} className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs dark:bg-slate-800">{trUpper(k)}</span>
                ))}
              </div>
              <div className="mt-2 text-xs text-slate-500">
                Hedef {l.passCriteria.minWpm} WPM, %{l.passCriteria.minAccuracy}
                {p ? ` · Rekor ${p.bestWpm} WPM, %${p.bestAccuracy}` : ''}
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                <div className={`h-full rounded-full ${p?.completed ? 'bg-emerald-500' : 'bg-indigo-500'}`} style={{ width: `${p?.completed ? 100 : speed}%` }} />
              </div>
            </button>
          );
        })}
      </div>
      <p className="mt-4 text-xs text-slate-500">İlerlemen bu tarayıcıda saklanır.</p>
    </div>
  );
}
