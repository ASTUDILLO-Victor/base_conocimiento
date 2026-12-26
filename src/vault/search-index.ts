import MiniSearch from 'minisearch';
import { linkKey, linkTarget } from '../knowledge/note.ts';
import { isDescribed } from '../knowledge/tables.ts';
import { stripAccents } from '../knowledge/text.ts';
import { INACTIVE_STATES, isIntegrationDraft, type Entry, type EntryType } from '../knowledge/types.ts';
import { confidenceOf, type Confidence } from '../knowledge/verification.ts';

/**
 * How much the text score of a result counts by what backs it (SC-2026-021): a person's verdict lifts it; what was sent
 * back, the catalog loaded in batches and the references sink. A first proposal, to tune with the real queries: changing
 * it does not change the contract.
 */
export const CONFIDENCE_FACTORS: Readonly<Record<Confidence, number>> = {
  verificada: 1.3,
  'sin-verificar': 1,
  devuelta: 0.3,
  catalogo: 0.6,
  referencia: 0.4,
};

/** The most a table counts while nobody has written what it is for: its «Descripción» still says «_Pendiente._». */
export const UNDESCRIBED_TABLE_FACTOR = 0.2;

/** What an entry's text score is multiplied by in a search. */
export function searchFactor(entry: Entry): number {
  const factor = CONFIDENCE_FACTORS[confidenceOf(entry)];
  if (entry.type !== 'tabla') return factor;
  return isDescribed(entry.body) ? factor : Math.min(factor, UNDESCRIBED_TABLE_FACTOR);
}

export interface EntryFilter {
  projects?: ReadonlySet<string> | 'all';
  project?: string;
  types?: EntryType[];
  /** A module: entries of it by `modulo`, and changes that affect it or one of its options. */
  moduleId?: string;
  states?: string[];
  verification?: string;
  tags?: string[];
  updatedSince?: string;
  /** Leaves out what is no longer current: obsolete or archived entries and resolved proposals. */
  activeOnly?: boolean;
  /** Only what a person verified (SC-2026-021). */
  verifiedOnly?: boolean;
  /** Who wrote it first, its `creado_por` (SC-2026-054): a user, without `USR-`. */
  author?: string;
}

export interface SearchHit {
  entry: Entry;
  score: number;
  snippet: string;
}

/** What a search answers (SC-2026-021): its results in order, and how many entries have every term of the query. */
export interface SearchResult {
  hits: SearchHit[];
  total: number;
}

interface IndexedDocument {
  id: string;
  /** The ID again, as searchable text: an agent that has one pastes it. */
  code: string;
  title: string;
  aliases: string;
  tags: string;
  descripcion: string;
  /** Frontmatter an agent searches by: module code, incident, commits, code paths, artefacts, and the columns, schema and prefix of a table. */
  meta: string;
  body: string;
}

const RESOLVED_PROPOSALS = new Set(['aprobada', 'rechazada']);

function normalizeTerm(term: string): string {
  return stripAccents(term).toLowerCase();
}

const tokenize: (text: string) => string[] = MiniSearch.getDefault('tokenize');

/** The distinct terms of a query, as the index reads them. */
function queryTerms(text: string): string[] {
  return [...new Set(tokenize(text).map(normalizeTerm).filter(Boolean))];
}

function rounded(score: number): number {
  return Math.round(score * 100) / 100;
}

/** The frontmatter fields `meta` is made of. */
const META_FIELDS = ['codigo_modulo', 'incidencia', 'commits', 'rutas_codigo', 'artefactos', 'columnas', 'esquema', 'prefijo'];

function stringList(value: unknown): string[] {
  if (Array.isArray(value)) return value.filter((item): item is string => typeof item === 'string');
  return typeof value === 'string' ? [value] : [];
}

function snippetFor(body: string, terms: string[], width = 160): string {
  const flat = body.replace(/\s+/g, ' ').trim();
  const normalized = normalizeTerm(flat);
  const position = terms
    .map((term) => normalized.indexOf(term))
    .filter((index) => index >= 0)
    .sort((a, b) => a - b)[0];
  const start = Math.max(0, (position ?? 0) - width / 2);
  const text = flat.slice(start, start + width);
  return `${start > 0 ? '…' : ''}${text}${start + width < flat.length ? '…' : ''}`;
}

/** In-memory index rebuilt from the vault files: full-text search, metadata filters and the link graph. */
export class KnowledgeIndex {
  private entries = new Map<string, Entry>();
  private paths = new Map<string, string[]>();
  private names = new Map<string, string>();
  private incomingLinks = new Map<string, Set<string>>();
  private fullText = KnowledgeIndex.createSearch();
  /** Inside `batch()`: the links are rebuilt once, at its end (SC-2026-041). */
  private batching = 0;
  private linksStale = false;
  /** How many times the links were rebuilt and how many excerpts were made: what a test of the cost looks at. */
  readonly stats = { relinks: 0, snippets: 0 };

