/**
 * How long an account waits after a run of failed sign-ins from one address within a day: the longer the run, the
 * longer the wait, never for good (SC-2026-016: 1, 5 and 15 minutes).
 */
export const LOCK_STEPS: ReadonlyArray<{ failures: number; minutes: number }> = [
  { failures: 20, minutes: 15 },
  { failures: 10, minutes: 5 },
  { failures: 5, minutes: 1 },
];
/** From this many failures from one address since the last success, at any time, only an administrator opens the account again there. */
export const LOCKED_UNTIL_UNLOCKED = 50;
/** How many failures of a name are read to derive its locks: enough for several addresses that reach the lock for good. */
export const FAILURES_READ = 1000;
export const FAILURE_WINDOW_MS = 24 * 60 * 60 * 1000;
/** One address that fails this many times in this window waits, whatever names it tries (S6). */
export const ADDRESS_LIMIT = { failures: 30, windowMs: 15 * 60 * 1000 } as const;

/** Where a sign-in was attempted and with what, as the table `intento_acceso` records it. */
export type AttemptChannel = 'panel' | 'oauth' | 'cuenta';
export type AttemptFactor = 'contrasena' | 'totp' | 'respaldo' | 'restablecimiento';

/** A failed attempt of a name: when, and from which address. */
export interface Failure {
  at: Date;
  address: string;
}

export interface Lock {
  /** Until when the account waits; absent, until an administrator unlocks it (`kb usuarios desbloquear`). */
  until?: Date;
  /** The address it waits for (SC-2026-016): from any other, the account goes on. */
  address: string;
}

/** An address as `intento_acceso` keeps it: up to its column's 45 characters. */
export function attemptAddress(address: string): string {
  return address.slice(0, 45);
}

/**
 * Whether the account waits for whoever tries from `address`, from its failures since its last success. Only the
 * failures from that address count (SC-2026-016): failing from one machine, even on purpose, never locks the owner out
 * of another. The lock is derived from the attempts, never stored: a success or an unlock starts the count again.
 */
export function accountLock(failures: readonly Failure[], now: Date, address: string): Lock | undefined {
  const here = attemptAddress(address);
  const dates = failures.filter((failure) => failure.address === here).map((failure) => failure.at);
  if (dates.length >= LOCKED_UNTIL_UNLOCKED) return { address: here };
  const recent = dates.filter((date) => now.getTime() - date.getTime() < FAILURE_WINDOW_MS);
  const step = LOCK_STEPS.find((candidate) => recent.length >= candidate.failures);
  if (!step) return undefined;
  const last = Math.max(...recent.map((date) => date.getTime()));
  const until = new Date(last + step.minutes * 60_000);
  return until > now ? { until, address: here } : undefined;
}

/** The strongest lock of the account among the addresses it failed from: one for good first, then the one that lasts longest. */
export function strongestLock(failures: readonly Failure[], now: Date): Lock | undefined {
  const locks = [...new Set(failures.map((failure) => failure.address))]
    .map((address) => accountLock(failures, now, address))
    .filter((lock): lock is Lock => lock !== undefined);
  return locks.sort((a, b) => (b.until?.getTime() ?? Number.POSITIVE_INFINITY) - (a.until?.getTime() ?? Number.POSITIVE_INFINITY))[0];
}

/** The address has failed too often in the last minutes. */
export function addressLimited(recentFailures: number): boolean {
  return recentFailures >= ADDRESS_LIMIT.failures;
}

/** The name as it is counted: what was typed, trimmed and lowercased, cut to the column's 64 characters. */
export function attemptedName(typed: string): string {
  return typed.trim().toLowerCase().slice(0, 64);
}
