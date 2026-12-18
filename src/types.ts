export type SessionMode =
  | { kind: 'lesson'; lessonId: string }
  | { kind: 'timed'; durationSec: 60 | 180 }
  | { kind: 'weak'; keys: string[] };

export interface KeystrokeEvent {
  index: number;
  expected: string;
  typed: string;
  correct: boolean;
  t: number; // oturum başlangıcından ms
  latency: number; // önceki vuruştan bu yana ms (ilk vuruşta 0)
}

export interface SessionState {
  mode: SessionMode;
  text: string;
  cursor: number;
  status: 'idle' | 'running' | 'finished';
  startedAt: number | null;
  endedAt: number | null;
  events: KeystrokeEvent[];
  lastFeedback: { code: string; correct: boolean } | null;
}

export interface SessionMetrics {
  wpm: number;
  grossWpm: number;
  cpm: number;
  accuracy: number;
  errors: number;
  durationMs: number;
  /** 0–100. Az vuruşta null. Tempo ne kadar düzenliyse o kadar yüksek. */
  consistency: number | null;
}

export interface KeyStat {
  attempts: number;
  errors: number;
  totalLatency: number;
  latencyCount: number;
}
export type KeyStatsMap = Record<string, KeyStat>;
