import type { ServerNotice } from './health.ts';
import { mkdir } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { AuditLog } from '../access/audit.ts';
import type { Actor } from '../access/roles.ts';
import { UserStore } from '../access/users.ts';
import { isInside } from '../backup/archivos.ts';
import { MIN_PASSPHRASE_LENGTH, shortPassphrase } from '../backup/cifrado.ts';
import type { BackupRecord, BackupTest } from '../backup/historial.ts';
import {
  clearCopyFolder,
  createBackup,
  decryptorSha256,
  foreignNotice,
  leftoverNotice,
  NO_PASSPHRASE,
  removeClearCopy,
  SHORT_PASSPHRASE,
  STAGING_PREFIX,
  sweepStaging,
  uncheckedNotice,
} from '../backup/respaldo.ts';
import { restoreBackup } from '../backup/restaurar.ts';
import { readConfigFile, resolveConfig } from '../config.ts';
import { isoDate } from '../knowledge/ids.ts';
import { LocalGit } from '../vault/git.ts';
import { VaultRepository } from '../vault/repository.ts';
import { KnowledgeIndex } from '../vault/search-index.ts';
import { now, requirePerson, requireWholeServer, type ServiceContext } from './context.ts';
import { notify } from './notices.ts';
import { KbError } from './errors.ts';
import { requireConfirmation } from './high-risk.ts';
import { withRequest } from './request-context.ts';
import { applyConfigChanges, type Origin } from './server-config.ts';
import { trackOperation } from './tracking.ts';

/**
 * Sistema → Servidor → Respaldo (SC-2026-025): the server backs itself up every day at `backup.time`, always
 * encrypted, into `backup.dir`, keeping the newest `backup.keep`; the administrator sees every backup, makes one now
 * and tests the restore of one in a temporary folder that goes away afterwards. One at a time. No route hands out a
 * backup or its passphrase: a backup is collected from its folder.
 */

/** Backups shown: the last one and the 30 before it. */
const SHOWN = 31;
/** Hours after which the last good backup is late: a day and two hours of margin. */
const LATE_HOURS = 26;
/** Days after which the restore should be tested again: the monthly drill, with margin. */
const TEST_DAYS = 35;
const HOUR_MS = 3_600_000;
/** Who makes the scheduled backup: an identity of the system, not a user. */
const SCHEDULER = 'servidor';
/** What the test of a backup recorded before SC-2026-040 could not check: its record does not say which backup it got. */
const UNBOUND_RECORD = 'no se comprobó que la carpeta tenga el respaldo registrado: el registro es de antes de que se guardara cuál es';

export interface BackupsView {
  programacion: { hora: string | null; conservar: number };
  destino: string;
  /** Why the server's account could not write in `destino`, if it could not. */
  aviso_destino?: string;
  clave_cargada: boolean;
  /** There is a passphrase, but too short to make a backup with (SC-2026-040). */
  clave_corta: boolean;
  /** The sha256 of `descifrar.mjs`, to keep apart from the backups and compare before running it (SC-2026-040). */
  descifrador_sha256: string;
  en_curso?: { tipo: 'respaldo' | 'prueba'; desde: string; id?: string };
  respaldos: BackupRecord[];
}

/** The folder of the users' profiles (`C:\Users`, `/home`): the account of a server started by its supervisor does not write there. */
function profilesRoot(): string {
  return path.dirname(os.homedir());
}

/** Why `backup.dir` cannot take the backups of a server run by its supervisor (SC-2026-023), if it cannot. */
function destinationProblem(ctx: ServiceContext): string | undefined {
  const dir = ctx.deps.config.backup.dir;
  if (!ctx.deps.supervisor || !isInside(dir, profilesRoot())) return undefined;
  return `la carpeta de los respaldos (${dir}) está en un perfil de usuario, donde la cuenta del servidor no escribe: use una fuera de los perfiles (C:\\kb\\respaldos) o una carpeta compartida de TI`;
}

function passphraseOf(ctx: ServiceContext): string | undefined {
  return ctx.deps.backups?.passphrase || undefined;
}

function requireKey(ctx: ServiceContext): string {
  const passphrase = passphraseOf(ctx);
  if (!passphrase) {
    throw new KbError('NO_BACKUP_KEY', `${NO_PASSPHRASE}. Cárguela en Sistema → Servidor → Secretos de arranque (el servidor se reinicia con ella).`);
  }
  return passphrase;
}

