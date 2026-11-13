/** How long an account waits after a run of failed sign-ins within a day: the longer the run, the longer the wait. */
export const LOCK_STEPS: ReadonlyArray<{ failures: number; minutes: number }> = [
  { failures: 20, minutes: 60 },
  { failures: 10, minutes: 15 },
  { failures: 5, minutes: 1 },
];
/** From this many failures since the last success, at any time, only an administrator opens the account again. */
export const LOCKED_UNTIL_UNLOCKED = 50;
export const FAILURE_WINDOW_MS = 24 * 60 * 60 * 1000;
/** One address that fails this many times in this window waits, whatever names it tries (S6). */
export const ADDRESS_LIMIT = { failures: 30, windowMs: 15 * 60 * 1000 } as const;

/** Where a sign-in was attempted and with what, as the table `intento_acceso` records it. */
export type AttemptChannel = 'panel' | 'oauth' | 'cuenta';
export type AttemptFactor = 'contrasena' | 'totp' | 'respaldo' | 'restablecimiento';

export interface Lock {
  /** Until when the account waits; absent, until an administrator unlocks it (`kb usuarios desbloquear`). */
  until?: Date;
}

/**
 * Whether an account waits, from the dates of its failures since its last success. The lock is derived
 * from the attempts, never stored: a success or an unlock starts the count again.
 */
export function accountLock(failures: readonly Date[], now: Date): Lock | undefined {
  if (failures.length >= LOCKED_UNTIL_UNLOCKED) return {};
  const recent = failures.filter((date) => now.getTime() - date.getTime() < FAILURE_WINDOW_MS);
  const step = LOCK_STEPS.find((candidate) => recent.length >= candidate.failures);
  if (!step) return undefined;
  const last = Math.max(...recent.map((date) => date.getTime()));
  const until = new Date(last + step.minutes * 60_000);
  return until > now ? { until } : undefined;
}

/** The address has failed too often in the last minutes. */
export function addressLimited(recentFailures: number): boolean {
  return recentFailures >= ADDRESS_LIMIT.failures;
}

/** The name as it is counted: what was typed, trimmed and lowercased, cut to the column's 64 characters. */
export function attemptedName(typed: string): string {
  return typed.trim().toLowerCase().slice(0, 64);
}