  private static createSearch(): MiniSearch<IndexedDocument> {
    return new MiniSearch<IndexedDocument>({
      fields: ['code', 'title', 'aliases', 'tags', 'descripcion', 'meta', 'body'],
      storeFields: [],
      processTerm: normalizeTerm,
      searchOptions: { boost: { code: 5, title: 4, aliases: 3, tags: 2, descripcion: 2, meta: 2 }, prefix: true, fuzzy: 0.2, combineWith: 'OR' },
    });
  }

  rebuild(entries: Entry[]): void {
    this.entries.clear();
    this.paths.clear();
    this.names.clear();
    this.incomingLinks.clear();
    this.fullText = KnowledgeIndex.createSearch();
    for (const entry of entries) this.store(entry);
    this.relinkAll();
  }

  upsert(entry: Entry): void {
    const previous = this.entries.get(entry.id);
    if (previous && previous.path !== entry.path) this.forgetPath(entry.id, previous.path);
    this.store(entry);
    this.relink();
  }

  /**
   * Many notes changed at once (an import of the map of the database writes hundreds): `work` upserts and removes, and
   * the links are rebuilt once at the end instead of after each one (SC-2026-041). Reads inside `work` see the links
   * of before.
   */
  batch<T>(work: () => T): T {
    this.batching++;
    let result: T;
    try {
      result = work();
    } catch (error) {
      this.endBatch();
      throw error;
    }
    // Work that reads the disk between its writes ends when its promise settles.
    if (result instanceof Promise) return result.finally(() => this.endBatch()) as T;
    this.endBatch();
    return result;
  }

  private endBatch(): void {
    this.batching--;
    if (!this.batching && this.linksStale) {
      this.linksStale = false;
      this.relinkAll();
    }
  }

  private relink(): void {
    if (this.batching) this.linksStale = true;
    else this.relinkAll();
  }

  remove(id: string): void {
    const entry = this.entries.get(id);
    if (!entry) return;
    this.forgetPath(id, entry.path);
    this.entries.delete(id);
    if (this.fullText.has(id)) this.fullText.discard(id);
    this.relink();
  }

  removePath(relativePath: string): void {
    const entry = [...this.entries.values()].find((candidate) => candidate.path === relativePath);
    if (entry) this.remove(entry.id);
  }

  private store(entry: Entry): void {
    const known = this.paths.get(entry.id) ?? [];
    if (!known.includes(entry.path)) this.paths.set(entry.id, [...known, entry.path]);
    this.entries.set(entry.id, entry);
    this.names.set(entry.id.toLowerCase(), entry.id);
    this.names.set(linkKey(entry.path), entry.id);
    const { frontmatter } = entry;
    const document: IndexedDocument = {
      id: entry.id,
      code: entry.id,
      title: entry.title,
      aliases: stringList(frontmatter['aliases']).join(' '),
      tags: stringList(frontmatter['tags']).join(' '),
      descripcion: typeof frontmatter['descripcion'] === 'string' ? frontmatter['descripcion'] : '',
      meta: META_FIELDS.flatMap((field) => stringList(frontmatter[field])).join(' '),
      body: entry.body,
    };
    if (this.fullText.has(entry.id)) this.fullText.replace(document);
    else this.fullText.add(document);
  }

  private forgetPath(id: string, relativePath: string): void {
    const remaining = (this.paths.get(id) ?? []).filter((candidate) => candidate !== relativePath);
    if (remaining.length) this.paths.set(id, remaining);
    else this.paths.delete(id);
    this.names.delete(linkKey(relativePath));
  }

  private relinkAll(): void {
    this.stats.relinks++;
    this.incomingLinks.clear();
    for (const entry of this.entries.values()) {
      for (const target of this.outgoing(entry.id)) {
        const set = this.incomingLinks.get(target) ?? new Set<string>();
        set.add(entry.id);
        this.incomingLinks.set(target, set);
      }
    }
  }

  get(id: string): Entry | undefined {
    return this.entries.get(id);
  }

  all(): Entry[] {
    return [...this.entries.values()];
  }

  size(): number {
    return this.entries.size;
  }

  /** IDs that appear in more than one file. */
  duplicates(): Array<{ id: string; paths: string[] }> {
    return [...this.paths.entries()].filter(([, paths]) => paths.length > 1).map(([id, paths]) => ({ id, paths }));
  }

  resolveLink(target: string): string | undefined {
    return this.names.get(linkKey(target));
  }

  outgoing(id: string): string[] {
    const entry = this.entries.get(id);
    if (!entry) return [];
    const targets = entry.links.map((link) => this.resolveLink(link)).filter((target): target is string => !!target && target !== id);
    return [...new Set(targets)];
  }

  incoming(id: string): string[] {
    return [...(this.incomingLinks.get(id) ?? [])];
  }

  brokenLinks(id: string): string[] {
    const entry = this.entries.get(id);
    return entry ? entry.links.filter((link) => !this.resolveLink(link)) : [];
  }

  projectEntry(code: string): Entry | undefined {
    return this.entries.get(`PRY-${code}`);
  }

  /** The module an entry belongs to, as an ID. */
  private moduleOf(entry: Entry | undefined): string | undefined {
    const link = entry?.moduleId;
    return link ? this.resolveLink(link) : undefined;
  }

