import type { Actor } from '../access/roles.ts';
import { stripAccents } from '../knowledge/text.ts';
import { INACTIVE_STATES, type Entry, type EntryType } from '../knowledge/types.ts';
import type { EntryFilter } from '../vault/search-index.ts';
import type { ServiceContext } from './context.ts';

/**
 * The entries a new one may repeat (SC-2026-035). By the **title** as always, within its project and its type; and a
 * fix or a functionality also by the **number** of its Redmine incident and by the **commits** they share, among the
 * fixes and functionalities of its project and of the projects of its family (ASM and BVG share code), only those the
 * writer sees.
 */

export const SIMILAR_MOTIVES = ['titulo', 'incidencia', 'commits'] as const;
export type SimilarMotive = (typeof SIMILAR_MOTIVES)[number];

export interface SimilarEntry {
  id: string;
  titulo: string;
  /** How alike the titles are, from 0 to 1. */
  similitud: number;
  proyecto?: string;
  /** How far the candidate got: its state of change or decision, or its state. */
  estado?: string;
  /** Why it looks like the same thing; empty for a title only somewhat alike, listed but not stopping the creation. */
  motivos: SimilarMotive[];
}

/** From this likeness on, a title alone stops the creation. */
export const SIMILAR_TITLE = 0.6;
/** The types compared by incident and commits: the changes, which carry both. */
const CHANGE_TYPES: readonly EntryType[] = ['fix', 'funcionalidad'];
/** A commit is named by 7 characters or more: a shorter prefix says nothing. */
const MIN_SHA = 7;
const STOPWORDS = new Set(['de', 'la', 'el', 'en', 'y', 'a', 'los', 'las', 'del', 'al', 'por', 'para', 'con', 'un', 'una', 'que', 'se', 'su', 'sin', 'the']);

export function titleTokens(text: string): Set<string> {
  return new Set(
    stripAccents(text)
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((token) => token.length > 2 && !STOPWORDS.has(token)),
  );
}

export function jaccard(a: Set<string>, b: Set<string>): number {
  if (!a.size || !b.size) return 0;
  const shared = [...a].filter((token) => b.has(token)).length;
  return shared / (a.size + b.size - shared);
}

function likeness(wanted: Set<string>, title: string): number {
  return Math.round(jaccard(wanted, titleTokens(title)) * 100) / 100;
}

/**
 * The numbers of the incidents an entry names, however written: «Rm-27259», «rm 26602», «Redmine 26487», «26556».
 * «pendiente (…)» names none.
 */
export function incidentNumbers(value: unknown): Set<string> {
  const text = typeof value === 'number' ? String(value) : typeof value === 'string' ? value : '';
  return new Set((text.match(/\d{3,7}/g) ?? []).map((digits) => digits.replace(/^0+/, '')).filter(Boolean));
}

/** The commits of an entry, in lower case, without the ones too short to name anything. */
export function commitsOf(value: unknown): string[] {
  const list = Array.isArray(value) ? value : [value];
  return list
    .filter((sha): sha is string => typeof sha === 'string')
    .map((sha) => sha.trim().toLowerCase())
    .filter((sha) => sha.length >= MIN_SHA);
}

/** The commits two lists share: a short SHA and a long one name the same commit when one starts the other. */
export function sharedCommits(a: readonly string[], b: readonly string[]): string[] {
  return a.filter((one) => b.some((other) => one.startsWith(other) || other.startsWith(one)));
}

function stateOf(entry: Entry): string | undefined {
  const state = entry.frontmatter['estado_cambio'] ?? entry.frontmatter['estado_decision'] ?? entry.frontmatter['estado'];
  return typeof state === 'string' ? state : undefined;
}

function candidate(entry: Entry, similitud: number, motivos: SimilarMotive[]): SimilarEntry {
  const estado = stateOf(entry);
  return {
    id: entry.id,
    titulo: entry.title,
    similitud,
    ...(entry.projectCode ? { proyecto: entry.projectCode } : {}),
    ...(estado ? { estado } : {}),
    motivos,
  };
}

/**
 * The five entries with the closest titles among the first results of a search by the title: what `validate_entry`
 * shows and what a creation compares first.
 */
export function similarByTitle(ctx: ServiceContext, title: string, filter: EntryFilter): SimilarEntry[] {
  const wanted = titleTokens(title);
  return ctx.deps.index
    .query(title, filter)
    .slice(0, 10)
    .map((hit) => {
      const similitud = likeness(wanted, hit.entry.title);
      return candidate(hit.entry, similitud, similitud >= SIMILAR_TITLE ? ['titulo'] : []);
    })
    .sort((a, b) => b.similitud - a.similitud)
    .slice(0, 5);
}

/** The projects compared with one: those of its family the actor sees, or itself alone without a family (ADR-022). */
export function siblingProjects(ctx: ServiceContext, actor: Pick<Actor, 'projects'>, code: string): Set<string> {
  const family = ctx.deps.index.projectEntry(code)?.frontmatter['familia'];
  if (typeof family !== 'string' || !family) return new Set([code]);
  const codes = ctx.deps.index
    .list({ types: ['proyecto'], projects: actor.projects })
    .filter((project) => project.frontmatter['familia'] === family && project.projectCode)
    .map((project) => project.projectCode!);
  return new Set([code, ...codes]);
}

export interface SimilarProbe {
  title: string;
  type: EntryType;
  project: string;
  incidencia?: unknown;
  commits?: unknown;
}

/**
 * What a new entry may repeat: the closest titles of its project and type, and, for a change, the current fixes and
 * functionalities of its family that name the same incident or share a commit. The ones that stop the creation (with
 * a motive) go first; at most ten.
 */
