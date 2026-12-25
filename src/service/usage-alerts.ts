import { randomBytes } from 'node:crypto';
import path from 'node:path';
import { z } from 'zod';
import { ADDRESS_LIMIT, FAILURE_WINDOW_MS, LOCK_STEPS, LOCKED_UNTIL_UNLOCKED } from '../access/attempts.ts';
import type { AuditRecord } from '../access/audit.ts';
import type { Actor } from '../access/roles.ts';
import { JsonFile } from '../graph/json-file.ts';
import { isoDate } from '../knowledge/ids.ts';
import { now, requirePerson, requireWholeServer, type ServiceContext } from './context.ts';
import { KbError } from './errors.ts';
import { notify } from './notices.ts';
import { trackOperation } from './tracking.ts';

/**
 * Alerts of unusual use (SC-2026-056). A check every hour reads what the server already records (the audit trail, the
 * use per person and day, the sign-in attempts and the tokens rejected) and raises an alert when a rule fires: a mass
 * download, a mass read, a write or a download out of the usual hours, or repeated failures. An alert only informs:
 * nothing here revokes, locks or closes a session; a person decides. A rule does not repeat its alert for the same
 * person (or address) within 24 hours.
 */

export const ALERTS_FILE = 'alertas.json';
export const ALERT_RULES = ['descarga_masiva', 'lectura_masiva', 'fuera_de_horario', 'fallos_repetidos'] as const;
export type AlertRule = (typeof ALERT_RULES)[number];
/** How many tokens rejected from one address in an hour are repeated failures. */
export const REJECTED_PER_HOUR = 20;
/** The operations of a sign-in whose failures the account and the address count (SC-2026-016). */
export const SIGN_IN_TOOLS: readonly string[] = ['iniciar_sesion', 'autorizar_cliente', 'restablecer_contrasena'];
/** The days of the week as the configuration names them, from Sunday (`Date.getDay()`). */
const DAY_OF_WEEK = ['dom', 'lun', 'mar', 'mie', 'jue', 'vie', 'sab'] as const;
/** The alerts kept: the newest. */
const KEPT = 500;
const HOUR_MS = 60 * 60_000;
const DAY_MS = 24 * HOUR_MS;
/** The lines of the audit trail an alert names, at most. */
const MAX_LINES = 50;
export const ALERT_NOTE = { min: 10, max: 500 } as const;

const alertSchema = z.strictObject({
  id: z.string().regex(/^[a-f0-9]{12}$/),
  regla: z.enum(ALERT_RULES),
  usuario: z.string().min(1).max(100).optional(),
  direccion: z.string().min(1).max(100).optional(),
  desde: z.iso.datetime(),
  hasta: z.iso.datetime(),
  detalle: z.string().min(1).max(500),
  /** The request ids of the lines of the audit trail that fired it. */
  lineas_auditoria: z.array(z.string().max(100)).max(MAX_LINES),
  creada_en: z.iso.datetime(),
  vista_por: z.string().min(1).max(100).optional(),
  vista_en: z.iso.datetime().optional(),
  nota: z.string().max(ALERT_NOTE.max).optional(),
});
export type UsageAlert = z.infer<typeof alertSchema>;
const fileSchema = z.strictObject({ version: z.literal(1), alertas: z.array(alertSchema) });
type AlertsFile = z.infer<typeof fileSchema>;

const files = new WeakMap<ServiceContext, JsonFile<AlertsFile>>();

function alertsFile(ctx: ServiceContext): JsonFile<AlertsFile> {
  let file = files.get(ctx);
  if (!file) {
    file = new JsonFile(
      path.join(ctx.deps.config.configDir, ALERTS_FILE),
      (raw, where) => {
        const parsed = fileSchema.safeParse(raw);
        if (parsed.success) return parsed.data;
        throw new Error(`${where} no son las alertas de uso: ${parsed.error.issues[0]?.message ?? ''}`);
      },
      () => ({ version: 1, alertas: [] }),
    );
    files.set(ctx, file);
  }
  return file;
}

type Candidate = Omit<UsageAlert, 'id' | 'creada_en'>;

