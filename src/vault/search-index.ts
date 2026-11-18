import MiniSearch from 'minisearch';
import { linkKey, linkTarget } from '../knowledge/note.ts';
import { stripAccents } from '../knowledge/text.ts';
import { INACTIVE_STATES, type Entry, type EntryType } from '../knowledge/types.ts';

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
}

export interface SearchHit {
  entry: Entry;
  score: number;
  snippet: string;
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
  private search = KnowledgeIndex.createSearch();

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
    this.search = KnowledgeIndex.createSearch();
    for (const entry of entries) this.store(entry);
    this.relinkAll();
  }

  upsert(entry: Entry): void {
    const previous = this.entries.get(entry.id);
    if (previous && previous.path !== entry.path) this.forgetPath(entry.id, previous.path);
    this.store(entry);
    this.relinkAll();
  }

  remove(id: string): void {
    const entry = this.entries.get(id);
    if (!entry) return;
    this.forgetPath(id, entry.path);
    this.entries.delete(id);
    if (this.search.has(id)) this.search.discard(id);
    this.relinkAll();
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
    if (this.search.has(entry.id)) this.search.replace(document);
    else this.search.add(document);
  }

  private forgetPath(id: string, relativePath: string): void {
    const remaining = (this.paths.get(id) ?? []).filter((candidate) => candidate !== relativePath);
    if (remaining.length) this.paths.set(id, remaining);
    else this.paths.delete(id);
    this.names.delete(linkKey(relativePath));
  }

  private relinkAll(): void {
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
    return !(typeof state === 'string' && INACTIVE_STATES.has(state)) && !(typeof proposal === 'string' && RESOLVED_PROPOSALS.has(proposal));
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
    if (filter.tags?.length) {
      const tags = stringList(entry.frontmatter['tags']);
      if (!filter.tags.every((tag) => tags.includes(tag))) return false;
    }
    if (filter.updatedSince && !(entry.updated && entry.updated >= filter.updatedSince)) return false;
    return true;
  }

  list(filter: EntryFilter): Entry[] {
    return this.all()
      .filter((entry) => this.matches(entry, filter))
      .sort((a, b) => (b.updated ?? '').localeCompare(a.updated ?? '') || a.id.localeCompare(b.id));
  }

  query(text: string, filter: EntryFilter): SearchHit[] {
    const terms = text.split(/\s+/).filter(Boolean).map(normalizeTerm);
    return this.search.search(text, { filter: (result) => this.matches(this.entries.get(String(result.id))!, filter) }).map((result) => {
      const entry = this.entries.get(String(result.id))!;
      return { entry, score: Math.round(result.score * 100) / 100, snippet: snippetFor(entry.body, terms) };
    });
  }
}