  /** Of the module by `modulo`, or a change that affects the module or one of its options. */
  private belongsToModule(entry: Entry, moduleId: string): boolean {
    if (this.moduleOf(entry) === moduleId) return true;
    return stringList(entry.frontmatter['afecta']).some((link) => {
      const target = this.resolveLink(linkTarget(link) ?? link);
      return target !== undefined && (target === moduleId || this.moduleOf(this.entries.get(target)) === moduleId);
    });
  }

  private isActive(entry: Entry): boolean {
    const state = entry.frontmatter['estado'];
    const proposal = entry.frontmatter['estado_propuesta'];
    return (
      !(typeof state === 'string' && INACTIVE_STATES.has(state)) &&
      !(typeof proposal === 'string' && RESOLVED_PROPOSALS.has(proposal)) &&
      !isIntegrationDraft(entry.frontmatter)
    );
  }

  matches(entry: Entry, filter: EntryFilter): boolean {
    if (filter.projects && filter.projects !== 'all' && !(entry.projectCode && filter.projects.has(entry.projectCode))) return false;
    if (filter.project && entry.projectCode !== filter.project) return false;
    if (filter.types?.length && !filter.types.includes(entry.type)) return false;
    if (filter.moduleId && !this.belongsToModule(entry, this.resolveLink(filter.moduleId) ?? filter.moduleId)) return false;
    if (filter.activeOnly && !this.isActive(entry)) return false;
    if (filter.states?.length) {
      const states = [
        entry.frontmatter['estado'],
        entry.frontmatter['estado_cambio'],
        entry.frontmatter['estado_decision'],
        entry.frontmatter['estado_propuesta'],
      ];
      if (!states.some((state) => typeof state === 'string' && filter.states!.includes(state))) return false;
    }
    if (filter.verification && entry.frontmatter['verificacion'] !== filter.verification) return false;
    if (filter.verifiedOnly && confidenceOf(entry) !== 'verificada') return false;
    if (filter.tags?.length) {
      const tags = stringList(entry.frontmatter['tags']);
      if (!filter.tags.every((tag) => tags.includes(tag))) return false;
    }
    if (filter.updatedSince && !(entry.updated && entry.updated >= filter.updatedSince)) return false;
    if (filter.author !== undefined && linkTarget(entry.frontmatter['creado_por']) !== `USR-${filter.author}`) return false;
    return true;
  }

  list(filter: EntryFilter): Entry[] {
    return this.all()
      .filter((entry) => this.matches(entry, filter))
      .sort((a, b) => (b.updated ?? '').localeCompare(a.updated ?? '') || a.id.localeCompare(b.id));
  }

  /**
   * The entries that match `text`, with their text score and how many terms of the query each one has; without the
   * excerpt, which is made only for the ones a page shows (SC-2026-041).
   */
  private matching(text: string, filter: EntryFilter): Array<{ entry: Entry; score: number; terms: number }> {
    return this.fullText.search(text, { filter: (result) => this.matches(this.entries.get(String(result.id))!, filter) }).map((result) => ({
      entry: this.entries.get(String(result.id))!,
      score: result.score,
      terms: result.queryTerms.length,
    }));
  }

  /**
   * The hit of `entry`, with its excerpt around the words of `text` made the first time it is read: the service cuts the
   * page after the search, and only the hits of the page are read (SC-2026-041).
   */
  private hit(entry: Entry, score: number, text: string): SearchHit {
    const stats = this.stats;
    let snippet: string | undefined;
    return {
      entry,
      score: rounded(score),
      get snippet() {
        if (snippet === undefined) {
          stats.snippets++;
          snippet = snippetFor(entry.body, text.split(/\s+/).filter(Boolean).map(normalizeTerm));
        }
        return snippet;
      },
    };
  }

  /** The entries that match `text`, in order of their text score alone: what a new title is compared against. */
  query(text: string, filter: EntryFilter): SearchHit[] {
    return this.matching(text, filter).map(({ entry, score }) => this.hit(entry, score, text));
  }

  /**
   * A search as agents and the panel get it (SC-2026-021). First the entries with every term of the query; when they
   * are fewer than `limit`, the page is completed with those that have most of them, and the rest are left out. Within
   * each group, the text score times `searchFactor`: a verified fix comes before a pending one, and both before a table
   * nobody described. `total` counts the entries with every term.
   */
  search(text: string, filter: EntryFilter, limit: number): SearchResult {
    const wanted = queryTerms(text).length;
    const ranked = this.matching(text, filter)
      .map(({ entry, score, terms }) => ({ entry, score: score * searchFactor(entry), terms }))
      .sort((a, b) => b.score - a.score || a.entry.id.localeCompare(b.entry.id));
    const complete = ranked.filter(({ terms }) => terms === wanted);
    const most = ranked.filter(({ terms }) => terms < wanted && terms * 2 > wanted);
    const shown = complete.length >= limit ? complete : [...complete, ...most.slice(0, limit - complete.length)];
    return { hits: shown.map(({ entry, score }) => this.hit(entry, score, text)), total: complete.length };
  }
}