/** The passphrase a new backup is made with: loaded and long enough (SC-2026-040). A test of a restore takes any. */
function requireBackupKey(ctx: ServiceContext): string {
  const passphrase = requireKey(ctx);
  if (shortPassphrase(passphrase)) {
    throw new KbError('NO_BACKUP_KEY', `${SHORT_PASSPHRASE}. Cámbiela en Sistema → Servidor → Secretos de arranque (el servidor se reinicia con ella).`);
  }
  return passphrase;
}

function requireIdle(ctx: ServiceContext): void {
  const running = ctx.backups.running;
  if (running) {
    throw new KbError(
      'BACKUP_RUNNING',
      running.tipo === 'respaldo' ? `Ya hay un respaldo en curso, desde ${running.desde}` : `Hay una prueba de restauración en curso, desde ${running.desde}`,
    );
  }
}

/** Sistema → Servidor → Respaldo: the schedule, the folder, whether the passphrase is loaded and the last backups (the administrator). */
export function backupStatus(ctx: ServiceContext, actor: Actor) {
  return trackOperation(ctx, actor, 'ver_respaldos', 'read', async () => {
    requireWholeServer(actor);
    const { backup } = ctx.deps.config;
    const running = ctx.backups.running;
    const destination = destinationProblem(ctx);
    const passphrase = passphraseOf(ctx);
    const value: BackupsView = {
      programacion: { hora: backup.time ?? null, conservar: backup.keep },
      destino: backup.dir,
      ...(destination ? { aviso_destino: destination } : {}),
      clave_cargada: passphrase !== undefined,
      clave_corta: passphrase !== undefined && shortPassphrase(passphrase),
      descifrador_sha256: await decryptorSha256(),
      ...(running ? { en_curso: { tipo: running.tipo, desde: running.desde, ...(running.id ? { id: running.id } : {}) } } : {}),
      respaldos: ctx.backups.history.records().slice(0, SHOWN),
    };
    return { value };
  });
}

/** The audit line of a backup or a test that ended: who asked, the result and what it measured. */
function auditEnd(ctx: ServiceContext, tool: string, by: { user: string; role: string }, id: string, failed: boolean, counts: Record<string, number>) {
  return withRequest({ client: by.user === SCHEDULER ? 'scheduler' : 'panel' }, (request) =>
    ctx.deps.audit.record(
      {
        user: by.user,
        role: by.role,
        authenticated: true,
        client: request.client,
        request_id: request.requestId,
        tool,
        ids: [id],
        result: failed ? 'error' : 'ok',
        ...(failed ? { code: tool === 'respaldar' ? 'BACKUP_FAILED' : 'RESTORE_TEST_FAILED' } : {}),
        counts,
        served: ctx.state.head,
      },
      now(ctx),
    ),
  );
}

function stamp(at: Date): string {
  return at
    .toISOString()
    .replace(/[-:]/g, '')
    .replace(/\.\d+Z$/, '');
}

/** Makes one backup and records it, good or failed; never throws: a failure is a record, and Inicio says it. */
async function runBackup(ctx: ServiceContext, origin: 'programado' | 'pedido', by: { user: string; role: string }): Promise<BackupRecord> {
  const started = now(ctx);
  const clock = Date.now();
  const { config } = ctx.deps;
  let entry: BackupRecord;
  try {
    const problem = destinationProblem(ctx);
    if (problem) throw new Error(problem);
    const passphrase = passphraseOf(ctx);
    if (!passphrase) throw new Error(NO_PASSPHRASE);
    if (shortPassphrase(passphrase)) throw new Error(SHORT_PASSPHRASE);
    await mkdir(config.backup.dir, { recursive: true });
    const options = ctx.deps.backups ?? {};
    const result = await createBackup({
      config,
      destination: config.backup.dir,
      keep: config.backup.keep,
      passphrase,
      ...(options.codeDir ? { codeDir: options.codeDir } : {}),
      ...(options.tmpdir ? { tmpdir: options.tmpdir } : {}),
      ...(options.env ? { env: options.env } : {}),
      ...(options.removeFolder ? { removeFolder: options.removeFolder } : {}),
      now: started,
    });
    const avisos = [
      ...result.manifest.problemas,
      ...[foreignNotice(result.foreign), uncheckedNotice(result.unchecked)].filter((notice) => notice !== undefined),
      ...(result.leftover ? [leftoverNotice(result.leftover)] : []),
    ];
    entry = {
      id: path.basename(result.folder),
      en: started.toISOString(),
      origen: origin,
      por: by.user,
      resultado: 'ok',
      carpeta: result.folder,
      tamano: result.bytes,
      duracion_s: Math.round((Date.now() - clock) / 100) / 10,
      ...(avisos.length ? { avisos } : {}),
      ...(result.manifest.id ? { manifiesto: { id: result.manifest.id, commit: result.manifest.commit } } : {}),
    };
  } catch (error) {
    entry = {
      id: `fallo-${stamp(started)}`,
      en: started.toISOString(),
      origen: origin,
      por: by.user,
      resultado: 'fallo',
      motivo: (error as Error).message,
      duracion_s: Math.round((Date.now() - clock) / 100) / 10,
    };
  }
  await ctx.backups.history.add(entry);
  await auditEnd(ctx, 'respaldar', by, entry.id, entry.resultado === 'fallo', {
    bytes: entry.tamano ?? 0,
    segundos: Math.round(entry.duracion_s),
  });
  return entry;
}

