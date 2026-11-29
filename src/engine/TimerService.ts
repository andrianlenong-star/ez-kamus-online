export interface TimerSnapshot {
  totalSeconds: number;
  remainingSeconds: number;
  isExpired: boolean;
  isLowTime: boolean;
  formatted: string;
}

export function formatSecondsDisplay(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  if (mins > 0) {
    return `${mins}:${String(secs).padStart(2, '0')}`;
  }
  return `${secs} detik`;
}

export function createTimerSnapshot(totalSeconds: number, remainingSeconds: number): TimerSnapshot {
  const safeRemaining = Math.max(0, Math.floor(remainingSeconds));
  return {
    totalSeconds: Math.max(0, Math.floor(totalSeconds)),
    remainingSeconds: safeRemaining,
    isExpired: totalSeconds > 0 && safeRemaining <= 0,
    isLowTime: totalSeconds > 0 && safeRemaining > 0 && safeRemaining <= 15,
    formatted: formatSecondsDisplay(safeRemaining),
  };
}

export function isServerSessionExpired(expiresAtIso: string | null | undefined, nowMs = Date.now(), graceMs = 2500): boolean {
  if (!expiresAtIso) return false;
  const expiresMs = Date.parse(expiresAtIso);
  if (Number.isNaN(expiresMs)) return false;
  return nowMs > expiresMs + graceMs;
}
