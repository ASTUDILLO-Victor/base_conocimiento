import { readFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import * as z from 'zod/v4';
import { cidrParts } from './access/networks.ts';

/** The types whose verdict «verificado» answers a checklist (SC-2026-062); `opcionNueva` is the type `opcion-nueva`. */
export const CHECKLIST_TYPES = ['fix', 'funcionalidad', 'opcionNueva', 'conocimiento', 'decision', 'arquitectura'] as const;
export type ChecklistType = (typeof CHECKLIST_TYPES)[number];
const CHECKLIST_LABELS: Record<ChecklistType, string> = {
  fix: 'un fix',
  funcionalidad: 'una funcionalidad',
  opcionNueva: 'una opción nueva',
  conocimiento: 'un conocimiento',
  decision: 'una decisión',
  arquitectura: 'una arquitectura',
};

/** The checklist of an entry type, or none. */
export function checklistOf(config: Pick<KbConfig, 'verificacion'>, type: string): string[] {
  const key = type === 'opcion-nueva' ? 'opcionNueva' : type;
  return (CHECKLIST_TYPES as readonly string[]).includes(key) ? config.verificacion.listas[key as ChecklistType] : [];
}

export interface KbConfig {
  vaultDir: string;
  configDir: string;
  host: string;
  port: number;
  /** Hostnames accepted in the Host header (DNS rebinding protection). */
  allowedHosts: string[];
  /** Origin hostnames accepted from browsers; defaults to `allowedHosts`. Requests without `Origin` always pass. */
  allowedOrigins?: string[];
  /** Express "trust proxy" setting: behind a reverse proxy it lets the per-address limit see the real client. */
  trustProxy?: boolean | string | number;
  tls?: { certFile: string; keyFile: string };
  /** Author recorded for edits made directly on the server (Obsidian). */
  manualAuthor: { name: string; email: string };
  limits: {
    maxBodyBytes: number;
    maxOperations: number;
    /** Requests per minute per authenticated user. */
    requestsPerMinute: number;
    /** Requests per minute per client address, counted before authentication (bounds token guessing). */
    requestsPerMinutePerIp: number;
    /** Largest HTTP request body the MCP endpoint accepts. */
    maxRequestBytes: number;
    maxDiffBytes: number;
    /** Largest attachment accepted in `doc/`. */
    maxDocumentBytes: number;
  };
  /** How often the server looks for edits made in Obsidian. */
  watchIntervalSeconds: number;
  /** How long those edits must stay unchanged before they are committed. */
  quietSeconds: number;
  /**
   * The administration panel (ADR-015): off by default; when on, it answers only on its own listener,
   * on loopback unless there is TLS. `allowedNetworks` (SC-2026-017): the networks it answers, in CIDR
   * notation; this machine only when absent.
   */
  admin: { enabled: boolean; host: string; port: number; allowedNetworks?: string[] };
  /**
   * Accounts (ADR-023): without `database`, users and their tokens stay in `usuarios.json` and there are
   * no passwords. `passwordMinLength`: 12 when absent. `personalTokensUntil` (`AAAA-MM-DD`): from that
   * day, at the server's midnight, the personal tokens of people stop working and they enter with OAuth;
   * those of service accounts go on. Only with `database` and `publicUrl`. `retentionDays` (SC-2026-041): how many days
   * the sign-in attempts and the expired or revoked sessions are kept, 90 when absent.
   */
  auth: { database?: DatabaseConfig; passwordMinLength?: number; personalTokensUntil?: string; retentionDays?: number };
  /**
   * The address the team reaches the server at, as an origin (`https://kb-murano.viamatica.com:8787`):
   * the base of the links the server hands out, such as the one to set a new password (ADR-023).
   */
  publicUrl?: string;
  /**
   * Code graphs (ADR-025), kept in `<configDir>/grafos`. `maxGraphBytes`: largest `graph.json` accepted;
   * `prepareMemoryMb`: memory the worker that checks and compacts an upload may use; `maxLoaded` graphs stay
   * in memory, and each leaves it after `unloadAfterMinutes` without use. A new version with fewer nodes
   * than the current one by more than `shrinkTolerance` (a share) is refused unless it is forced. A graph
   * its builder has not sent for more than `staleAfterDays` is a warning: the builder may have stopped.
   * `allowedRepoHosts` (SC-2026-041): the GitLab servers the builder talks to; without it, those of the credentials loaded.
   */
  graphs: {
    maxGraphBytes: number;
    prepareMemoryMb: number;
    maxLoaded: number;
    unloadAfterMinutes: number;
    shrinkTolerance: number;
    staleAfterDays: number;
    allowedRepoHosts?: string[];
  };
  /**
   * The backup the server makes itself (SC-2026-025): into `dir` (the folder `respaldos` next to the configuration
   * folder by default; outside the users' profiles, where the server's account does not write), every day at `time`
   * (`HH:MM`, the server's clock; none, not scheduled), keeping the newest `keep`.
   */
  /** `testDay` (SC-2026-057): the day of the month (1 to 28) of the automatic test of the restore; 0 or null, none. */
  backup: { dir: string; time?: string; keep: number; testDay?: number | null };
  /**
   * The areas of the company a person works in and a project serves (SC-2026-049): the panel offers them and the server
   * accepts only these. Six by default, the ones of the redesign.
   */
  areas: string[];
  /**
   * Each person's notices (SC-2026-051): the hour of the daily summary of what is unread (`HH:MM`, the server's clock;
   * none, no summary) and the mail server it goes through. Without `smtp`, the notices stay in the inbox and no mail
   * leaves the server.
   */
  avisos: { resumenHora?: string; smtp?: SmtpConfig };
  /**
   * The queues (SC-2026-052): the working days an element gets before it is overdue, by the criticality of its project;
   * without criticality, the medium one.
   */
  colas: { plazos: { alta: number; media: number; baja: number } };
  /**
   * Verification (SC-2026-062): the days after its verdict that verified knowledge is reviewed again, by the criticality
   * of its project; the weights of the priority of the queue; and the checklist a reviewer answers to verify, by type.
   */
  verificacion: {
    revisionDias: { alta: number; media: number; baja: number; sinCriticidad: number };
    pesos: { lecturas: number; reporte: number; severidad: number; criticidad: number; dia: number };
    listas: Record<ChecklistType, string[]>;
  };
  /**
   * The cycle with its gate (SC-2026-045): how many changes of one person may wait for QA before the agent stops it
   * (0: any one does), and the days a verified change has to reach the main branch.
   */
  workflow: { maxWaitingQa: number; integrationGraceDays: number };
  /** The periodic review of the accesses (SC-2026-055): every how many days each active account is confirmed. */
  access: { reviewDays: number };
  /**
   * Alerts of unusual use (SC-2026-056): the documents one person may download in an hour and the entries it may read in
   * a day before an alert, and the usual hours (days of the week and from-to), outside which a write or a download is one.
   */
  alerts: { downloadsPerHour: number; readsPerDay: number; hours: { desde: string; hasta: string; dias: WeekDay[] } };
  /**
   * The goals of Indicadores (SC-2026-059), up to five, each as `<clave> <comparación> <valor>` (`verificadas_pct >= 80`):
   * kept as text, the way the panel edits a list.
   */
  metas: string[];
  /** The map of a database imported longer ago than `staleDays` shows in Salud (SC-2026-067). */
  dbMap: { staleDays: number };
  /** The branches whose merge becomes a draft (SC-2026-060), by their prefix. */
  integraciones: { prefijosFix: string[]; prefijosFuncionalidad: string[] };
  /** The monthly report the server saves on the first day of each month, from its hour (SC-2026-059). */
  informeMensual: { activo: boolean; hora: string };
  /** The changes a proposal makes with two approvals of two people (SC-2026-063). */
  propuestas: { delicadas: DelicateChange[] };
}

/** The changes that may need two approvals (SC-2026-063): deleting an entry, and lifting its restriction. */
export const DELICATE_CHANGES = ['eliminar', 'quitar_restriccion'] as const;
export type DelicateChange = (typeof DELICATE_CHANGES)[number];

/**
 * The mail server of the notices (SC-2026-051): its password only in `KB_SMTP_PASSWORD`. `security`: `tls` from the
 * start (465), `starttls` (587), or `ninguna`, only towards this machine.
 */
export interface SmtpConfig {
  host: string;
  port: number;
  user?: string;
  from: string;
  security: 'tls' | 'starttls' | 'ninguna';
}

/** The areas when the configuration does not name them (SC-2026-049). */
export const DEFAULT_AREAS: readonly string[] = ['Desarrollo', 'Soporte', 'Calidad', 'Infraestructura', 'Producto', 'Proyectos'];

/** The MySQL database the accounts live in (`docs/sql/kb_usuarios-v2.sql`); its password is only in `KB_DB_PASSWORD`. */
export interface DatabaseConfig {
  host: string;
  port: number;
  database: string;
  user: string;
  /** Encrypt the connection: only when the database server offers TLS. */
  tls: boolean;
}

const DATABASE_DEFAULTS = { port: 3306, database: 'kb_usuarios', tls: false };
/** Backups kept when the configuration does not say: a month of daily ones. */
const BACKUPS_KEPT = 30;
/** The backups' folder by default, next to the configuration folder (`C:\kb\respaldos` for `C:\kb\config`). */
const BACKUP_DIR = path.join('..', 'respaldos');

/** A copy of the defaults of verification (SC-2026-062): what a configuration without them takes. */
export function verificationDefaults(): KbConfig['verificacion'] {
  return structuredClone(DEFAULTS.verificacion);
}

const DEFAULTS: Omit<KbConfig, 'vaultDir' | 'configDir' | 'backup'> = {
  host: '127.0.0.1',
  port: 8787,
  allowedHosts: ['localhost', '127.0.0.1'],
  manualAuthor: { name: 'Administrador KB', email: 'admin-kb@localhost' },
  limits: {
    maxBodyBytes: 200 * 1024,
    maxOperations: 50,
    requestsPerMinute: 120,
    requestsPerMinutePerIp: 600,
    maxRequestBytes: 1024 * 1024,
    maxDiffBytes: 50 * 1024,
    maxDocumentBytes: 50 * 1024 * 1024,
  },
  watchIntervalSeconds: 10,
  quietSeconds: 20,
  admin: { enabled: false, host: '127.0.0.1', port: 8788 },
  auth: {},
  graphs: { maxGraphBytes: 200 * 1024 * 1024, prepareMemoryMb: 4096, maxLoaded: 3, unloadAfterMinutes: 30, shrinkTolerance: 0.2, staleAfterDays: 7 },
  areas: [...DEFAULT_AREAS],
  avisos: { resumenHora: '08:00' },
  colas: { plazos: { alta: 2, media: 5, baja: 10 } },
  verificacion: {
    revisionDias: { alta: 90, media: 180, baja: 365, sinCriticidad: 180 },
    // An open report and a critical fix are harm already seen; the reads order the rest (recommendation 3).
    pesos: { lecturas: 2, reporte: 40, severidad: 15, criticidad: 10, dia: 1 },
    listas: {
      fix: ['Se reprodujo o se leyó el síntoma', 'Los commits están en la rama', 'Hay una prueba que lo cubre', 'Dice la causa raíz'],
      funcionalidad: ['Se probó lo que describe', 'Los commits están en la rama', 'Hay una prueba que la cubre', 'Dice cómo se usa'],
      opcionNueva: ['Se vio la opción en el sistema', 'Los commits están en la rama', 'Dice dónde está y quién la usa'],
      conocimiento: ['Se comprobó en el código, el sistema o la fuente que cita', 'Sigue vigente', 'No repite otra entrada'],
      decision: ['Dice el contexto y las alternativas', 'Dice quién la tomó y cuándo', 'Sigue vigente'],
      arquitectura: ['Coincide con el código o el diagrama de hoy', 'Nombra los componentes y sus relaciones', 'Sigue vigente'],
    },
  },
  workflow: { maxWaitingQa: 3, integrationGraceDays: 2 },
  access: { reviewDays: 90 },
  alerts: { downloadsPerHour: 20, readsPerDay: 300, hours: { desde: '07:00', hasta: '20:00', dias: ['lun', 'mar', 'mie', 'jue', 'vie'] } },
  metas: [],
  informeMensual: { activo: true, hora: '07:00' },
  dbMap: { staleDays: 90 },
  integraciones: { prefijosFix: ['fix/', 'bugfix/', 'hotfix/'], prefijosFuncionalidad: ['feature/'] },
  propuestas: { delicadas: [...DELICATE_CHANGES] },
};

const text = z.string().min(1);
/** The goals of Indicadores (SC-2026-059): what each measures, compared with `>=` or `<=` with a number. */
export const GOAL_KEYS = ['verificadas_pct', 'cola_dias_max', 'leyeron_semana', 'sin_resultado_semana'] as const;
export type GoalKey = (typeof GOAL_KEYS)[number];
const GOAL = /^(verificadas_pct|cola_dias_max|leyeron_semana|sin_resultado_semana)\s*(>=|<=)\s*(\d+(?:\.\d+)?)$/;
export interface Goal {
  clave: GoalKey;
  comparacion: '>=' | '<=';
  valor: number;
}

/** The goals of the configuration as data. */
export function parseGoals(goals: readonly string[]): Goal[] {
  return goals.flatMap((goal) => {
    const match = GOAL.exec(goal.trim());
    return match ? [{ clave: match[1] as GoalKey, comparacion: match[2] as '>=' | '<=', valor: Number(match[3]) }] : [];
  });
}

/** The days of the week of the usual hours (SC-2026-056). */
export const WEEK_DAYS = ['lun', 'mar', 'mie', 'jue', 'vie', 'sab', 'dom'] as const;
export type WeekDay = (typeof WEEK_DAYS)[number];
/** Verification (SC-2026-062): days to the review, a weight of the priority, and a checklist of up to 10 points. */
const reviewDays = z.number().int().min(1).max(3650);
const weight = z.number().int().min(0).max(1000);
const checklist = z
  .array(z.string().trim().min(1).max(200))
  .max(10)
  .refine((points) => new Set(points).size === points.length, 'un punto repetido');
const positiveInt = z.number().int().positive();
const port = z.number().int().min(1).max(65535);

/** An origin over HTTPS, or over HTTP on the server itself: a link sent in clear could be read on the way. */
function isPublicUrl(value: string): boolean {
  if (!URL.canParse(value)) return false;
  const url = new URL(value);
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
  return (url.protocol === 'https:' || (url.protocol === 'http:' && local)) && url.pathname === '/' && !url.search && !url.hash && !url.username;
}

const publicUrl = z
  .string()
  .refine(isPublicUrl, 'debe ser la dirección con que el equipo entra al servidor, como https://kb.empresa:8787: https (http solo en localhost) y sin ruta');

/** The name of an area (SC-2026-049): no control characters, line separators, marks that turn or hide text, nor < or >. */
// biome-ignore lint/suspicious/noControlCharactersInRegex: control characters are exactly what this rejects.
const AREA_NAME = /^[^\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2066-\u2069\ufeff<>]+$/;

/** An hour of the day, `HH:MM`. */
const clockTime = z.string().regex(/^(?:[01]\d|2[0-3]):[0-5]\d$/, 'una hora HH:MM, como 13:00');

/** A network the panel answers (SC-2026-017), in CIDR notation. */
const network = z.string().refine((value) => cidrParts(value) !== undefined, 'una red en notación CIDR, como 10.10.80.0/24 o ::1/128');

/**
 * What `kb.config.json` may say. Strict: the administrator edits this file by hand, and a misspelt key
 * (`alowedHosts`) ignored in silence would switch a protection off without anyone noticing.
 */
const fileSchema = z.strictObject({
  vaultDir: text.optional(),
  host: text.optional(),
  port: port.optional(),
  allowedHosts: z.array(text).optional(),
  allowedOrigins: z.array(text).optional(),
  trustProxy: z.union([z.boolean(), z.string(), z.number()]).optional(),
  tls: z.strictObject({ certFile: text, keyFile: text }).optional(),
  manualAuthor: z.strictObject({ name: text.optional(), email: text.optional() }).optional(),
  limits: z
    .strictObject({
      maxBodyBytes: positiveInt.optional(),
      maxOperations: positiveInt.optional(),
      requestsPerMinute: positiveInt.optional(),
      requestsPerMinutePerIp: positiveInt.optional(),
      maxRequestBytes: positiveInt.optional(),
      maxDiffBytes: positiveInt.optional(),
      maxDocumentBytes: positiveInt.optional(),
    })
    .optional(),
  watchIntervalSeconds: positiveInt.optional(),
  quietSeconds: z.number().int().min(0).optional(),
  admin: z
    .strictObject({
      enabled: z.boolean().optional(),
      host: text.optional(),
      port: port.optional(),
      allowedNetworks: z.array(network).min(1).max(50).optional(),
    })
    .optional(),
  auth: z
    .strictObject({
      database: z.strictObject({ host: text, port: port.optional(), database: text.optional(), user: text, tls: z.boolean().optional() }).optional(),
      passwordMinLength: z.number().int().min(12).max(64).optional(),
      retentionDays: z.number().int().min(30).max(730).optional(),
      personalTokensUntil: z
        .string()
        .regex(/^\d{4}-\d{2}-\d{2}$/, 'una fecha AAAA-MM-DD')
        // Zod runs this check even when the pattern failed: a date that does not parse must not throw.
        .refine((day) => {
          const time = Date.parse(`${day}T00:00:00Z`);
          return !Number.isNaN(time) && new Date(time).toISOString().startsWith(day);
        }, 'una fecha que existe')
        .optional(),
    })
    .optional(),
  publicUrl: publicUrl.optional(),
  graphs: z
    .strictObject({
      maxGraphBytes: positiveInt.optional(),
      prepareMemoryMb: z.number().int().min(256).optional(),
      maxLoaded: positiveInt.optional(),
      unloadAfterMinutes: positiveInt.optional(),
      shrinkTolerance: z.number().min(0).max(1).optional(),
      staleAfterDays: positiveInt.optional(),
      allowedRepoHosts: z
        .array(z.string().regex(/^[a-z0-9.-]+(:[0-9]{1,5})?$/i, 'un servidor, como gitlab.viamatica.com'))
        .min(1)
        .max(20)
        .optional(),
    })
    .optional(),
  backup: z
    .strictObject({
      dir: text.optional(),
      time: clockTime.optional(),
      keep: z.number().int().min(1).max(365).optional(),
      testDay: z.union([z.number().int().min(0).max(28), z.null()]).optional(),
    })
    .optional(),
  avisos: z
    .strictObject({
      resumenHora: clockTime.optional(),
      smtp: z
        .strictObject({
          host: text,
          port: port.optional(),
          user: text.optional(),
          from: z.string().regex(/^[^\s<>@]+@[^\s<>@]+$/, 'una dirección de correo'),
          security: z.enum(['tls', 'starttls', 'ninguna']).optional(),
        })
        // A mail in clear could be read on the way: only towards this machine (the fake server of a test).
        .refine((smtp) => smtp.security !== 'ninguna' || ['127.0.0.1', 'localhost', '::1'].includes(smtp.host), 'sin cifrar, solo hacia 127.0.0.1')
        .optional(),
    })
    .optional(),
  access: z.strictObject({ reviewDays: z.number().int().min(30).max(365).optional() }).optional(),
  metas: z
    .array(
      z
        .string()
        .trim()
        .regex(GOAL, 'una meta como «verificadas_pct >= 80»: verificadas_pct, cola_dias_max, leyeron_semana o sin_resultado_semana, >= o <= y un número'),
    )
    .max(5)
    .optional(),
  informeMensual: z.strictObject({ activo: z.boolean().optional(), hora: clockTime.optional() }).optional(),
  dbMap: z.strictObject({ staleDays: z.number().int().min(7).max(3650).optional() }).optional(),
  integraciones: z
    .strictObject({
      prefijosFix: z.array(z.string().trim().min(1).max(60)).max(20).optional(),
      prefijosFuncionalidad: z.array(z.string().trim().min(1).max(60)).max(20).optional(),
    })
    .optional(),
  alerts: z
    .strictObject({
      downloadsPerHour: z.number().int().min(1).max(10_000).optional(),
      readsPerDay: z.number().int().min(1).max(100_000).optional(),
      hours: z
        .strictObject({
          desde: clockTime.optional(),
          hasta: clockTime.optional(),
          dias: z
            .array(z.enum(WEEK_DAYS))
            .max(7)
            .refine((days) => new Set(days).size === days.length, 'un día repetido')
            .optional(),
        })
        .optional(),
    })
    .optional(),
  propuestas: z.strictObject({ delicadas: z.array(z.enum(DELICATE_CHANGES)).max(DELICATE_CHANGES.length).optional() }).optional(),
  workflow: z
    .strictObject({
      maxWaitingQa: z.number().int().min(0).max(50).optional(),
      integrationGraceDays: z.number().int().min(0).max(30).optional(),
    })
    .optional(),
  colas: z
    .strictObject({
      plazos: z
        .strictObject({
          alta: z.number().int().min(1).max(60).optional(),
          media: z.number().int().min(1).max(60).optional(),
          baja: z.number().int().min(1).max(60).optional(),
        })
        .optional(),
    })
    .optional(),
  verificacion: z
    .strictObject({
      revisionDias: z
        .strictObject({
          alta: reviewDays.optional(),
          media: reviewDays.optional(),
          baja: reviewDays.optional(),
          sinCriticidad: reviewDays.optional(),
        })
        .optional(),
      pesos: z
        .strictObject({
          lecturas: weight.optional(),
          reporte: weight.optional(),
          severidad: weight.optional(),
          criticidad: weight.optional(),
          dia: weight.optional(),
        })
        .optional(),
      listas: z
        .strictObject(Object.fromEntries(CHECKLIST_TYPES.map((type) => [type, checklist.optional()])) as Record<ChecklistType, z.ZodOptional<typeof checklist>>)
        .optional(),
    })
    .optional(),
  areas: z
    .array(z.string().trim().min(1).max(60).regex(AREA_NAME, 'un nombre sin < ni > ni caracteres de control'))
    .min(1)
    .max(50)
    .refine((areas) => new Set(areas.map((area) => area.toLowerCase())).size === areas.length, 'sin áreas repetidas')
    .optional(),
});

/** The name of the configuration file, in the configuration folder. */
export const CONFIG_FILE_NAME = 'kb.config.json';

/**
 * When a change to a key of `kb.config.json` takes effect (SC-2026-024): `caliente`, on saving it, because every
 * place that uses it reads it when it uses it; `reinicio`, when the server starts again; `instalacion`, never from the
 * panel: changing it amounts to taking the server over or to locking everyone out.
 */
export type ConfigApplication = 'caliente' | 'reinicio' | 'instalacion';

/** What a key holds, so the panel offers the right field even while it has no value: `mixto`, a text, a number or a yes or no. */
export type ConfigKind = 'texto' | 'numero' | 'decimal' | 'lista' | 'booleano' | 'fecha' | 'mixto';

export interface ConfigKey {
  /** Its path in the file, dotted: `limits.requestsPerMinute`. */
  key: string;
  applies: ConfigApplication;
  kind: ConfigKind;
  /** One line for the panel: what it is for. */
  help: string;
}

/**
 * Every key of `kb.config.json`, in the order of the schema, with when it takes effect and what it is for. A key is
 * `caliente` only while everything that uses it reads it on use (`test/server-config.test.ts` proves it): one that is
 * read once, on starting (a listener, a parser with its limit, the sync loop), is `reinicio`.
 */
export const CONFIG_KEYS: readonly ConfigKey[] = [
  { key: 'vaultDir', applies: 'instalacion', kind: 'texto', help: 'Carpeta del vault de Obsidian que sirve el servidor.' },
  {
    key: 'host',
    applies: 'reinicio',
    kind: 'texto',
    help: 'Dirección en la que escucha el MCP: 127.0.0.1, solo esta máquina; 0.0.0.0, todas sus direcciones.',
  },
  { key: 'port', applies: 'reinicio', kind: 'numero', help: 'Puerto del MCP y de los grafos de código.' },
  {
    key: 'allowedHosts',
    applies: 'reinicio',
    kind: 'lista',
    help: 'Nombres con que se llega al servidor (la cabecera Host): un pedido con otro nombre se rechaza.',
  },
  { key: 'allowedOrigins', applies: 'reinicio', kind: 'lista', help: 'Orígenes que acepta de un navegador; sin ella, los mismos nombres aceptados.' },
  {
    key: 'trustProxy',
    applies: 'instalacion',
    kind: 'mixto',
    help: 'Si hay un proxy delante: el servidor toma la dirección del cliente que el proxy informa.',
  },
  { key: 'tls.certFile', applies: 'reinicio', kind: 'texto', help: 'Certificado TLS en PEM, con su cadena. Se cambia con «Cambiar el certificado».' },
  { key: 'tls.keyFile', applies: 'instalacion', kind: 'texto', help: 'Clave privada del certificado TLS: no sale de la máquina del servidor.' },
  { key: 'manualAuthor.name', applies: 'caliente', kind: 'texto', help: 'Autor de los commits de las ediciones hechas en Obsidian.' },
  { key: 'manualAuthor.email', applies: 'caliente', kind: 'texto', help: 'Correo del autor de esos commits.' },
  { key: 'limits.maxBodyBytes', applies: 'caliente', kind: 'numero', help: 'Tamaño máximo del texto de una entrada, en bytes.' },
  { key: 'limits.maxOperations', applies: 'caliente', kind: 'numero', help: 'Operaciones como máximo en una actualización o en una propuesta.' },
  { key: 'limits.requestsPerMinute', applies: 'caliente', kind: 'numero', help: 'Pedidos por minuto de cada usuario autenticado.' },
  { key: 'limits.requestsPerMinutePerIp', applies: 'caliente', kind: 'numero', help: 'Pedidos por minuto de cada dirección, contados antes de autenticarse.' },
  { key: 'limits.maxRequestBytes', applies: 'reinicio', kind: 'numero', help: 'Tamaño máximo de un pedido HTTP al MCP y a la API, en bytes.' },
  { key: 'limits.maxDiffBytes', applies: 'caliente', kind: 'numero', help: 'Tamaño máximo de la diferencia entre dos versiones que se muestra, en bytes.' },
  { key: 'limits.maxDocumentBytes', applies: 'reinicio', kind: 'numero', help: 'Tamaño máximo de un documento adjunto, en bytes.' },
  { key: 'watchIntervalSeconds', applies: 'reinicio', kind: 'numero', help: 'Cada cuántos segundos el servidor busca ediciones hechas en Obsidian.' },
  { key: 'quietSeconds', applies: 'reinicio', kind: 'numero', help: 'Segundos que una edición hecha en Obsidian debe quedar quieta antes de confirmarse.' },
  { key: 'admin.enabled', applies: 'instalacion', kind: 'booleano', help: 'Si el servidor sirve este panel.' },
  { key: 'admin.host', applies: 'reinicio', kind: 'texto', help: 'Dirección en la que escucha el panel: 127.0.0.1, solo esta máquina.' },
  { key: 'admin.port', applies: 'reinicio', kind: 'numero', help: 'Puerto del panel.' },
  {
    key: 'admin.allowedNetworks',
    applies: 'reinicio',
    kind: 'lista',
    help: 'Redes desde las que se abre el panel, en notación CIDR; sin ella, solo esta máquina.',
  },
  { key: 'auth.database.host', applies: 'instalacion', kind: 'texto', help: 'Servidor MySQL de las cuentas: decide quién es administrador.' },
  { key: 'auth.database.port', applies: 'instalacion', kind: 'numero', help: 'Puerto de ese servidor MySQL.' },
  { key: 'auth.database.database', applies: 'instalacion', kind: 'texto', help: 'Base de datos de las cuentas.' },
  { key: 'auth.database.user', applies: 'instalacion', kind: 'texto', help: 'Usuario de MySQL de las cuentas; su contraseña es un secreto de arranque.' },
  { key: 'auth.database.tls', applies: 'instalacion', kind: 'booleano', help: 'Si la conexión a MySQL va cifrada.' },
  { key: 'auth.passwordMinLength', applies: 'caliente', kind: 'numero', help: 'Largo mínimo de una contraseña nueva, de 12 a 64 caracteres.' },
  {
    key: 'auth.retentionDays',
    applies: 'caliente',
    kind: 'numero',
    help: 'Días que se guardan los intentos de ingreso y las sesiones vencidas o revocadas, de 30 a 730 (90 si falta); la auditoría no se borra.',
  },
  {
    key: 'auth.personalTokensUntil',
    applies: 'caliente',
    kind: 'fecha',
    help: 'Desde esa fecha (AAAA-MM-DD) los tokens personales dejan de servir y cada persona entra con OAuth; los de las cuentas de servicio siguen.',
  },
  {
    key: 'publicUrl',
    applies: 'reinicio',
    kind: 'texto',
    help: 'Dirección con que el equipo entra al servidor, como https://kb.empresa:8787: de ella salen los enlaces para restablecer la contraseña, el kit y OAuth.',
  },
  { key: 'graphs.maxGraphBytes', applies: 'caliente', kind: 'numero', help: 'Tamaño máximo de un grafo de código recibido, en bytes.' },
  { key: 'graphs.prepareMemoryMb', applies: 'caliente', kind: 'numero', help: 'Memoria del proceso que revisa y compacta un grafo recibido, en MB.' },
  { key: 'graphs.maxLoaded', applies: 'reinicio', kind: 'numero', help: 'Grafos de código que quedan cargados en memoria a la vez.' },
  { key: 'graphs.unloadAfterMinutes', applies: 'reinicio', kind: 'numero', help: 'Minutos sin uso tras los que un grafo sale de la memoria.' },
  {
    key: 'graphs.shrinkTolerance',
    applies: 'caliente',
    kind: 'decimal',
    help: 'Cuánto puede achicarse un grafo nuevo (de 0 a 1) sin forzarlo antes de rechazarse.',
  },
  {
    key: 'graphs.allowedRepoHosts',
    applies: 'caliente',
    kind: 'lista',
    help: 'Servidores de GitLab con los que habla el constructor de grafos; sin ella, los de las credenciales cargadas.',
  },
  {
    key: 'graphs.staleAfterDays',
    applies: 'caliente',
    kind: 'numero',
    help: 'Días sin recibir un grafo tras los que Inicio avisa que su constructor pudo detenerse.',
  },
  {
    key: 'backup.dir',
    applies: 'instalacion',
    kind: 'texto',
    help: 'Carpeta de los respaldos, fuera de los perfiles de usuario: la cuenta del servidor no escribe en ellos.',
  },
  { key: 'backup.time', applies: 'caliente', kind: 'texto', help: 'Hora del respaldo diario (HH:MM); sin ella, el servidor no respalda solo.' },
  { key: 'backup.keep', applies: 'caliente', kind: 'numero', help: 'Cuántos respaldos se conservan, de 1 a 365; los más viejos se borran.' },
  {
    key: 'backup.testDay',
    applies: 'caliente',
    kind: 'numero',
    help: 'Día del mes (1 a 28) en que el servidor prueba solo la restauración del último respaldo correcto; 0, sin prueba automática.',
  },
  { key: 'avisos.resumenHora', applies: 'caliente', kind: 'texto', help: 'Hora del resumen diario de los avisos sin leer (HH:MM); sin ella, no hay resumen.' },
  { key: 'avisos.smtp.host', applies: 'caliente', kind: 'texto', help: 'Servidor de correo de los avisos; sin él, ningún correo sale del servidor.' },
  { key: 'avisos.smtp.port', applies: 'caliente', kind: 'numero', help: 'Puerto de ese servidor: 587 con STARTTLS, 465 con TLS.' },
  { key: 'avisos.smtp.user', applies: 'caliente', kind: 'texto', help: 'Usuario de ese servidor; su contraseña va en la variable KB_SMTP_PASSWORD.' },
  { key: 'avisos.smtp.from', applies: 'caliente', kind: 'texto', help: 'Dirección desde la que salen los correos de los avisos.' },
  { key: 'avisos.smtp.security', applies: 'caliente', kind: 'texto', help: 'Cifrado: starttls (por omisión), tls, o ninguna solo hacia 127.0.0.1.' },
  { key: 'colas.plazos.alta', applies: 'caliente', kind: 'numero', help: 'Días hábiles para atender lo de un proyecto de criticidad alta.' },
  { key: 'colas.plazos.media', applies: 'caliente', kind: 'numero', help: 'Días hábiles para lo de criticidad media, y para un proyecto sin criticidad.' },
  { key: 'colas.plazos.baja', applies: 'caliente', kind: 'numero', help: 'Días hábiles para lo de un proyecto de criticidad baja.' },
  // Verification (SC-2026-062).
  {
    key: 'verificacion.revisionDias.alta',
    applies: 'caliente',
    kind: 'numero',
    help: 'Días después del veredicto en que se revisa de nuevo lo verificado de un proyecto de criticidad alta.',
  },
  { key: 'verificacion.revisionDias.media', applies: 'caliente', kind: 'numero', help: 'Días hasta la revisión en un proyecto de criticidad media.' },
  { key: 'verificacion.revisionDias.baja', applies: 'caliente', kind: 'numero', help: 'Días hasta la revisión en un proyecto de criticidad baja.' },
  { key: 'verificacion.revisionDias.sinCriticidad', applies: 'caliente', kind: 'numero', help: 'Días hasta la revisión en un proyecto sin criticidad.' },
  { key: 'verificacion.pesos.lecturas', applies: 'caliente', kind: 'numero', help: 'Cuánto sube en la cola cada lectura de los últimos 30 días.' },
  { key: 'verificacion.pesos.reporte', applies: 'caliente', kind: 'numero', help: 'Cuánto sube cada reporte abierto (incorrecta o desactualizada).' },
  {
    key: 'verificacion.pesos.severidad',
    applies: 'caliente',
    kind: 'numero',
    help: 'Cuánto sube un fix por grado de severidad: crítica tres veces, alta dos, media una.',
  },
  {
    key: 'verificacion.pesos.criticidad',
    applies: 'caliente',
    kind: 'numero',
    help: 'Cuánto sube por la criticidad del proyecto: alta dos veces, media o sin criticidad una.',
  },
  { key: 'verificacion.pesos.dia', applies: 'caliente', kind: 'numero', help: 'Cuánto sube cada día en espera, para que nada quede abajo para siempre.' },
  ...CHECKLIST_TYPES.map((type) => ({
    key: `verificacion.listas.${type}`,
    applies: 'caliente' as const,
    kind: 'lista' as const,
    help: `Lista de control para verificar ${CHECKLIST_LABELS[type]}: un punto por línea, hasta 10; vacía, sin lista.`,
  })),
  {
    key: 'workflow.maxWaitingQa',
    applies: 'caliente',
    kind: 'numero',
    help: 'Cuántos cambios propios pueden esperar a QA antes de que el agente frene a su autor (0: cualquiera frena).',
  },
  {
    key: 'propuestas.delicadas',
    applies: 'caliente',
    kind: 'lista',
    help: 'Los cambios que una propuesta aplica con dos aprobaciones de dos personas: eliminar, quitar_restriccion (vacía: todos con una).',
  },
  {
    key: 'access.reviewDays',
    applies: 'caliente',
    kind: 'numero',
    help: 'Cada cuántos días se confirma el rol y los proyectos de cada cuenta activa (de 30 a 365).',
  },
  // Indicadores (SC-2026-059): the goals and the monthly report.
  {
    key: 'metas',
    applies: 'caliente',
    kind: 'lista',
    help: 'Hasta cinco metas de Indicadores, una por línea: verificadas_pct >= 80, cola_dias_max <= 14, leyeron_semana >= 6 o sin_resultado_semana <= 10.',
  },
  { key: 'informeMensual.activo', applies: 'caliente', kind: 'booleano', help: 'Si el servidor guarda solo el informe del mes anterior el día 1 de cada mes.' },
  { key: 'informeMensual.hora', applies: 'caliente', kind: 'texto', help: 'A qué hora (HH:MM) del día 1 se guarda el informe del mes anterior.' },
  { key: 'dbMap.staleDays', applies: 'caliente', kind: 'numero', help: 'Días sin importar el mapa de una base antes de que aparezca en Salud como viejo.' },
  // The drafts from GitLab (SC-2026-060).
  {
    key: 'integraciones.prefijosFix',
    applies: 'caliente',
    kind: 'lista',
    help: 'Las ramas cuyo merge a la rama principal crea un borrador de fix, por su comienzo (fix/, bugfix/, hotfix/).',
  },
  {
    key: 'integraciones.prefijosFuncionalidad',
    applies: 'caliente',
    kind: 'lista',
    help: 'Las ramas cuyo merge a la rama principal crea un borrador de funcionalidad, por su comienzo (feature/).',
  },
  // Alerts of unusual use (SC-2026-056).
  {
    key: 'alerts.downloadsPerHour',
    applies: 'caliente',
    kind: 'numero',
    help: 'Documentos que una persona descarga en una hora antes de una alerta de descarga masiva.',
  },
  { key: 'alerts.readsPerDay', applies: 'caliente', kind: 'numero', help: 'Entradas que una persona lee en un día antes de una alerta de lectura masiva.' },
  {
    key: 'alerts.hours.desde',
    applies: 'caliente',
    kind: 'texto',
    help: 'Desde qué hora (HH:MM) va el horario habitual; una escritura o una descarga fuera de él da una alerta.',
  },
  { key: 'alerts.hours.hasta', applies: 'caliente', kind: 'texto', help: 'Hasta qué hora (HH:MM, sin incluirla) va el horario habitual.' },
  { key: 'alerts.hours.dias', applies: 'caliente', kind: 'lista', help: 'Días del horario habitual, uno por línea: lun, mar, mie, jue, vie, sab, dom.' },
  {
    key: 'workflow.integrationGraceDays',
    applies: 'caliente',
    kind: 'numero',
    help: 'Días que tiene un cambio verificado para llegar a la rama principal antes de contar como «sin integrar».',
  },
  {
    key: 'areas',
    applies: 'caliente',
    kind: 'lista',
    help: 'Áreas de la empresa en que trabaja una persona y que usan un proyecto; el panel ofrece solo estas.',
  },
];

/** The keys an environment variable decides over the file: `KB_VAULT` and `KB_PORT`. */
export const ENVIRONMENT_KEYS: Readonly<Record<string, string>> = { vaultDir: 'KB_VAULT', port: 'KB_PORT' };

/** The value at a dotted path of an object; undefined when any step is missing. */
export function valueAt(source: unknown, key: string): unknown {
  let current: unknown = source;
  for (const step of key.split('.')) {
    if (current === null || typeof current !== 'object') return undefined;
    current = (current as Record<string, unknown>)[step];
  }
  return current;
}

/**
 * A copy of `source` with the value at a dotted path set, or taken away when `value` is undefined; an object left
 * empty by taking a value away goes too, so the file never keeps `"limits": {}`.
 */
export function withValueAt(source: Record<string, unknown>, key: string, value: unknown): Record<string, unknown> {
  const [step, ...rest] = key.split('.') as [string, ...string[]];
  const copy = { ...source };
  if (!rest.length) {
    if (value === undefined) delete copy[step];
    else copy[step] = value;
    return copy;
  }
  const inner = copy[step];
  const child = withValueAt(
    inner !== null && typeof inner === 'object' && !Array.isArray(inner) ? (inner as Record<string, unknown>) : {},
    rest.join('.'),
    value,
  );
  if (Object.keys(child).length) copy[step] = child;
  else delete copy[step];
  return copy;
}

/** The panel on these names listens only on this machine. */
const LOOPBACK_HOSTS = new Set(['127.0.0.1', 'localhost', '::1']);

/**
 * Why the panel cannot be served with this configuration, if it cannot: outside loopback it needs TLS. A rule between
 * keys: `kb serve` refuses to start with it, and the panel refuses to save it (SC-2026-024).
 */
export function panelExposureIssue(config: KbConfig): string | undefined {
  if (!config.admin.enabled || LOOPBACK_HOSTS.has(config.admin.host) || config.tls) return undefined;
  return `El panel de administración escucharía en ${config.admin.host}, fuera de loopback, sin "tls": configure "tls" o use "admin.host": "127.0.0.1"`;
}

/** Keys under which someone might write a password: it goes in an environment variable, never in the file. */
const PASSWORD_KEYS = new Set(['password', 'contrasena', 'contraseña', 'clave', 'pass', 'pwd']);

type FileConfig = z.infer<typeof fileSchema>;

const EXPECTED: Record<string, string> = {
  string: 'un texto',
  number: 'un número',
  boolean: 'verdadero o falso',
  array: 'una lista',
  object: 'un objeto',
};

/** A problem of the file, as the administrator reads it: the key, and what it should have been. */
export interface ConfigProblem {
  clave: string;
  mensaje: string;
}

/** One issue of the schema as problems: an unknown key each, the others one. */
function problemsOf(issue: z.core.$ZodIssue): ConfigProblem[] {
  const where = issue.path.map(String).join('.');
  const at = (mensaje: string): ConfigProblem[] => [{ clave: where, mensaje }];
  switch (issue.code) {
    case 'unrecognized_keys':
      return issue.keys.map((key) => ({
        clave: `${where ? `${where}.` : ''}${key}`,
        mensaje: PASSWORD_KEYS.has(key.toLowerCase()) ? 'la contraseña va en la variable KB_DB_PASSWORD, nunca en este archivo' : 'clave desconocida',
      }));
    case 'invalid_type':
      return at(`debe ser ${EXPECTED[issue.expected] ?? issue.expected}`);
    case 'too_small':
      if (issue.origin === 'array') return at(`debe tener al menos ${String(issue.minimum)} elemento(s)`);
      return at(issue.origin === 'string' ? 'no puede estar vacío' : `debe ser un entero mayor que ${Number(issue.minimum) - (issue.inclusive ? 1 : 0)}`);
    case 'too_big':
      return at(issue.origin === 'array' ? `debe tener como mucho ${String(issue.maximum)} elementos` : `debe ser un entero hasta ${String(issue.maximum)}`);
    case 'invalid_union':
      return at('debe ser verdadero o falso, un texto o un número');
    default:
      return [{ clave: where || '(raíz)', mensaje: issue.message }];
  }
}

const PERSONAL_TOKENS_RULE = 'corta los tokens personales: exige "auth.database" y "publicUrl", para que el equipo entre con OAuth';

/**
 * What is wrong with what `kb.config.json` would say, key by key: the schema and the rules between keys. Empty when
 * nothing is; the panel checks a change with it before writing the file (SC-2026-024).
 */
export function configProblems(fileConfig: unknown): ConfigProblem[] {
  const parsed = fileSchema.safeParse(fileConfig);
  if (!parsed.success) return parsed.error.issues.flatMap(problemsOf);
  const { auth, publicUrl: address } = parsed.data;
  return auth?.personalTokensUntil && !(auth.database && address) ? [{ clave: 'auth.personalTokensUntil', mensaje: PERSONAL_TOKENS_RULE }] : [];
}

/** The settings of the file, checked; every problem goes in one error, so one read of it is enough. */
function parseFileConfig(fileConfig: unknown, file: string): FileConfig {
  const parsed = fileSchema.safeParse(fileConfig);
  if (parsed.success) return parsed.data;
  throw new Error(
    `${file}: ${parsed.error.issues
      .flatMap(problemsOf)
      .map(({ clave, mensaje }) => `${clave}: ${mensaje}`)
      .join('; ')}`,
  );
}

/** `KB_PORT` when set: a port, or an error that names the variable. */
function parsePort(fromEnv: string | undefined, fromFile: number | undefined): number {
  if (fromEnv === undefined) return fromFile ?? DEFAULTS.port;
  const parsed = z.coerce.number().pipe(port).safeParse(fromEnv.trim());
  if (!parsed.success) throw new Error(`KB_PORT: debe ser un entero entre 1 y 65535 (vale "${fromEnv}")`);
  return parsed.data;
}

export function defaultConfigDir(): string {
  return process.env['KB_CONFIG_DIR'] ?? path.join(os.homedir(), '.kb-mcp');
}

/** Reads `kb.config.json` from the configuration folder; environment variables override the vault path and port. */
export async function loadConfig(configDir = defaultConfigDir()): Promise<KbConfig> {
  return resolveConfig(await readConfigFile(configDir), configDir);
}

/** What `kb.config.json` says, as written and unchecked; empty while the file does not exist. */
export async function readConfigFile(configDir: string): Promise<Record<string, unknown>> {
  const file = path.join(configDir, CONFIG_FILE_NAME);
  let raw: string;
  try {
    raw = await readFile(file, 'utf8');
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
    return {};
  }
  try {
    return JSON.parse(raw) as Record<string, unknown>;
  } catch (error) {
    throw new SyntaxError(`${file}: ${(error as Error).message}`);
  }
}

/**
 * The file's settings, checked, over the defaults; environment variables override the vault path and
 * port. Paths in the file are relative to the configuration folder, never to where the server was
 * started from (a scheduled task starts in `C:\Windows\System32`); `KB_VAULT` is relative to that cwd.
 */
export function resolveConfig(fileConfig: unknown, configDir: string): KbConfig {
  const resolvedConfigDir = path.resolve(configDir);
  const file = path.join(resolvedConfigDir, CONFIG_FILE_NAME);
  const settings = parseFileConfig(fileConfig, file);
  const envVault = process.env['KB_VAULT'];
  const vaultDir =
    envVault !== undefined ? path.resolve(envVault) : settings.vaultDir !== undefined ? path.resolve(resolvedConfigDir, settings.vaultDir) : undefined;
  if (!vaultDir) throw new Error(`Falta "vaultDir" en ${file} (o la variable KB_VAULT)`);
  const { tls, auth, publicUrl: address, ...rest } = settings;
  if (auth?.personalTokensUntil && !(auth.database && address)) {
    throw new Error(`"auth.personalTokensUntil" en ${file} ${PERSONAL_TOKENS_RULE}`);
  }
  return {
    ...DEFAULTS,
    ...rest,
    limits: { ...DEFAULTS.limits, ...settings.limits },
    manualAuthor: { ...DEFAULTS.manualAuthor, ...settings.manualAuthor },
    admin: { ...DEFAULTS.admin, ...settings.admin },
    graphs: { ...DEFAULTS.graphs, ...settings.graphs },
    areas: settings.areas ? [...settings.areas] : [...DEFAULT_AREAS],
    colas: { plazos: { ...DEFAULTS.colas.plazos, ...settings.colas?.plazos } },
    verificacion: {
      revisionDias: { ...DEFAULTS.verificacion.revisionDias, ...settings.verificacion?.revisionDias },
      pesos: { ...DEFAULTS.verificacion.pesos, ...settings.verificacion?.pesos },
      listas: { ...DEFAULTS.verificacion.listas, ...settings.verificacion?.listas },
    },
    workflow: { ...DEFAULTS.workflow, ...settings.workflow },
    access: { ...DEFAULTS.access, ...settings.access },
    metas: settings.metas ?? [...DEFAULTS.metas],
    dbMap: { staleDays: settings.dbMap?.staleDays ?? DEFAULTS.dbMap.staleDays },
    integraciones: {
      prefijosFix: settings.integraciones?.prefijosFix ?? [...DEFAULTS.integraciones.prefijosFix],
      prefijosFuncionalidad: settings.integraciones?.prefijosFuncionalidad ?? [...DEFAULTS.integraciones.prefijosFuncionalidad],
    },
    informeMensual: {
      activo: settings.informeMensual?.activo ?? DEFAULTS.informeMensual.activo,
      hora: settings.informeMensual?.hora ?? DEFAULTS.informeMensual.hora,
    },
    alerts: {
      downloadsPerHour: settings.alerts?.downloadsPerHour ?? DEFAULTS.alerts.downloadsPerHour,
      readsPerDay: settings.alerts?.readsPerDay ?? DEFAULTS.alerts.readsPerDay,
      hours: { ...DEFAULTS.alerts.hours, ...settings.alerts?.hours },
    },
    propuestas: { delicadas: settings.propuestas?.delicadas ? [...new Set(settings.propuestas.delicadas)] : [...DEFAULTS.propuestas.delicadas] },
    avisos: {
      // An empty hour in the file is no summary; none, the one by default.
      ...(settings.avisos && 'resumenHora' in settings.avisos
        ? settings.avisos.resumenHora
          ? { resumenHora: settings.avisos.resumenHora }
          : {}
        : DEFAULTS.avisos),
      ...(settings.avisos?.smtp
        ? {
            smtp: {
              host: settings.avisos.smtp.host,
              port: settings.avisos.smtp.port ?? (settings.avisos.smtp.security === 'tls' ? 465 : 587),
              ...(settings.avisos.smtp.user ? { user: settings.avisos.smtp.user } : {}),
              from: settings.avisos.smtp.from,
              security: settings.avisos.smtp.security ?? 'starttls',
            },
          }
        : {}),
    },
    backup: {
      dir: path.resolve(resolvedConfigDir, settings.backup?.dir ?? BACKUP_DIR),
      ...(settings.backup?.time ? { time: settings.backup.time } : {}),
      keep: settings.backup?.keep ?? BACKUPS_KEPT,
      // The first of the month by default (SC-2026-057); 0 or null, no automatic test.
      testDay: settings.backup && 'testDay' in settings.backup ? (settings.backup.testDay ?? null) : 1,
    },
    auth: {
      ...(auth?.database ? { database: { ...DATABASE_DEFAULTS, ...auth.database } } : {}),
      ...(auth?.passwordMinLength ? { passwordMinLength: auth.passwordMinLength } : {}),
      ...(auth?.retentionDays ? { retentionDays: auth.retentionDays } : {}),
      ...(auth?.personalTokensUntil ? { personalTokensUntil: auth.personalTokensUntil } : {}),
    },
    ...(tls ? { tls: { certFile: path.resolve(resolvedConfigDir, tls.certFile), keyFile: path.resolve(resolvedConfigDir, tls.keyFile) } } : {}),
    ...(address ? { publicUrl: new URL(address).origin } : {}),
    port: parsePort(process.env['KB_PORT'], settings.port),
    vaultDir,
    configDir: resolvedConfigDir,
  };
}