/**
 * Runs `task` as the one backup job of the server, in the background: the answer goes first. It counts as an
 * operation in flight, so a server that stops waits for it instead of leaving a backup half written. The turn is
 * taken in the same step that starts it, before anything is awaited (SC-2026-040). A job that fails to record its
 * result says so in the server's console: the result is lost, but not silently.
 */
function launch<T>(ctx: ServiceContext, kind: 'respaldo' | 'prueba', task: () => Promise<T>, id?: string): Promise<T> {
  ctx.inflight.enter();
  const run = task().finally(() => {
    ctx.backups.running = undefined;
    ctx.inflight.leave();
  });
  ctx.backups.running = {
    tipo: kind,
    desde: now(ctx).toISOString(),
    ...(id ? { id } : {}),
    done: run.then(
      () => undefined,
      (error: unknown) => console.error(`[kb] ${kind === 'respaldo' ? 'el respaldo' : 'la prueba de restauración'} no pudo anotar su resultado:`, error),
    ),
  };
  return run;
}

/** «Respaldar ahora» (the administrator, with a confirmed session): starts a backup and answers at once. */
export function startBackup(ctx: ServiceContext, actor: Actor) {
  return trackOperation(ctx, actor, 'pedir_respaldo', 'audited', async () => {
    requireWholeServer(actor);
    requirePerson(actor);
    requireBackupKey(ctx);
    requireIdle(ctx);
    const confirmed = requireConfirmation(ctx, actor);
    void launch(ctx, 'respaldo', () => runBackup(ctx, 'pedido', { user: actor.user, role: actor.role }));
    return { value: { respaldando: true, desde: ctx.backups.running?.desde }, ids: [], confirmed };
  });
}

/** The entries of a restored vault and what its validation finds: the same checks as `kb validar`. */
async function validateRestored(configDir: string): Promise<{ hallazgos: string[] }> {
  const config = resolveConfig(await readConfigFile(configDir), configDir);
  const audit = new AuditLog(configDir);
  await audit.load();
  const users = new UserStore(configDir);
  await users.load();
  // Loaded here: the facade imports this module.
  const { KnowledgeService } = await import('./knowledge-service.ts');
  const service = new KnowledgeService({
    config,
    repo: new VaultRepository(config.vaultDir),
    git: new LocalGit(config.vaultDir),
    index: new KnowledgeIndex(),
    audit,
    users,
  });
  await service.start();
  const report = await service.auditVault({
    user: SCHEDULER,
    name: 'Servidor',
    email: '',
    role: 'admin',
    projects: 'all',
    authenticated: true,
    agent: false,
    client: 'scheduler',
  });
  await service.idle();
  const found: Array<[number, string]> = [
    [report.enlaces_rotos.length, 'enlace(s) roto(s)'],
    [report.ids_duplicados.length, 'ID(s) duplicado(s)'],
    [report.metadatos.length, 'nota(s) con metadatos con problemas'],
    [report.adjuntos_sin_ficha.length, 'adjunto(s) sin ficha'],
    [report.documentos_sin_archivo.length, 'documento(s) sin archivo'],
    [report.documentos_modificados.length, 'documento(s) modificado(s)'],
    [report.problemas_de_carga.length, 'nota(s) que no cargan'],
  ];
  return { hallazgos: found.filter(([count]) => count > 0).map(([count, what]) => `${count} ${what}`) };
}

/**
 * Restores a backup in a temporary folder and checks it: the clone against the manifest (commit, commits, entries,
 * the audit chain) and the validation of the restored vault. The folder goes away at the end, also when it fails.
 * Returns the result; never throws.
 */
