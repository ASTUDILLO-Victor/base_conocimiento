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
  onError?: (error: unknown) => void;
}

/** `clean`: nothing pending. `waiting`: edits still changing or not quiet long enough. `committed`: edits committed. */
export type TickResult = 'clean' | 'waiting' | 'committed';

/**
 * Commits the edits the administrator makes in Obsidian once they stop changing (ADR-008), so a note
 * being written is not committed half done, one save at a time. Every tick also serves the commits
 * another process made, without waiting.
 */
export class SyncScheduler {
  private readonly service: ManualSync;
  private readonly options: SyncSchedulerOptions;
  private fingerprint = '';
  private stableSince = 0;
  private timer: ReturnType<typeof setInterval> | undefined;
  private running: Promise<unknown> | undefined;

  constructor(service: ManualSync, options: SyncSchedulerOptions) {
    this.service = service;
    this.options = options;
  }

  private now(): number {
    return this.options.now?.() ?? Date.now();
  }

  async tick(): Promise<TickResult> {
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
      this.running = this.tick()
        .catch((error: unknown) => this.options.onError?.(error))
        .finally(() => {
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
