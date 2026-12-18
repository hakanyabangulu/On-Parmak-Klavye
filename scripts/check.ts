import { SENTENCES, WORDS } from '../src/data/corpus.tr';
import { findKeyForChar, guideFor } from '../src/data/keyboard';
import { LESSONS, lessonPassed } from '../src/data/lessons';
import { confusionHint, isLayoutMismatch } from '../src/engine/coach';
import { computeMetrics } from '../src/engine/metrics';
import { applyKey, createSession, processKey } from '../src/engine/session';
import { allowedOf, ensureTimedText, generateText, sentenceBlock, wordPool } from '../src/engine/textGenerator';
import { glyphName, trLower, trUpper } from '../src/engine/turkish';
import type { KeystrokeEvent } from '../src/types';

function assert(cond: unknown, msg: string): asserts cond {
  if (!cond) throw new Error(msg);
}

assert(trUpper('i') === 'İ', 'i -> İ');
assert(trUpper('ı') === 'I', 'ı -> I');
assert(trLower('İ') === 'i', 'İ -> i');
assert(trLower('I') === 'ı', 'I -> ı');
assert(glyphName('ı') === 'I' && glyphName('i') === 'İ' && glyphName(' ') === 'boşluk', 'glyph');

const bigI = guideFor('İ');
const dotless = guideFor('I');
const upperA = guideFor('A');
assert(bigI?.shift && bigI.key.char === 'i' && bigI.shiftFinger === 'L_PINKY', 'İ parmak');
assert(dotless?.shift && dotless.key.char === 'ı' && dotless.shiftFinger === 'L_PINKY', 'I parmak');
assert(upperA?.shiftFinger === 'R_PINKY' && upperA.key.code === 'KeyA', 'A shift sağda');

assert(isLayoutMismatch('ı', 'i', 'KeyI', false), 'US düzen ı');
assert(!isLayoutMismatch('ı', 'i', 'Quote', false), 'yanlış parmak düzen sayılmaz');
assert(!isLayoutMismatch('a', 'A', 'KeyA', false), 'shift düzen sayılmaz');
assert(isLayoutMismatch('ş', ';', 'Semicolon', false), 'ş yerine ;');
assert(!isLayoutMismatch('ş', ';', 'Semicolon', true), 'caps açıkken düzen uyarısı yok');
assert(confusionHint('ı', 'i')?.includes('Noktasız'), 'ı/i ipucu');
assert(confusionHint('a', 's') === null, 'normal hata ipucu yok');

const wrong = processKey(createSession({ kind: 'lesson', lessonId: 'home-1' }, 'ab'), 'x', 'KeyX', 1000);
assert(wrong.cursor === 0 && wrong.status === 'running' && wrong.events[0]?.correct === false, 'hata ilerletmez');
const ok = processKey(wrong, 'a', 'KeyA', 1200);
assert(ok.cursor === 1 && ok.events[1]?.latency === 200, 'doğru ilerler');

const timed = applyKey(createSession({ kind: 'timed', durationSec: 60 }, 'ab'), 'a', 'KeyA', 5000, ensureTimedText);
assert(timed.status === 'running' && timed.cursor === 1 && timed.text.length > 50, 'zamanlı metin uzar');
const ended = applyKey(createSession({ kind: 'lesson', lessonId: 'home-1' }, 'a'), 'a', 'KeyA', 1000);
assert(ended.status === 'finished' && ended.cursor === 1, 'ders biter');

const steady: KeystrokeEvent[] = Array.from({ length: 8 }, (_, i) => ({
  index: i, expected: 'a', typed: 'a', correct: true, t: (i + 1) * 200, latency: 200,
}));
assert(computeMetrics(steady, 2000).consistency === 100, 'düz tempo');
assert(computeMetrics(steady.slice(0, 2), 1000).consistency === null, 'az vuruş');
const sample = computeMetrics([
  { index: 0, expected: 'a', typed: 'a', correct: true, t: 0, latency: 0 },
  { index: 1, expected: 'b', typed: 'x', correct: false, t: 500, latency: 500 },
  { index: 1, expected: 'b', typed: 'b', correct: true, t: 1000, latency: 500 },
], 1000);
assert(Math.round(sample.wpm) === 24, 'wpm ' + sample.wpm);
assert(Math.round(sample.accuracy) === 67, 'isabet ' + sample.accuracy);