async function runTest(
  ctx: ServiceContext,
  entry: BackupRecord,
  by: { user: string; role: string },
  origen: 'programado' | 'pedido' = 'pedido',
): Promise<BackupTest> {
  const tmpdir = ctx.deps.backups?.tmpdir ?? os.tmpdir();
  let root: string | undefined;
  let result: BackupTest;
  try {
    root = await clearCopyFolder(tmpdir, STAGING_PREFIX.test);
    const restored = await restoreBackup({
      source: entry.carpeta ?? '',
      vaultDir: path.join(root, 'vault'),
      configDir: path.join(root, 'config'),
      passphrase: requireKey(ctx),
      tmpdir: root,
    });
    const problems = restored.comparaciones
      .filter((comparison) => !comparison.coincide)
      .map(({ campo, esperado, encontrado }) => `${campo}: el respaldo dice ${esperado} y la copia tiene ${encontrado}`);
    // The folder must hold the backup recorded, not another good one put in its place (SC-2026-040).
    const recorded = entry.manifiesto;
    const found = { id: restored.manifest?.id ?? '', commit: restored.manifest?.commit ?? '' };
    if (recorded && (found.id !== recorded.id || found.commit !== recorded.commit)) {
      problems.push(
        `la carpeta no tiene el respaldo que se registró: el registro dice ${recorded.id} (commit ${recorded.commit.slice(0, 8)}) y la carpeta trae ${found.id || 'otro'} (commit ${found.commit.slice(0, 8)})`,
      );
    }
    const { hallazgos } = await validateRestored(path.join(root, 'config'));
    result = {
      en: now(ctx).toISOString(),
      origen,
      resultado: problems.length ? 'fallo' : 'ok',
      notas: Object.values(restored.entradas).reduce((total, count) => total + count, 0),
      commits: restored.commits,
      problemas: problems,
      ...(hallazgos.length ? { hallazgos } : {}),
      ...(recorded ? {} : { avisos: [UNBOUND_RECORD] }),
      por: by.user,
    };
  } catch (error) {
    result = { en: now(ctx).toISOString(), origen, resultado: 'fallo', problemas: [(error as Error).message], por: by.user };
  }
  // The restored copy holds the users and `clave.key` in clear: if it stays, the test says where (SC-2026-048).
  const leftover = root === undefined ? undefined : await removeClearCopy(root, ctx.deps.backups?.removeFolder);
  if (leftover !== undefined) result = { ...result, avisos: [...(result.avisos ?? []), leftoverNotice(leftover)] };
  await ctx.backups.history.setTest(entry.id, result);
  // A scheduled test that fails tells the administrators of the whole server (SC-2026-057, with SC-2026-051).
  if (origen === 'programado' && result.resultado === 'fallo') {
    const admins = ctx.deps.users.list().filter((user) => user.active && !user.service && user.role === 'admin' && user.projects.includes('*'));
    await notify(
      ctx,
      { user: SCHEDULER },
      admins.map((admin) => ({
        para: admin.user,
        tipo: 'prueba_respaldo_fallida' as const,
        texto: `La prueba mensual del respaldo ${entry.id} falló: ${result.problemas.join('; ') || 'sin motivo'}. Mírela en Sistema → Servidor → Respaldo.`,
      })),
    ).catch((error: unknown) => console.error('[kb] avisar la prueba del respaldo:', error));
  }
  await auditEnd(ctx, 'probar_respaldo', by, entry.id, result.resultado === 'fallo', { notas: result.notas ?? 0, commits: result.commits ?? 0 });
  return result;
}

/** «Probar la restauración» of backup `id` (the administrator): starts the test and answers at once. */
export function testBackup(ctx: ServiceContext, actor: Actor, id: string) {
  return trackOperation(ctx, actor, 'pedir_prueba_respaldo', 'audited', async () => {
    requireWholeServer(actor);
    requirePerson(actor);
    const entry = ctx.backups.history.find(id);
    if (entry?.resultado !== 'ok' || !entry.carpeta) throw new KbError('NOT_FOUND', `No hay un respaldo correcto «${id}» que probar`);
    requireKey(ctx);
    requireIdle(ctx);
    void launch(ctx, 'prueba', () => runTest(ctx, entry, { user: actor.user, role: actor.role }), id);
    return { value: { probando: true, id }, ids: [id] };
  });
}

