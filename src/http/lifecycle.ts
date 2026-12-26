import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import type { UserStore } from '../access/users.ts';
import type { ProcessView } from '../builder/supervisor.ts';
import type { KbConfig } from '../config.ts';
import type { KnowledgeService } from '../service/knowledge-service.ts';
import { GRAPHS_MCP_PATH } from '../service/oauth.ts';
import { SyncScheduler, type SyncSchedulerOptions } from '../service/sync-scheduler.ts';
import { createHttpApp, listen, listenPanel, mcpUrl, panelUrl } from './app.ts';

/** The server as `kb serve` runs it: the listeners, the panel and the sync loop, started and stopped together. */

export interface RunningServer {
  /** Where the MCP endpoint answers; with port 0 in the configuration, the port the system chose. */
  mcpUrl: string;
  /** Where the code graphs' MCP endpoint answers, on the same listener (ADR-025). */
  graphsUrl: string;
  panelUrl?: string;
  /** The graph builder the server started with itself, if it was left on (SC-2026-010). */
  builder?: ProcessView;
  /**
   * Stops accepting requests, lets the operations in flight finish (audit line included), then drops
   * the connections that stay open on their own: the agents' event streams never close by themselves.
   */
  stop(): Promise<void>;
}

export interface StartServerOptions {
  webDir?: string;
  onSyncError?: SyncSchedulerOptions['onError'];
}

/** How often the server reads the graphs' manifests again (ADR-025). */
const GRAPH_REFRESH_MS = 60_000;
const EVIDENCE_RECHECK_MS = 60 * 60_000;
/** How often the server looks whether the daily backup is due (SC-2026-025). */
const BACKUP_TICK_MS = 60_000;
/** How often the report of Salud is looked at, to make it again when the vault changed or it got old (SC-2026-031). */
const HEALTH_WARM_MS = 60_000;
/** How often the server looks whether today's anchor of the audit chain is written (SC-2026-032). */
const AUDIT_ANCHOR_MS = 60 * 60_000;
/** How often the rules of unusual use are checked (SC-2026-056). */
const ALERTS_CHECK_MS = 60 * 60_000;
/** How often the accounts database drops what it no longer keeps (SC-2026-041): at start, then once a day. */
const ACCOUNTS_PURGE_MS = 24 * 60 * 60_000;
/** How often the server asks the accounts database whether it answers (SC-2026-041): what `/healthz` says. */
const ACCOUNTS_CHECK_MS = 60_000;

/** A failure to bind is one line the administrator can act on, not a stack trace. */
function listening(server: Server, what: string): Promise<void> {
  return new Promise((resolve, reject) => {
    server.once('listening', () => resolve());
    server.once('error', (error: NodeJS.ErrnoException) => {
      reject(new Error(error.code === 'EADDRINUSE' ? `${what}: el puerto ya está en uso; otro servidor corre ahí` : `${what}: ${error.message}`));
    });
  });
}

function closed(server: Server): Promise<void> {
  return new Promise((resolve) => server.close(() => resolve()));
}

