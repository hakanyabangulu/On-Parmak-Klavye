import { LESSONS, type Lesson } from '../data/lessons';
import { SENTENCES, WORDS } from '../data/corpus.tr';
import { findKeyForChar } from '../data/keyboard';
import type { SessionMode } from '../types';
import { trLower } from './turkish';

function pick<T>(a: T[]): T {
  if (!a.length) throw new Error('boş seçim');
  return a[Math.floor(Math.random() * a.length)];
}

function shuffled<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const isLetter = (c: string) => /\p{L}/u.test(c);
const isDigit = (c: string) => c >= '0' && c <= '9';
const fingerOf = (ch: string) => findKeyForChar(ch)?.key.finger ?? '';

export function allowedOf(lesson: Lesson): string[] {
  return [...new Set([...lesson.focusKeys, ...lesson.reviewKeys])];
}

function token(pool: string[], focus: string[], focusRate: number): string {
  const n = 2 + Math.floor(Math.random() * 3);
  let out = '';
  let last = '';
  for (let i = 0; i < n; i++) {
    let source = pool.filter((c) => fingerOf(c) !== last);
    if (!source.length) source = pool;
    if (focus.length && Math.random() < focusRate) {
      const focused = source.filter((c) => focus.includes(c));
      if (focused.length) source = focused;
    }
    const ch = pick(source);
    out += ch;
    last = fingerOf(ch);
  }
  return out;
}

function fill(minChars: number, next: () => string): string {
  let out = '';
  let last = '';
  let guard = 0;
  while (out.length < minChars && guard < 500) {
    let piece = next();
    let tries = 0;
    while (piece && piece === last && tries < 5) {
      piece = next();
      tries++;
    }
    if (!piece) break;
    out += (out ? ' ' : '') + piece;
    last = piece;
    guard++;
  }
  return out;
}

export function wordPool(lesson: Lesson): string[] {
  const allowed = new Set(allowedOf(lesson));
  const ok = WORDS.filter((w) => [...w].every((c) => allowed.has(c)));
  const focused = ok.filter((w) => [...w].some((c) => lesson.focusKeys.includes(c)));
  return focused.length >= 8 ? focused : ok;
}

function drill(lesson: Lesson): string {
  const allowed = allowedOf(lesson);
  const symbols = lesson.focusKeys.filter((c) => !isLetter(c) && !isDigit(c));
  const digits = lesson.focusKeys.filter(isDigit);
  const letters = allowed.filter(isLetter);
  const home = [...'asdfghjklşi'].filter((c) => letters.includes(c));

  if (digits.length === lesson.focusKeys.length && digits.length > 0) {
    return fill(lesson.targetLength, () => {
      const n = 2 + Math.floor(Math.random() * 3);
      let s = '';
      for (let i = 0; i < n; i++) s += pick(digits);
      return s;
    });
  }

  if (symbols.length === lesson.focusKeys.length && symbols.length > 0) {
    const carriers = home.length >= 4 ? home : (letters.length ? letters : [...'asdf']);
    return fill(lesson.targetLength, () => {
      const sym = pick(symbols);
      const left = token(carriers, carriers, 1);
      return Math.random() < 0.5 ? left + sym : left + sym + token(carriers, carriers, 1);
    });
  }

  return fill(lesson.targetLength, () => token(allowed, lesson.focusKeys, 0.75));
}

export function sentenceBlock(minChars: number): string {
  let out = '';
  let last = '';
  let guard = 0;
  while (out.length < minChars && guard < 20) {
    for (const s of shuffled(SENTENCES)) {
      if (s === last) continue;
      out += (out ? ' ' : '') + s;
      last = s;
      if (out.length >= minChars) break;
    }
    guard++;
  }
  return out;
}

export function ensureTimedText(text: string, cursor: number, minAhead = 240): string {
  if (text.length > 8000 || text.length - cursor >= minAhead) return text;
  return `${text} ${sentenceBlock(360)}`;
}

export function generateWeakText(keys: string[]): string {
  const focus = [...new Set(keys.map((k) => trLower(k)).filter((k) => k && k !== ' '))];
  if (!focus.length) return sentenceBlock(180);
  const letters = focus.filter(isLetter);
  const symbols = focus.filter((c) => !isLetter(c) && !isDigit(c));
  const digits = focus.filter(isDigit);
  if (letters.length && symbols.length === 0 && digits.length === 0) {
    const pool = WORDS.filter((w) => [...w].some((c) => letters.includes(c)));
    if (pool.length >= 5) return fill(200, () => pick(pool));
  }
  const carriers = [...new Set([...letters.filter(isLetter), ...'asdfjklşi'])];
  return fill(180, () => {
    if (symbols.length && Math.random() < 0.5) return token(carriers, carriers, 1) + pick(symbols);
    if (digits.length && Math.random() < 0.5) return Array.from({ length: 2 + (Math.random() < 0.5 ? 1 : 0) }, () => pick(digits)).join('');
    const pool = [...new Set([...carriers, ...letters])];
    return token(pool, letters.length ? letters : pool, 0.8);
  });
}

export function generateText(mode: SessionMode): string {
  if (mode.kind === 'timed') return sentenceBlock(mode.durationSec * 8);
  if (mode.kind === 'weak') return generateWeakText(mode.keys);
  const lesson = LESSONS.find((l) => l.id === mode.lessonId);
  if (!lesson) return sentenceBlock(160);
  if (lesson.generator === 'sentences') return sentenceBlock(lesson.targetLength);
  if (lesson.generator === 'words') {
    const pool = wordPool(lesson);
    if (pool.length >= 8) {
      const missing = lesson.focusKeys.filter((k) => !pool.some((w) => [...w].includes(k)));
      const allowed = allowedOf(lesson);
      return fill(lesson.targetLength, () => {
        if (missing.length && Math.random() < 0.18) return token(allowed, missing, 0.85);
        return pick(pool);
      });
    }
  }
  return drill(lesson);
}
