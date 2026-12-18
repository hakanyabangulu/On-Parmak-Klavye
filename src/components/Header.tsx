export type Tab = 'lessons' | 'timed' | 'stats';
const TABS: [Tab, string][] = [['lessons', 'Dersler'], ['timed', 'Zamanlı Test'], ['stats', 'İstatistik']];

export function Header({ tab, onTab, dark, onToggle, sound, onSound }: {
  tab: Tab; onTab: (t: Tab) => void; dark: boolean; onToggle: () => void;
  sound: boolean; onSound: () => void;
}) {
  return (
    <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 className="text-xl font-bold tracking-tight">On Parmak</h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">Türkçe Q klavye</p>
      </div>
      <nav className="flex gap-1 rounded-xl bg-slate-200/70 p-1 dark:bg-slate-800" aria-label="Bölümler">
        {TABS.map(([id, label]) => (
          <button key={id} type="button" onClick={() => onTab(id)}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${tab === id ? 'bg-white shadow dark:bg-slate-700' : 'text-slate-600 dark:text-slate-300'}`}>
            {label}
          </button>
        ))}
      </nav>
      <div className="flex gap-2">
        <button type="button" className="btn" onClick={onSound} aria-pressed={sound}>
          {sound ? 'Ses açık' : 'Sessiz'}
        </button>
        <button type="button" className="btn" onClick={onToggle} aria-label="Temayı değiştir" aria-pressed={dark}>
          {dark ? 'Açık tema' : 'Koyu tema'}
        </button>
      </div>
    </header>
  );
}
