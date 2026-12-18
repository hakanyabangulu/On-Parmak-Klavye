import { useEffect, useState } from 'react';
import { Header, type Tab } from './components/Header';
import { LessonList } from './components/LessonList';
import { modeLabel } from './data/lessons';
import { useSettings } from './hooks/useSettings';
import { useTheme } from './hooks/useTheme';
import { PracticePage } from './pages/PracticePage';
import { StatsPage } from './pages/StatsPage';
import { bestWpmFor, emptyProgress, loadProgress, recordSession, saveProgress } from './store/progress';
import type { SessionMode } from './types';

export default function App() {
  const { dark, toggle } = useTheme();
  const settings = useSettings();
  const [tab, setTab] = useState<Tab>('lessons');
  const [mode, setMode] = useState<SessionMode | null>(null);
  const [progress, setProgress] = useState(loadProgress);
  useEffect(() => saveProgress(progress), [progress]);

  return (
    <div className="min-h-screen">
      <div className="mx-auto max-w-4xl px-4 py-8">
        <Header
          tab={tab}
          onTab={(t) => { setTab(t); setMode(null); }}
          dark={dark}
          onToggle={toggle}
          sound={settings.sound}
          onSound={settings.toggleSound}
        />
        {mode ? (
          <PracticePage
            key={JSON.stringify(mode)}
            mode={mode}
            progress={progress}
            sound={settings.sound}
            assist={settings.assist}
            onToggleAssist={settings.toggleAssist}
            onStart={setMode}
            onExit={() => setMode(null)}
            onRecord={(label, lessonId, m, events, passed) =>
              setProgress((p) => recordSession(p, label, lessonId, m, events, passed))}
          />
        ) : tab === 'lessons' ? (
          <LessonList
            progress={progress}
            introSeen={settings.introSeen}
            onDismissIntro={settings.dismissIntro}
            onShowIntro={settings.showIntro}
            onStart={(id) => setMode({ kind: 'lesson', lessonId: id })}
            onToggleUnlock={(v) => setProgress((p) => ({ ...p, unlockAll: v }))}
          />
        ) : tab === 'timed' ? (
          <div className="space-y-3">
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Büyük harf ve noktalama olan cümleler. Süre ilk tuşla başlar; metin bitmeden süre dolmaz.
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              {([60, 180] as const).map((d) => {
                const best = bestWpmFor(progress, { kind: 'timed', durationSec: d });
                return (
                  <button key={d} type="button"
                    className="card p-6 text-left transition hover:border-indigo-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                    onClick={() => setMode({ kind: 'timed', durationSec: d })}>
                    <div className="text-2xl font-bold">{modeLabel({ kind: 'timed', durationSec: d })}</div>
                    <p className="mt-1 text-sm text-slate-500">{d === 60 ? 'Kısa bir ölçüm.' : 'Tempo için daha dengeli bir sonuç.'}</p>
                    <p className="mt-3 text-sm">Rekor: {best || '–'} WPM</p>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <StatsPage
            progress={progress}
            onReset={() => setProgress(emptyProgress())}
            onPracticeWeak={(keys) => setMode({ kind: 'weak', keys })}
          />
        )}
      </div>
    </div>
  );
}
