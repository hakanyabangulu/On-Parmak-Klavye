import type { SessionMetrics, SessionMode } from '../types';

export interface Lesson {
  id: string;
  title: string;
  tip: string;
  level: number;
  focusKeys: string[];
  reviewKeys: string[];
  generator: 'drill' | 'words' | 'sentences';
  targetLength: number;
  passCriteria: { minAccuracy: number; minWpm: number };
}

// Yeni ders eklemek için bu diziye bir satır eklemen yeterli.
const RAW: {
  id: string; title: string; tip: string; focus: string;
  gen: Lesson['generator']; len: number; acc: number; wpm: number;
}[] = [
  { id: 'home-1', title: 'Ev Sırası: A S D F', tip: 'Sol el ev sırası. İşaret parmağın F çıkıntısında durur.', focus: 'asdf', gen: 'drill', len: 120, acc: 92, wpm: 8 },
  { id: 'home-2', title: 'Ev Sırası: J K L Ş', tip: 'Sağ el ev sırası. İşaret parmağın J çıkıntısında durur.', focus: 'jklş', gen: 'drill', len: 120, acc: 92, wpm: 8 },
  { id: 'home-3', title: 'Ev Sırası: G H İ', tip: 'G sol işaret, H sağ işaret. Noktalı i sağ serçededir.', focus: 'ghi', gen: 'words', len: 140, acc: 92, wpm: 10 },
  { id: 'top', title: 'Üst Sıra', tip: 'Parmaklar bir sıra yukarı çıkar. Noktasız ı bu sıradadır.', focus: 'qwertyuıopğü', gen: 'words', len: 180, acc: 92, wpm: 10 },
  { id: 'bottom', title: 'Alt Sıra', tip: 'Parmaklar bir sıra aşağı iner. Ö ve Ç bu sıradadır.', focus: 'zxcvbnmöç', gen: 'words', len: 180, acc: 92, wpm: 10 },
  { id: 'numbers', title: 'Rakamlar', tip: 'Rakamlar için parmaklar en üst sıraya uzanır.', focus: '1234567890', gen: 'drill', len: 140, acc: 92, wpm: 8 },
  { id: 'punct', title: 'Büyük Harf ve Noktalama', tip: 'Cümle yaz. Shift için karşı elin serçe parmağını kullan.', focus: '.,!?:;', gen: 'sentences', len: 220, acc: 92, wpm: 12 },
  { id: 'special', title: 'Özel Karakterler', tip: 'Semboller rakamların Shift halidir. Şapka birleşik tuş olabilir; ardından boşluk bas.', focus: "'^+%&/()=*-_", gen: 'drill', len: 140, acc: 90, wpm: 6 },
];

export const LESSONS: Lesson[] = RAW.map((r, i) => ({
  id: r.id,
  title: r.title,
  tip: r.tip,
  level: i + 1,
  focusKeys: [...r.focus],
  reviewKeys: [...new Set(RAW.slice(0, i).flatMap((p) => [...p.focus]))],
  generator: r.gen,
  targetLength: r.len,
  passCriteria: { minAccuracy: r.acc, minWpm: r.wpm },
}));

export function lessonPassed(lesson: Lesson, m: Pick<SessionMetrics, 'wpm' | 'accuracy'>) {
  return Math.round(m.accuracy) >= lesson.passCriteria.minAccuracy
    && Math.round(m.wpm) >= lesson.passCriteria.minWpm;
}

export function nextOpenLesson(progress: {
  unlockAll: boolean;
  lessons: Record<string, { completed?: boolean } | undefined>;
}): Lesson | null {
  for (let i = 0; i < LESSONS.length; i++) {
    const open = progress.unlockAll || i === 0 || !!progress.lessons[LESSONS[i - 1].id]?.completed;
    if (open && !progress.lessons[LESSONS[i].id]?.completed) return LESSONS[i];
  }
  return null;
}

export function modeLabel(mode: SessionMode): string {
  if (mode.kind === 'timed') return `Zamanlı ${mode.durationSec / 60} dk`;
  if (mode.kind === 'weak') return 'Zayıf tuşlar';
  return LESSONS.find((l) => l.id === mode.lessonId)?.title ?? 'Ders';
}