/** `HH:MM` of a moment, in the server's own zone. */
function clockOf(at: Date): string {
  return `${String(at.getHours()).padStart(2, '0')}:${String(at.getMinutes()).padStart(2, '0')}`;
}

/** Whether a moment is within the usual hours: one of the days, from `desde` (included) to `hasta` (excluded). */
export function withinHours(at: Date, hours: { desde: string; hasta: string; dias: readonly string[] }): boolean {
  const clock = clockOf(at);
  return hours.dias.includes(DAY_OF_WEEK[at.getDay()]!) && clock >= hours.desde && clock < hours.hasta;
}

/** The address most of the lines came from. */
function mainAddress(records: readonly AuditRecord[]): string | undefined {
  const counts = new Map<string, number>();
  for (const record of records) if (record.address) counts.set(record.address, (counts.get(record.address) ?? 0) + 1);
  return [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
}

/** A candidate for the lines of one person. */
function fromLines(regla: AlertRule, usuario: string, lines: readonly AuditRecord[], detalle: string): Candidate {
  const sorted = [...lines].sort((a, b) => a.ts.localeCompare(b.ts));
  const address = mainAddress(sorted);
  return {
    regla,
    usuario,
    ...(address ? { direccion: address } : {}),
    desde: sorted[0]!.ts,
    hasta: sorted.at(-1)!.ts,
    detalle,
    lineas_auditoria: [...new Set(sorted.map((line) => line.request_id).filter((id): id is string => Boolean(id)))].slice(-MAX_LINES),
  };
}

/** The lines of the audit trail since `since`, from the months it spans. */
async function linesSince(ctx: ServiceContext, since: Date, at: Date): Promise<AuditRecord[]> {
  const months = [...new Set([isoDate(since).slice(0, 7), isoDate(at).slice(0, 7)])];
  const read = await Promise.all(months.map((month) => ctx.deps.audit.read(month, { from: isoDate(since), limit: Number.MAX_SAFE_INTEGER })));
  return read.flatMap(({ records }) => records).filter((record) => Date.parse(record.ts) > since.getTime() && Date.parse(record.ts) <= at.getTime());
}

function byUser(lines: readonly AuditRecord[]): Map<string, AuditRecord[]> {
  const groups = new Map<string, AuditRecord[]>();
  for (const line of lines) groups.set(line.user, [...(groups.get(line.user) ?? []), line]);
  return groups;
}

/** A line of a person, not of the server itself. */
const personal = (line: AuditRecord) => line.client !== 'scheduler' && line.user !== 'servidor' && line.user !== 'desconocido';

/** What the rules find now, before the alerts of the last 24 hours are left out. */
export async function evaluateRules(ctx: ServiceContext, at: Date): Promise<Candidate[]> {
  const { alerts } = ctx.deps.config;
  const hourAgo = new Date(at.getTime() - HOUR_MS);
  const lines = await linesSince(ctx, hourAgo, at);
  const candidates: Candidate[] = [];
  // Mass download: more than the documents an hour allows, by one person.
  const downloads = lines.filter((line) => line.tool === 'descargar_documento' && line.result === 'ok' && personal(line));
  for (const [user, own] of byUser(downloads)) {
    if (own.length > alerts.downloadsPerHour)
      candidates.push(fromLines('descarga_masiva', user, own, `${own.length} documentos descargados en una hora (el umbral es ${alerts.downloadsPerHour})`));
  }
  // Out of hours: a write or a download outside the usual hours.
  const late = lines.filter(
    (line) =>
      line.result === 'ok' &&
      personal(line) &&
      (line.escritura === true || line.tool === 'descargar_documento') &&
      !withinHours(new Date(line.ts), alerts.hours),
  );
  for (const [user, own] of byUser(late)) {
    candidates.push(
      fromLines(
        'fuera_de_horario',
        user,
        own,
        `${own.length} ${own.length === 1 ? 'escritura o descarga' : 'escrituras o descargas'} fuera del horario habitual (${alerts.hours.dias.join(', ')}, de ${alerts.hours.desde} a ${alerts.hours.hasta})`,
      ),
    );
  }
  // Mass read: more entries read today than a day allows, by one person (the use per day, SC-2026-034).
  const today = isoDate(at);
  for (const day of await ctx.usage.days()) {
    if (day.dia === today && day.lecturas > alerts.readsPerDay) {
      candidates.push({
        regla: 'lectura_masiva',
        usuario: day.usuario,
        desde: new Date(`${today}T00:00:00`).toISOString(),
        hasta: at.toISOString(),
        detalle: `${day.lecturas} entradas leídas hoy (el umbral es ${alerts.readsPerDay})`,
        lineas_auditoria: [],
      });
    }
  }
  // Repeated failures: an account that reached the lock of 15 minutes or was closed, an address at its limit.
  const failed = lines.filter((line) => line.result === 'error' && SIGN_IN_TOOLS.includes(line.tool));
  const accounts = ctx.deps.accounts;
  if (accounts && failed.length) {
    const longest = LOCK_STEPS[0]!;
    for (const user of new Set(failed.map((line) => line.user).filter((user) => user !== 'desconocido'))) {
      const failures = await accounts.failuresOf(user);
      for (const address of new Set(failures.map((failure) => failure.address))) {
        const here = failures.filter((failure) => failure.address === address);
        const recent = here.filter((failure) => at.getTime() - failure.at.getTime() < FAILURE_WINDOW_MS);
        const closed = here.length >= LOCKED_UNTIL_UNLOCKED;
        if (!closed && recent.length < longest.failures) continue;
        const own = failed.filter((line) => line.user === user);
        candidates.push({
          ...fromLines(
            'fallos_repetidos',
            user,
            own,
            closed
              ? `la cuenta quedó cerrada desde ${address}: ${here.length} fallos; la abre un administrador`
              : `la cuenta llegó al bloqueo de ${longest.minutes} minutos desde ${address}: ${recent.length} fallos en un día`,
          ),
          direccion: address,
        });
      }
    }
    for (const address of new Set(failed.map((line) => line.address).filter((one): one is string => Boolean(one)))) {
      const count = await accounts.failuresFrom(address, new Date(at.getTime() - ADDRESS_LIMIT.windowMs));
      if (count < ADDRESS_LIMIT.failures) continue;
      const own = failed.filter((line) => line.address === address);
      const sorted = [...own].sort((a, b) => a.ts.localeCompare(b.ts));
      candidates.push({
        regla: 'fallos_repetidos',
        direccion: address,
        desde: sorted[0]!.ts,
        hasta: sorted.at(-1)!.ts,
        detalle: `la dirección llegó a su límite: ${count} fallos de acceso en ${ADDRESS_LIMIT.windowMs / 60_000} minutos`,
        lineas_auditoria: [...new Set(sorted.map((line) => line.request_id).filter((id): id is string => Boolean(id)))].slice(-MAX_LINES),
      });
    }
  }
  // Tokens rejected from one address in the last hour.
  for (const { address, count } of ctx.rejected.addresses(at.getTime())) {
    if (count > REJECTED_PER_HOUR) {
      candidates.push({
        regla: 'fallos_repetidos',
        direccion: address,
        desde: hourAgo.toISOString(),
        hasta: at.toISOString(),
        detalle: `${count} tokens rechazados en una hora`,
        lineas_auditoria: [],
      });
    }
  }
  return candidates;
}

/** Who an alert is about: the person, or the address without one. */
const subjectOf = (alert: Pick<UsageAlert, 'usuario' | 'direccion'>) => alert.usuario ?? `@${alert.direccion ?? ''}`;

/**
 * The check of every hour: what the rules find, without the alerts the same rule raised for the same person or address
 * in the last 24 hours. The new ones are kept and told to the administrators of the whole server (SC-2026-051).
 */
export async function checkAlerts(ctx: ServiceContext): Promise<UsageAlert[]> {
  const at = now(ctx);
  const candidates = await evaluateRules(ctx, at);
  if (!candidates.length) return [];
  const added = await alertsFile(ctx).update((current) => {
    const recent = current.alertas.filter((alert) => at.getTime() - Date.parse(alert.creada_en) < DAY_MS);
    const raised: UsageAlert[] = [];
    for (const candidate of candidates) {
      const seen = [...recent, ...raised].some((alert) => alert.regla === candidate.regla && subjectOf(alert) === subjectOf(candidate));
      if (!seen) raised.push({ id: randomBytes(6).toString('hex'), creada_en: at.toISOString(), ...candidate });
    }
    return { next: { version: 1, alertas: [...current.alertas, ...raised].slice(-KEPT) }, result: raised };
  });
  if (added.length) {
    const admins = ctx.deps.users.list().filter((user) => user.active && !user.service && user.role === 'admin' && user.projects.includes('*'));
    await notify(
      ctx,
      { user: 'servidor' },
      admins.flatMap((admin) =>
        added.map((alert) => ({
          para: admin.user,
          tipo: 'alerta_uso' as const,
          texto: `Alerta de uso: ${RULE_TEXT[alert.regla]}${alert.usuario ? ` de ${alert.usuario}` : ''}${alert.direccion ? ` desde ${alert.direccion}` : ''}: ${alert.detalle}. Mírela en Auditoría → Alertas.`,
        })),
      ),
    ).catch((error: unknown) => console.error('[kb] avisar las alertas de uso:', error));
  }
  return added;
}

/** What each rule is called. */
export const RULE_TEXT: Readonly<Record<AlertRule, string>> = {
  descarga_masiva: 'descarga masiva',
  lectura_masiva: 'lectura masiva',
  fuera_de_horario: 'fuera de horario',
  fallos_repetidos: 'fallos repetidos',
};

/** The alerts, the newest first: those not seen yet, or all. Of the administrator of the whole server. */
export function listAlerts(ctx: ServiceContext, actor: Actor, input: { vistas?: boolean | undefined }) {
  return trackOperation(ctx, actor, 'ver_alertas', 'read', async () => {
    requireWholeServer(actor);
    const { alertas } = await alertsFile(ctx).read();
    const shown = alertas.filter((alert) => input.vistas === undefined || Boolean(alert.vista_por) === input.vistas);
    return { value: { alertas: [...shown].reverse(), sin_ver: alertas.filter((alert) => !alert.vista_por).length } };
  });
}

/** Marks an alert seen, with a note of what was looked at or done; the audit line is `ver_alerta`. */
export function markAlertSeen(ctx: ServiceContext, actor: Actor, id: string, nota: string) {
  return trackOperation(ctx, actor, 'ver_alerta', 'write', async () => {
    requireWholeServer(actor);
    requirePerson(actor);
    const text = nota.trim();
    if (text.length < ALERT_NOTE.min || text.length > ALERT_NOTE.max) {
      const message = `La nota dice qué se miró o se hizo: de ${ALERT_NOTE.min} a ${ALERT_NOTE.max} caracteres`;
      throw new KbError('INVALID_ARGUMENT', message, { problemas: [{ campo: 'nota', mensaje: message }] });
    }
    const at = now(ctx).toISOString();
    const seen = await alertsFile(ctx).update((current) => {
      const alert = current.alertas.find((one) => one.id === id);
      if (!alert) throw new KbError('NOT_FOUND', `No hay una alerta ${id}`);
      if (alert.vista_por) throw new KbError('INVALID_ARGUMENT', `La alerta ${id} ya la vio ${alert.vista_por}`);
      const marked: UsageAlert = { ...alert, vista_por: actor.user, vista_en: at, nota: text };
      return { next: { ...current, alertas: current.alertas.map((one) => (one.id === id ? marked : one)) }, result: marked };
    });
    return { value: seen, ids: [id] };
  });
}

/** How many alerts nobody has seen, for an administrator of the whole server: what Inicio says. */
export async function unseenAlerts(ctx: ServiceContext, actor: Pick<Actor, 'projects' | 'role'>): Promise<number> {
  if (actor.role !== 'admin' || actor.projects !== 'all') return 0;
  return (await alertsFile(ctx).read()).alertas.filter((alert) => !alert.vista_por).length;
}