export async function startServer(service: KnowledgeService, users: UserStore, config: KbConfig, options: StartServerOptions = {}): Promise<RunningServer> {
  // One line per request in its console, and with the supervisor in servidor.log (SC-2026-041).
  const app = createHttpApp(service, users, config, { webDir: options.webDir, log: (line) => console.log(line) });
  const server = listen(app, config);
  await listening(server, `MCP en ${mcpUrl(config)}`);
  const panel = listenPanel(app, config);
  if (panel) {
    try {
      await listening(panel, `panel en ${panelUrl(config)}`);
    } catch (error) {
      server.close();
      throw error;
    }
  }
  const scheduler = new SyncScheduler(service, {
    intervalMs: config.watchIntervalSeconds * 1000,
    quietMs: config.quietSeconds * 1000,
    onError: options.onSyncError,
  });
  scheduler.start();
  // The health probe reads the graphs from memory: a listing now and every minute keeps it current.
  await service.refreshGraphs().catch(() => undefined);
  const graphWatch = setInterval(() => void service.refreshGraphs().catch(() => undefined), GRAPH_REFRESH_MS);
  graphWatch.unref();
  // The builder left on starts with the server; one that cannot is shown in the panel, it never stops the server.
  const builder = await service.startManagedBuilder().catch(() => undefined);
  // The evidence of the resolved changes, checked in the history the builder keeps (SC-2026-020): what is due, every hour.
  const evidenceWatch = setInterval(
    () =>
      void service
        .recheckEvidence()
        // Then whether the verified changes reached their main branch (SC-2026-045).
        .then(() => service.recheckIntegration())
        // And the merges that became drafts (SC-2026-060).
        .then(() => service.integrationRound())
        .catch((error: unknown) => console.error('[kb] comprobar la evidencia:', error)),
    EVIDENCE_RECHECK_MS,
  );
  evidenceWatch.unref();
  // The clear copies a backup, a test or a restore left behind when its process died (SC-2026-040).
  const swept = await service.sweepBackupLeftovers().catch((error: unknown) => {
    console.error('[kb] barrer las copias temporales de los respaldos:', error);
    return [];
  });
  if (swept.length) console.error(`[kb] copias temporales de respaldos borradas: ${swept.join(', ')}`);
  // The daily backup, at its hour (SC-2026-025): a failure is recorded and shown in Inicio, never thrown here.
  const backupWatch = setInterval(() => {
    void service.tickBackups().catch((error: unknown) => console.error('[kb] respaldo programado:', error));
    // The monthly test of the restore (SC-2026-057).
    void service.tickBackupTest().catch((error: unknown) => console.error('[kb] prueba programada del respaldo:', error));
  }, BACKUP_TICK_MS);
  backupWatch.unref();
  // A server that was off on the day of the monthly test makes it when it starts, once (SC-2026-057).
  void service.tickBackupTest().catch((error: unknown) => console.error('[kb] prueba programada del respaldo:', error));
  // The report of Salud, made in the background so Inicio and Salud find it made (SC-2026-031).
  const healthWatch = setInterval(() => void service.warmHealth().catch((error: unknown) => console.error('[kb] informe de salud:', error)), HEALTH_WARM_MS);
  healthWatch.unref();
  // The daily anchor of the audit chain (SC-2026-032): at start and then every hour; a day already anchored is left alone.
  const anchorAudit = () => void service.anchorAudit().catch((error: unknown) => console.error('[kb] ancla de la auditoría:', error));
  anchorAudit();
  const anchorWatch = setInterval(anchorAudit, AUDIT_ANCHOR_MS);
  anchorWatch.unref();
  // The retention of the accounts database (SC-2026-041): old attempts, ended sessions and used links.
  const purgeAccounts = () => void service.purgeAccounts().catch((error: unknown) => console.error('[kb] retención de las cuentas:', error));
  purgeAccounts();
  const purgeWatch = setInterval(purgeAccounts, ACCOUNTS_PURGE_MS);
  purgeWatch.unref();
  // Whether the accounts database answers (SC-2026-041): at start and every minute; while it does not, /healthz gives 503.
  const checkAccounts = () => void service.checkAccountsDatabase().catch((error: unknown) => console.error('[kb] base de cuentas:', error));
  checkAccounts();
  const accountsWatch = setInterval(checkAccounts, ACCOUNTS_CHECK_MS);
  accountsWatch.unref();
  // The daily summary of the notices unread (SC-2026-051): checked every minute, sent once a day at its hour.
  // The alerts of unusual use (SC-2026-056): at start and every hour; they inform, they never lock anyone out.
  const checkAlerts = () => void service.checkAlerts().catch((error: unknown) => console.error('[kb] alertas de uso:', error));
  checkAlerts();
  const alertsWatch = setInterval(checkAlerts, ALERTS_CHECK_MS);
  alertsWatch.unref();
  // The texts of the documents not kept yet (SC-2026-068), one by one in the background, so a search finds them all.
  void service.warmDocumentTexts().catch((error: unknown) => console.error('[kb] textos de los documentos:', error));
  // The monthly report (SC-2026-059): at start, for a server that was off on the first day, and every minute.
  const monthReport = () => void service.tickMonthReport().catch((error: unknown) => console.error('[kb] informe del mes:', error));
  monthReport();
  const summaryWatch = setInterval(() => {
    monthReport();
    void service.noticeSummaries().catch((error: unknown) => console.error('[kb] resumen de avisos:', error));
    // What went overdue tells its assignee and the reviewer in charge, once (SC-2026-052).
    void service.noticeOverdue().catch((error: unknown) => console.error('[kb] vencidos:', error));
    // Each reviewer hears once a day how many accesses it has to review (SC-2026-055).
    void service.noticeAccessReviews().catch((error: unknown) => console.error('[kb] accesos por revisar:', error));
  }, BACKUP_TICK_MS);
  summaryWatch.unref();

  const bound: KbConfig = {
    ...config,
    port: (server.address() as AddressInfo).port,
    admin: { ...config.admin, ...(panel ? { port: (panel.address() as AddressInfo).port } : {}) },
  };
  return {
    mcpUrl: mcpUrl(bound),
    graphsUrl: mcpUrl(bound, GRAPHS_MCP_PATH),
    ...(config.admin.enabled ? { panelUrl: panelUrl(bound) } : {}),
    ...(builder ? { builder } : {}),
    async stop() {
      clearInterval(graphWatch);
      clearInterval(evidenceWatch);
      clearInterval(backupWatch);
      clearInterval(healthWatch);
      clearInterval(anchorWatch);
      clearInterval(purgeWatch);
      clearInterval(accountsWatch);
      clearInterval(summaryWatch);
      clearInterval(alertsWatch);
      // First the builder, with git and graphify: nothing of it outlives the server.
      await service.stopManagedBuilder();
      await scheduler.stop();
      const closing = [closed(server), ...(panel ? [closed(panel)] : [])];
      await service.idle();
      server.closeAllConnections();
      panel?.closeAllConnections();
      await Promise.all(closing);
    },
  };
}

const SIGNALS: NodeJS.Signals[] = ['SIGINT', 'SIGTERM', 'SIGBREAK', 'SIGHUP'];

/**
 * Runs `handler` on the first shutdown signal (Ctrl+C and Ctrl+Break on Windows, the console window
 * closing, SIGTERM from a service manager) and forces the exit if it has not finished after `graceMs`.
 * Once: a second signal gets the default treatment, an immediate end. Returns a function that unregisters.
 */
export function onShutdownSignal(handler: (signal: NodeJS.Signals) => Promise<void>, options: { exit: (code: number) => void; graceMs?: number }): () => void {
  const listeners = SIGNALS.map((signal) => {
    const listener = () => {
      dispose();
      const deadline = setTimeout(() => options.exit(1), options.graceMs ?? 10_000);
      deadline.unref();
      handler(signal).then(
        () => clearTimeout(deadline),
        () => options.exit(1),
      );
    };
    return [signal, listener] as const;
  });
  const dispose = () => {
    for (const [signal, listener] of listeners) process.off(signal, listener);
  };
  for (const [signal, listener] of listeners) process.on(signal, listener);
  return dispose;
}