/**
 * «Programar» (the administrator of every project, with a confirmed session): the hour of the daily backup and how
 * many to keep, written as `backup.time` and `backup.keep` of `kb.config.json`, with the checks, the previous version
 * and the audit of SC-2026-024 (`programar_respaldo`). `null` as the hour stops the daily backup.
 */
export function setBackupSchedule(ctx: ServiceContext, actor: Actor, input: { hora: string | null; conservar: number }, origin: Origin) {
  return applyConfigChanges(ctx, actor, { 'backup.time': input.hora, 'backup.keep': input.conservar }, origin, 'programar_respaldo');
}

/**
 * The scheduled backup, checked every minute: once a day, from `backup.time` on (a server that was off at that hour
 * makes it when it comes back the same day). The day is marked before it runs, so a failure is not retried every
 * minute: it is a record, and Inicio says it. Without a passphrase, or with a short one, it fails the same way. The
 * turn is taken before the day is marked (SC-2026-040): a «Respaldar ahora» meanwhile finds it taken. Returns the
 * run, if one started.
 */
export async function tickBackups(ctx: ServiceContext): Promise<BackupRecord | undefined> {
  const time = ctx.deps.config.backup.time;
  if (!time || ctx.backups.running) return undefined;
  const at = now(ctx);
  const day = isoDate(at);
  const clock = `${String(at.getHours()).padStart(2, '0')}:${String(at.getMinutes()).padStart(2, '0')}`;
  if (clock < time || ctx.backups.history.lastScheduledDay() === day) return undefined;
  return launch(ctx, 'respaldo', async () => {
    await ctx.backups.history.markScheduled(day);
    // A server that is not restarted sweeps every day too (SC-2026-048), with its turn taken: no run of its own is cut.
    const swept = await sweepBackupLeftovers(ctx).catch((error: unknown) => {
      console.error('[kb] barrer las copias temporales de los respaldos:', error);
      return [];
    });
    if (swept.length) console.error(`[kb] copias temporales de respaldos borradas: ${swept.join(', ')}`);
    return runBackup(ctx, 'programado', { user: SCHEDULER, role: 'admin' });
  });
}

/**
 * The monthly test of the restore (SC-2026-057): from `backup.testDay` of each month, the check of every minute tests the
 * last good backup once, as the server. A server that was off that day tests it when it starts, once that month.
 * Without a day, without the passphrase or without a good backup, nothing; while a backup or a test runs, it waits.
 */
export async function tickBackupTest(ctx: ServiceContext): Promise<BackupTest | undefined> {
  const day = ctx.deps.config.backup.testDay;
  if (!day || ctx.backups.running || !passphraseOf(ctx)) return undefined;
  const at = now(ctx);
  const month = isoDate(at).slice(0, 7);
  if (at.getDate() < day || ctx.backups.history.lastScheduledTestMonth() === month) return undefined;
  const entry = ctx.backups.history.records().find((one) => one.resultado === 'ok' && one.carpeta);
  if (!entry) return undefined;
  return launch(
    ctx,
    'prueba',
    async () => {
      await ctx.backups.history.markScheduledTest(month);
      return runTest(ctx, entry, { user: SCHEDULER, role: 'admin' }, 'programado');
    },
    entry.id,
  );
}

/** The day a scheduled test of the restore comes next (SC-2026-057): this month's day if it did not run yet, or next month's. */
export function nextScheduledTest(ctx: ServiceContext): string | undefined {
  const day = ctx.deps.config.backup.testDay;
  if (!day) return undefined;
  const at = now(ctx);
  // Without this month's test yet, this month's day (if it already passed, it runs on the next minute); otherwise next month's.
  const done = ctx.backups.history.lastScheduledTestMonth() === isoDate(at).slice(0, 7);
  return isoDate(new Date(at.getFullYear(), at.getMonth() + (done ? 1 : 0), day));
}

/** How many days may pass without a good test of the restore before it is a warning (SC-2026-025). */
export const TEST_WARNING_DAYS = TEST_DAYS;

/**
 * At start (SC-2026-040) and before each daily backup (SC-2026-048): the clear copies a backup, a test or a restore
 * left in the temporary folder when its process died, older than an hour. Returns the names removed.
 */
export function sweepBackupLeftovers(ctx: ServiceContext): Promise<string[]> {
  return sweepStaging(ctx.deps.backups?.tmpdir ?? os.tmpdir(), Date.now(), ctx.deps.backups?.removeFolder);
}

