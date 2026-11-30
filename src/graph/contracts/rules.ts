import * as z from 'zod/v4';

/**
 * The rules that join the graphs of a project's repositories (SC-2026-003): where the URL variables of each
 * service are declared and used, which file of a repository receives the calls, and how the gateway and the
 * front's proxy route. They are data of the project (`proyectos.<PRY>.contratos` in the graphs' configuration,
 * SC-2026-002): every value left out takes the one below, detected the way `generar_contratos.py` did for MV3.
 */

/** A file inside a repository: relative, with `/`, never going up nor out of it. */
const repoFile = z
  .string()
  .trim()
  .min(1)
  .max(300)
  .refine(
    (file) => !file.startsWith('/') && !/[\\:\p{Cc}]/u.test(file) && file.split('/').every((part) => part !== '' && part !== '.' && part !== '..'),
    'una ruta relativa dentro del repositorio, con «/», sin «..»',
  );

/** A repository by the name its graph is kept under. */
export const repoName = z.string().regex(/^[a-z0-9][a-z0-9._-]{0,99}$/, 'el nombre del repositorio, en minúsculas');

/** A service as the variables name it once lowered: `URL_MS_AUTORIZACION_DOCS` → `autorizacion-docs`. */
export const serviceName = z.string().regex(/^[a-z0-9][a-z0-9-]{0,99}$/, 'el nombre del servicio, en minúsculas y con guiones');

/** A regular expression with a group `servicio`: the part of the variable's name that names the service. */
const servicePattern = z
  .string()
  .min(1)
  .max(200)
  .refine((pattern) => {
    try {
      return 'servicio' in (new RegExp(`${pattern}|`).exec('')?.groups ?? {});
    } catch {
      return false;
    }
  }, 'una expresión regular válida con el grupo (?<servicio>…)');

/** The relations a contract declared by hand can have (SC-2026-014): what the rules do not see. */
export const MANUAL_RELATIONS = ['HTTP_CALL', 'EVENT', 'QUEUE', 'SHARED_DB'] as const;
export type ManualRelation = (typeof MANUAL_RELATIONS)[number];

/** A node of a repository's graph, by its id there. */
const nodeRef = z.strictObject({
  repo: repoName,
  nodo: z
    .string()
    .trim()
    .min(1)
    .max(500)
    .regex(/^[^\p{Cc}]+$/u, 'sin saltos de línea ni caracteres de control'),
});

/** A contract declared by hand: from a node to another of another repository (or the same), with its relation. */
export const manualContract = z.strictObject({
  desde: nodeRef,
  hacia: nodeRef,
  relacion: z.enum(MANUAL_RELATIONS),
  nota: z
    .string()
    .trim()
    .max(200)
    .regex(/^[^\p{Cc}]*$/u, 'sin saltos de línea ni caracteres de control')
    .optional(),
});

export type ManualContract = z.infer<typeof manualContract>;

export const contractRules = z.strictObject({
  /** Corrections where a service's repository is not named like it: `{ "autorizacion-docs": "autorizacion" }`. */
  servicios: z.record(serviceName, repoName).optional(),
  /** The repository of the variables files, the name of each one (`<repo>` is the repository that reads it) and the variables' pattern. */
  variables: z
    .strictObject({
      repo: repoName,
      archivo: repoFile.refine((file) => file.includes('<repo>'), 'debe incluir <repo>'),
      patron: servicePattern,
    })
    .partial()
    .optional(),
  /** Where each repository's code uses the variables: a folder, the extensions and the files left out (tests). */
  consumidores: z
    .strictObject({
      carpeta: repoFile,
      extensiones: z
        .array(z.string().regex(/^\.[a-z0-9]{1,10}$/, 'una extensión como .ts'))
        .min(1)
        .max(10),
      excluir: z.array(z.string().min(1).max(60)).max(20),
    })
    .partial()
    .optional(),
  /** The file of each repository a call to it lands on; without one, the first of ROUTE_FILES its graph has. */
  anclas: z.record(repoName, repoFile).optional(),
  /** The gateway: its routes file, the route of a service (`<servicio>` where its name goes) and its entry file. */
  gateway: z
    .strictObject({
      repo: repoName,
      archivo: repoFile,
      ruta: z
        .string()
        .min(1)
        .max(200)
        .refine((route) => route.split('<servicio>').length === 2, 'debe incluir <servicio> una vez'),
      entrada: repoFile,
    })
    .partial()
    .optional(),
  /** The front's development proxy: its file and the repository each key sends to (the gateway's entry, or the repository's anchor). */
  proxy: z
    .strictObject({
      repo: repoName,
      archivo: repoFile,
      claves: z.record(z.string().regex(/^\/[A-Za-z0-9._~/-]{0,99}$/, 'una ruta como /api'), repoName),
    })
    .partial()
    .optional(),
  /**
   * The contracts the rules do not see (SC-2026-014: a queue, an event, a shared table), declared by hand in the
   * panel between nodes that exist in their repositories' graphs; they enter the layer marked `MANUAL`.
   */
  manuales: z.array(manualContract).max(200).optional(),
});

