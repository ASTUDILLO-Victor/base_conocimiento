import type { PendingEdits } from './sync.ts';

/** What the scheduler needs from the service. */
export interface ManualSync {
  pendingManualChanges(): Promise<PendingEdits>;
  syncManualChanges(): Promise<string[]>;
}

export interface SyncSchedulerOptions {
  /** How often to look for manual edits. */
  intervalMs: number;
  /** How long the pending edits must stay unchanged before they are committed. */
  quietMs: number;
  /** Milliseconds since the epoch; injectable for tests. */
  now?: () => number;
  /** Called on every failed tick with the length of the failure streak, so the caller can log the first and then every so often. */
  onError?: (error: unknown, failures: number) => void;
}

/**
 * `clean`: nothing pending. `waiting`: edits still changing or not quiet long enough. `committed`: edits
 * committed. `failed`: the tick threw (reported to `onError`). `skipped`: a tick held back after failures.
 */
export type TickResult = 'clean' | 'waiting' | 'committed' | 'failed' | 'skipped';

/** After a failure the scheduler skips 1, 2, 4… ticks before trying again, up to this many. */
const MAX_SKIPPED_TICKS = 32;

/**
 * Commits the edits the administrator makes in Obsidian once they stop changing (ADR-008), so a note
 * being written is not committed half done, one save at a time. Every tick also serves the commits
 * another process made, without waiting. A tick that fails (git does not answer, a full disk) backs
 * off: the next ones are skipped, twice as many each time, so a vault in trouble is not hammered every
 * ten seconds and the console is not flooded.
 */
export class SyncScheduler {
  private readonly service: ManualSync;
  private readonly options: SyncSchedulerOptions;
  private fingerprint = '';
  private stableSince = 0;
  private failures = 0;
  private skip = 0;
  private timer: ReturnType<typeof setInterval> | undefined;
  private running: Promise<unknown> | undefined;

  constructor(service: ManualSync, options: SyncSchedulerOptions) {
    this.service = service;
    this.options = options;
  }

  private now(): number {
    return this.options.now?.() ?? Date.now();
  }

  /** One round: never throws; a failure is reported to `onError` and holds back the following ticks. */
  async tick(): Promise<TickResult> {
    if (this.skip > 0) {
      this.skip--;
      return 'skipped';
    }
    try {
      const result = await this.check();
      this.failures = 0;
      return result;
    } catch (error) {
      this.failures++;
      this.skip = Math.min(2 ** (this.failures - 1), MAX_SKIPPED_TICKS);
      this.options.onError?.(error, this.failures);
      return 'failed';
    }
  }

  private async check(): Promise<TickResult> {
    const pending = await this.service.pendingManualChanges();
    if (!pending.paths.length) {
      this.fingerprint = '';
      return 'clean';
    }
    const at = this.now();
    if (pending.fingerprint !== this.fingerprint) {
      this.fingerprint = pending.fingerprint;
      this.stableSince = at;
      return 'waiting';
    }
    if (at - this.stableSince < this.options.quietMs) return 'waiting';
    await this.service.syncManualChanges();
    this.fingerprint = '';
    return 'committed';
  }

  /** Ticks every `intervalMs`; a slow tick is never overlapped by the next one. */
  start(): void {
    if (this.timer) return;
    this.timer = setInterval(() => {
      if (this.running) return;
      this.running = this.tick().finally(() => {
        this.running = undefined;
      });
    }, this.options.intervalMs);
    this.timer.unref();
  }

  /** Stops ticking and waits for a tick in progress. */
  async stop(): Promise<void> {
    clearInterval(this.timer);
    this.timer = undefined;
    await this.running;
  }
}
