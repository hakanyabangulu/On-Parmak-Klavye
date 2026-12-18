import { FINGER_LABEL, type Finger } from '../data/keyboard';

const COLORS: Record<Finger, string> = {
  L_PINKY: 'bg-rose-300 dark:bg-rose-800',
  L_RING: 'bg-orange-300 dark:bg-orange-800',
  L_MIDDLE: 'bg-yellow-300 dark:bg-yellow-700',
  L_INDEX: 'bg-lime-300 dark:bg-lime-800',
  R_INDEX: 'bg-sky-300 dark:bg-sky-800',
  R_MIDDLE: 'bg-indigo-300 dark:bg-indigo-800',
  R_RING: 'bg-violet-300 dark:bg-violet-800',
  R_PINKY: 'bg-fuchsia-300 dark:bg-fuchsia-800',
  THUMB: 'bg-slate-300 dark:bg-slate-600',
};

const HEIGHT: Record<Finger, string> = {
  L_PINKY: 'h-8', L_RING: 'h-11', L_MIDDLE: 'h-14', L_INDEX: 'h-12',
  R_INDEX: 'h-12', R_MIDDLE: 'h-14', R_RING: 'h-11', R_PINKY: 'h-8',
  THUMB: 'h-5',
};

const SHORT: Record<Finger, string> = {
  L_PINKY: 'serçe', L_RING: 'yüzük', L_MIDDLE: 'orta', L_INDEX: 'işaret',
  R_INDEX: 'işaret', R_MIDDLE: 'orta', R_RING: 'yüzük', R_PINKY: 'serçe',
  THUMB: 'başparmak',
};

const LEFT: Finger[] = ['L_PINKY', 'L_RING', 'L_MIDDLE', 'L_INDEX'];
const RIGHT: Finger[] = ['R_INDEX', 'R_MIDDLE', 'R_RING', 'R_PINKY'];

function FingerCol({ finger, hot, mark }: { finger: Finger; hot: boolean; mark: string }) {
  return (
    <div key={hot ? `${finger}-${mark}` : finger} className="flex w-8 flex-col items-center sm:w-9">
      <div className={`w-7 rounded-t-2xl rounded-b-lg shadow-inner ${HEIGHT[finger]} ${COLORS[finger]} finger-col ${hot ? 'up shadow-md ring-2 ring-indigo-500 ring-offset-2 ring-offset-white dark:ring-offset-slate-900' : 'opacity-55'}`} />
      <span className={`mt-1 text-[9px] leading-none sm:text-[10px] ${hot ? 'font-semibold text-slate-800 dark:text-slate-100' : 'text-slate-400'}`}>{SHORT[finger]}</span>
    </div>
  );
}

function Hand({ side, hot, mark }: { side: 'left' | 'right'; hot: Set<Finger>; mark: string }) {
  const fingers = side === 'left' ? LEFT : RIGHT;
  const thumbHot = hot.has('THUMB');
  const activeFinger = fingers.find((f) => hot.has(f));
  const awake = !!activeFinger || thumbHot;
  const caption = thumbHot && !activeFinger
    ? 'Başparmak'
    : activeFinger
      ? FINGER_LABEL[activeFinger].replace(side === 'left' ? 'Sol ' : 'Sağ ', '')
      : 'Dinleniyor';

  return (
    <div className={`rounded-2xl border px-3 pb-3 pt-2 transition-colors duration-200 ${awake ? 'border-indigo-300 bg-indigo-50/80 dark:border-indigo-600 dark:bg-indigo-950/50' : 'border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-800/40'}`}>
      <div className="mb-1 flex items-baseline justify-between gap-2">
        <span className="text-xs font-bold tracking-wide text-slate-600 dark:text-slate-300">{side === 'left' ? 'Sol el' : 'Sağ el'}</span>
        <span className={`truncate text-xs ${awake ? 'font-semibold text-indigo-700 dark:text-indigo-200' : 'text-slate-400'}`}>{caption}</span>
      </div>
      <div className="flex items-end justify-center gap-1.5 pt-4">
        {fingers.map((f) => <FingerCol key={f} finger={f} hot={hot.has(f)} mark={mark} />)}
      </div>
      <div className={`mt-3 flex ${side === 'left' ? 'justify-end pr-1' : 'justify-start pl-1'}`}>
        <div key={thumbHot ? `thumb-${side}-${mark}` : `thumb-${side}`} className="flex flex-col items-center">
          <div className={`thumb h-4 w-11 rounded-full finger-col sm:w-12 ${COLORS.THUMB} ${thumbHot ? 'up ring-2 ring-indigo-500 ring-offset-2 ring-offset-white dark:ring-offset-slate-900' : 'opacity-55'}`} />
          <span className={`mt-1 text-[9px] leading-none sm:text-[10px] ${thumbHot ? 'font-semibold text-slate-800 dark:text-slate-100' : 'text-slate-400'}`}>başparmak</span>
        </div>
      </div>
    </div>
  );
}

export function HandsGuide({ fingers, mark }: { fingers: Finger[]; mark: string }) {
  const hot = new Set(fingers);
  return (
    <div className="grid grid-cols-2 gap-2" aria-hidden>
      <Hand side="left" hot={hot} mark={mark} />
      <Hand side="right" hot={hot} mark={mark} />
    </div>
  );
}
