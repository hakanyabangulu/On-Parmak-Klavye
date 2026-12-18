import { memo, useEffect, useRef } from 'react';

function bounds(text: string, cursor: number) {
  const ch = text[cursor] ?? '';
  if (ch === '' || ch === ' ') {
    return {
      before: text.slice(0, cursor),
      wordBefore: '',
      current: ch,
      wordAfter: '',
      after: text.slice(cursor + (ch ? 1 : 0)),
    };
  }
  let start = cursor;
  while (start > 0 && text[start - 1] !== ' ') start--;
  let end = cursor + 1;
  while (end < text.length && text[end] !== ' ') end++;
  return {
    before: text.slice(0, start),
    wordBefore: text.slice(start, cursor),
    current: ch,
    wordAfter: text.slice(cursor + 1, end),
    after: text.slice(end),
  };
}

function TextDisplayBase({ text, cursor, wrong, wrongTick, progress, hot }: {
  text: string; cursor: number; wrong: boolean; wrongTick: number; progress: number; hot: boolean;
}) {
  const box = useRef<HTMLDivElement>(null);
  const cur = useRef<HTMLSpanElement>(null);
  const view = bounds(text, cursor);
  useEffect(() => {
    const b = box.current;
    const c = cur.current;
    if (b && c) b.scrollTop = Math.max(0, c.offsetTop - b.clientHeight / 2);
  }, [cursor, wrongTick]);

  const caret = wrong
    ? 'shake inline rounded bg-red-500 text-white'
    : 'inline rounded bg-indigo-600 text-white';

  return (
    <div ref={box}
      className="card relative h-48 select-none overflow-hidden whitespace-pre-wrap break-words p-5 pb-6 font-mono text-xl leading-[2.75rem] sm:h-52 sm:text-2xl">
      <span className="text-emerald-600 dark:text-emerald-400">{view.before}</span>
      <span className="rounded bg-indigo-50 dark:bg-indigo-950/70">
        <span className="text-emerald-600 dark:text-emerald-400">{view.wordBefore}</span>
        <span key={wrong ? wrongTick : 'caret'} ref={cur} className={caret}>
          {view.current === ' ' ? '\u00a0' : (view.current || '\u00a0')}
        </span>
        <span className="text-slate-400 dark:text-slate-500">{view.wordAfter}</span>
      </span>
      <span className="text-slate-400 dark:text-slate-500">{view.after}</span>
      <div className="absolute bottom-0 left-0 right-0 h-1.5 bg-slate-200 dark:bg-slate-800" aria-hidden>
        <div className={`h-full transition-[width] duration-150 ease-out ${hot ? 'bg-emerald-500' : 'bg-indigo-500'}`} style={{ width: `${Math.max(0, Math.min(100, progress))}%` }} />
      </div>
    </div>
  );
}

export const TextDisplay = memo(TextDisplayBase);