export function similarEntries(ctx: ServiceContext, actor: Pick<Actor, 'projects'>, probe: SimilarProbe): SimilarEntry[] {
  const found = new Map<string, SimilarEntry>(
    similarByTitle(ctx, probe.title, { projects: actor.projects, project: probe.project, types: [probe.type] }).map((one) => [one.id, one]),
  );
  if (CHANGE_TYPES.includes(probe.type)) {
    const incidents = incidentNumbers(probe.incidencia);
    const commits = commitsOf(probe.commits);
    if (incidents.size || commits.length) {
      const wanted = titleTokens(probe.title);
      // The family as the writer sees it: a sibling it cannot read gives no candidate (its titles would leak).
      const changes = ctx.deps.index.list({ projects: siblingProjects(ctx, actor, probe.project), types: [...CHANGE_TYPES], activeOnly: true });
      for (const entry of changes) {
        const motivos: SimilarMotive[] = [];
        if ([...incidentNumbers(entry.frontmatter['incidencia'])].some((number) => incidents.has(number))) motivos.push('incidencia');
        if (sharedCommits(commits, commitsOf(entry.frontmatter['commits'])).length) motivos.push('commits');
        if (!motivos.length) continue;
        const known = found.get(entry.id);
        found.set(
          entry.id,
          known ? { ...known, motivos: [...new Set([...known.motivos, ...motivos])] } : candidate(entry, likeness(wanted, entry.title), motivos),
        );
      }
    }
  }
  return [...found.values()]
    .sort((a, b) => Number(b.motivos.length > 0) - Number(a.motivos.length > 0) || b.similitud - a.similitud || a.id.localeCompare(b.id))
    .slice(0, 10);
}

/** Two changes that look like one (SC-2026-035): what Salud lists, with what they share. */
export interface LookAlike {
  a: string;
  b: string;
  motivos: Array<'incidencia' | 'commits'>;
  /** The incident numbers both name. */
  incidencia?: string[];
  /** The commits both name, as the first one writes them. */
  commits?: string[];
}

/** What two changes share: the incident numbers and the commits, either may be empty. */
function shared(a: Entry, b: Entry): { incidencia: string[]; commits: string[] } {
  const numbers = incidentNumbers(b.frontmatter['incidencia']);
  return {
    incidencia: [...incidentNumbers(a.frontmatter['incidencia'])].filter((number) => numbers.has(number)),
    commits: sharedCommits(commitsOf(a.frontmatter['commits']), commitsOf(b.frontmatter['commits'])),
  };
}

/** Whether either of two entries names the other, in any field or in its body: then someone already related them. */
export function nameEachOther(ctx: ServiceContext, a: string, b: string): boolean {
  return ctx.deps.index.outgoing(a).includes(b) || ctx.deps.index.outgoing(b).includes(a);
}

/** The pair two changes make, if they look like one and neither names the other. */
export function lookAlike(ctx: ServiceContext, first: Entry, second: Entry): LookAlike | undefined {
  const [a, b] = first.id < second.id ? [first, second] : [second, first];
  const { incidencia, commits } = shared(a, b);
  if (!incidencia.length && !commits.length) return undefined;
  if (nameEachOther(ctx, a.id, b.id)) return undefined;
  return {
    a: a.id,
    b: b.id,
    motivos: [...(incidencia.length ? (['incidencia'] as const) : []), ...(commits.length ? (['commits'] as const) : [])],
    ...(incidencia.length ? { incidencia } : {}),
    ...(commits.length ? { commits } : {}),
  };
}

/** Whether an entry is a change still in force, the kind Salud compares. */
export function isCurrentChange(entry: Entry): boolean {
  return CHANGE_TYPES.includes(entry.type) && !INACTIVE_STATES.has(String(entry.frontmatter['estado']));
}

/**
 * «Entradas que se parecen» of Salud (SC-2026-035): the current fixes and functionalities of one family (or of one
 * project without a family) that name the same incident or share a commit, and that neither names the other.
 * Compared by bucket (an incident number, the first 7 characters of a commit), not every pair against every pair.
 */
export function lookAlikes(ctx: ServiceContext, entries: readonly Entry[]): LookAlike[] {
  const familyOf = new Map<string, string>();
  for (const project of entries.filter((entry) => entry.type === 'proyecto' && entry.projectCode)) {
    const family = project.frontmatter['familia'];
    familyOf.set(project.projectCode!, typeof family === 'string' && family ? `familia:${family}` : `proyecto:${project.projectCode}`);
  }
  const buckets = new Map<string, Entry[]>();
  for (const entry of entries.filter(isCurrentChange)) {
    const group = familyOf.get(entry.projectCode ?? '') ?? `proyecto:${entry.projectCode ?? ''}`;
    const keys = [
      ...[...incidentNumbers(entry.frontmatter['incidencia'])].map((number) => `${group}|rm|${number}`),
      ...commitsOf(entry.frontmatter['commits']).map((sha) => `${group}|sha|${sha.slice(0, MIN_SHA)}`),
    ];
    for (const key of new Set(keys)) buckets.set(key, [...(buckets.get(key) ?? []), entry]);
  }
  const pairs = new Map<string, LookAlike>();
  for (const members of buckets.values()) {
    for (let i = 0; i < members.length; i++) {
      for (let j = i + 1; j < members.length; j++) {
        const pair = lookAlike(ctx, members[i]!, members[j]!);
        if (pair) pairs.set(`${pair.a}|${pair.b}`, pair);
      }
    }
  }
  return [...pairs.values()].sort((x, y) => x.a.localeCompare(y.a) || x.b.localeCompare(y.b));
}