/** Resolves once no backup or test runs: a test waits for the one it started. */
export function backupsIdle(ctx: ServiceContext): Promise<void> {
  return ctx.backups.running?.done ?? Promise.resolve();
}

function day(iso: string): string {
  return iso.slice(0, 10);
}

/**
 * What Inicio says about the backups, from memory: as problems, a server without the passphrase and a last attempt
 * that failed; as warnings, no daily schedule, no good backup in 26 hours, and no good test of a restore in 35 days.
 * Nothing on a server that never backed up and is neither scheduled nor run by its supervisor (one started by hand
 * for a test).
 */
export function backupNotices(ctx: ServiceContext): { problemas: ServerNotice[]; avisos: ServerNotice[] } {
  const { backup } = ctx.deps.config;
  const records = ctx.backups.history.records();
  const notices = { problemas: [] as ServerNotice[], avisos: [] as ServerNotice[] };
  if (!backup.time && !records.length && !ctx.deps.supervisor) return notices;
  const at = now(ctx).getTime();
  const passphrase = passphraseOf(ctx);
  if (!passphrase) {
    notices.problemas.push({
      codigo: 'respaldo_sin_clave',
      texto: 'no hay clave de respaldo: el servidor no respalda; cárguela en Sistema → Servidor → Secretos de arranque',
      accion: 'clave_respaldo',
    });
  } else if (shortPassphrase(passphrase)) {
    notices.problemas.push({
      codigo: 'respaldo_clave_corta',
      texto: `la clave del respaldo tiene menos de ${MIN_PASSPHRASE_LENGTH} caracteres: el servidor no respalda; cámbiela en Sistema → Servidor → Secretos de arranque y conserve la anterior para los respaldos ya hechos`,
      accion: 'clave_respaldo',
    });
  }
  const last = records[0];
  // The most recent test of a restore, scheduled or asked for (SC-2026-057): if it failed, a problem.
  const latestTest = records
    .flatMap((one) => (one.prueba ? [{ id: one.id, prueba: one.prueba }] : []))
    .sort((a, b) => b.prueba.en.localeCompare(a.prueba.en))[0];
  if (latestTest?.prueba.resultado === 'fallo') {
    notices.problemas.push({
      codigo: 'respaldo_prueba_fallida',
      texto: `la última prueba de la restauración (${latestTest.id}, ${day(latestTest.prueba.en)}) falló: ${latestTest.prueba.problemas.join('; ') || 'sin motivo'}`,
      accion: 'respaldo',
    });
  }
  if (last?.resultado === 'fallo') {
    notices.problemas.push({
      codigo: 'respaldo_fallido',
      texto: `el último respaldo falló (${day(last.en)}): ${last.motivo ?? 'sin motivo'}`,
      accion: 'respaldar',
    });
  }
  if (!backup.time)
    notices.avisos.push({
      codigo: 'respaldo_sin_programar',
      texto: 'el respaldo diario no está programado: Sistema → Servidor → Respaldo',
      accion: 'respaldo',
    });
  const good = records.find((one) => one.resultado === 'ok');
  if (!good) {
    notices.avisos.push({
      codigo: 'respaldo_ninguno',
      texto: 'todavía no hay un respaldo correcto: Sistema → Servidor → Respaldo → «Respaldar ahora»',
      accion: 'respaldar',
    });
    return notices;
  }
  const hours = Math.floor((at - Date.parse(good.en)) / HOUR_MS);
  if (hours > LATE_HOURS)
    notices.avisos.push({ codigo: 'respaldo_atrasado', texto: `el último respaldo correcto es del ${day(good.en)}, hace ${hours} horas`, accion: 'respaldar' });
  const tests = records.flatMap((one) => (one.prueba?.resultado === 'ok' ? [Date.parse(one.prueba.en)] : []));
  const lastTest = tests.length ? Math.max(...tests) : undefined;
  if (lastTest === undefined) {
    notices.avisos.push({
      codigo: 'respaldo_sin_probar',
      texto: 'ningún respaldo se probó todavía: Sistema → Servidor → Respaldo → «Probar la restauración»',
      accion: 'respaldo',
    });
  } else if (at - lastTest > TEST_DAYS * 24 * HOUR_MS) {
    notices.avisos.push({
      codigo: 'respaldo_prueba_vieja',
      texto: `pasaron más de ${TEST_DAYS} días sin probar la restauración de un respaldo`,
      accion: 'respaldo',
    });
  }
  return notices;
}