export type ContractRules = z.infer<typeof contractRules>;

/** The routes file a repository's graph is looked for in, in this order, when the rules name none. */
export const ROUTE_FILES = ['src/modules/routes.ts', 'src/routes/index.ts'];

/** Every rule with its value: the one given, else the default. */
export interface ResolvedRules {
  servicios: Record<string, string>;
  variables: { repo: string; archivo: string; patron: string };
  consumidores: { carpeta: string; extensiones: string[]; excluir: string[] };
  anclas: Record<string, string>;
  gateway: { repo: string; archivo: string; ruta: string; entrada: string };
  proxy: { repo: string; archivo: string; claves: Record<string, string> };
  manuales: ManualContract[];
}

export const DEFAULT_RULES: ResolvedRules = {
  servicios: {},
  variables: { repo: 'environments', archivo: 'ms-<repo>.env', patron: 'URL_MS_(?<servicio>[A-Z0-9_]+)' },
  consumidores: { carpeta: 'src', extensiones: ['.ts', '.js'], excluir: ['*.spec.*', '*.test.*'] },
  anclas: {},
  gateway: { repo: 'gateway', archivo: 'config/gateway.config.yml', ruta: '/api/<servicio>/*', entrada: 'server.js' },
  proxy: { repo: 'front', archivo: 'proxy.conf.js', claves: { '/api': 'gateway', '/files': 'archivo' } },
  manuales: [],
};

export function resolveRules(rules: ContractRules = {}): ResolvedRules {
  return {
    servicios: { ...DEFAULT_RULES.servicios, ...rules.servicios },
    variables: { ...DEFAULT_RULES.variables, ...rules.variables },
    consumidores: { ...DEFAULT_RULES.consumidores, ...rules.consumidores },
    anclas: { ...DEFAULT_RULES.anclas, ...rules.anclas },
    gateway: { ...DEFAULT_RULES.gateway, ...rules.gateway },
    proxy: { ...DEFAULT_RULES.proxy, ...rules.proxy },
    manuales: rules.manuales ?? [],
  };
}

/** The groups of rules that say what the builder reads from the repositories, and the values of each that do. */
const SOURCE_RULES = {
  variables: (rules: ResolvedRules) => [rules.variables.repo, rules.variables.archivo, rules.variables.patron],
  consumidores: (rules: ResolvedRules) => [rules.consumidores.carpeta, rules.consumidores.extensiones, rules.consumidores.excluir],
  gateway: (rules: ResolvedRules) => [rules.gateway.repo, rules.gateway.archivo, rules.gateway.ruta],
  proxy: (rules: ResolvedRules) => [rules.proxy.repo, rules.proxy.archivo, Object.keys(rules.proxy.claves).sort()],
} as const;

/**
 * The groups whose change between `before` and `after` changes what the builder reads (which repository, file,
 * pattern or key): the sources it last reported do not answer for them, its next cycle does. The services, the
 * anchors, the gateway's entry and where each proxy key sends to work with the sources at hand.
 */
export function rulesReadingSources(before: ContractRules = {}, after: ContractRules = {}): Array<keyof typeof SOURCE_RULES> {
  const [old, next] = [resolveRules(before), resolveRules(after)];
  return (Object.keys(SOURCE_RULES) as Array<keyof typeof SOURCE_RULES>).filter(
    (group) => JSON.stringify(SOURCE_RULES[group](old)) !== JSON.stringify(SOURCE_RULES[group](next)),
  );
}

/** `URL_MS_AUTORIZACION_DOCS`'s part → `autorizacion-docs`. */
export function serviceOf(name: string): string {
  return name.toLowerCase().replaceAll('_', '-');
}

/** The expression that finds the variables in a text (every one, with the flag `g`). */
export function variablePattern(rules: ResolvedRules, flags = ''): RegExp {
  return new RegExp(rules.variables.patron, flags);
}

/** A gateway route of the rules as an expression: `/api/<servicio>/*` → `/api/([a-z0-9-]+)/\*`. */
export function routePattern(rules: ResolvedRules): RegExp {
  const [before, after] = rules.gateway.ruta.split('<servicio>') as [string, string];
  const quote = (text: string) => text.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');
  return new RegExp(`${quote(before)}([a-z0-9-]+)${quote(after)}`);
}