const lesson = LESSONS[0];
assert(!lessonPassed(lesson, { wpm: 7.4, accuracy: 99 }), '7.4 kalır');
assert(lessonPassed(lesson, { wpm: 7.5, accuracy: 99 }), '7.5 geçer');
assert(!lessonPassed(lesson, { wpm: 20, accuracy: 91.4 }), '91.4 kalır');
assert(lessonPassed(lesson, { wpm: 20, accuracy: 91.5 }), '91.5 geçer');

for (const w of WORDS) {
  assert(/^[\p{L}]+$/u.test(w), 'kelime harf değil: ' + w);
  for (const c of w) assert(findKeyForChar(c), 'kelimede yazılamayan harf: ' + c + ' / ' + w);
}
for (const a of SENTENCES) {
  for (const b of SENTENCES) {
    if (a !== b) assert(!b.startsWith(a), `cümle öneki: ${a} / ${b}`);
  }
  for (const ch of a) {
    if (ch === ' ') continue;
    assert(findKeyForChar(ch), 'yazılamayan karakter: ' + ch + ' / ' + a);
  }
}
assert(['.', ',', '!', '?', ':', ';'].every((c) => SENTENCES.some((s) => s.includes(c))), 'noktalama eksik');
assert(SENTENCES.some((s) => s.includes('İ')) && SENTENCES.some((s) => /I/.test(s) && !s.includes('İ')), 'I ve İ');

for (const id of ['home-3', 'top', 'bottom']) {
  const item = LESSONS.find((l) => l.id === id)!;
  const pool = wordPool(item);
  const allowed = new Set(allowedOf(item));
  assert(pool.length >= 8, `${id} havuz ${pool.length}`);
  for (const w of pool) {
    for (const c of w) assert(allowed.has(c), `${id} fazla harf ${w}`);
  }
}

for (const item of LESSONS) {
  const allowed = new Set(allowedOf(item));
  const seen = new Set<string>();
  for (let n = 0; n < 16; n++) {
    const text = generateText({ kind: 'lesson', lessonId: item.id });
    assert(text.length >= item.targetLength, item.id + ' kısa');
    assert(!text.startsWith(' ') && !text.includes('  '), item.id + ' boşluk');
    for (const ch of text) {
      if (ch === ' ') continue;
      if (item.generator !== 'sentences') assert(allowed.has(ch), `${item.id} izin yok: ${ch}`);
      else assert(findKeyForChar(ch), item.id + ' ' + ch);
      seen.add(ch);
    }
  }
  if (item.generator !== 'sentences') {
    for (const k of item.focusKeys) assert(seen.has(k), `${item.id} hiç üretilmedi: ${k}`);
  }
}

const block = sentenceBlock(400);
assert(block.length >= 400 && !block.includes('  '), 'cümle bloğu');
assert(ensureTimedText('a'.repeat(400), 0) === 'a'.repeat(400), 'uzun metin uzamaz');
const grown = ensureTimedText('ab', 1);
assert(grown.length > 2 && grown.startsWith('ab '), 'kısa metin uzar');

const weak = generateText({ kind: 'weak', keys: ['ö', 'ş'] });
assert(weak.length > 40 && (weak.includes('ö') || weak.includes('ş')), 'zayıf metin');

console.log('tamam', WORDS.length, 'kelime,', SENTENCES.length, 'cümle');
for (const id of ['home-3', 'top', 'bottom']) {
  const item = LESSONS.find((l) => l.id === id)!;
  const pool = wordPool(item);
  const missing = item.focusKeys.filter((k) => !pool.some((w) => [...w].includes(k)));
  console.log(id, pool.length, 'eksik', missing.join('') || '-');
}
