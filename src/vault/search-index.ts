import MiniSearch from 'minisearch';
import { linkTarget } from '../knowledge/note.ts';
import type { Entry, EntryType } from '../knowledge/types.ts';

export interface EntryFilter {
  projects?: ReadonlySet<string> | 'all';
  project?: string;
  types?: EntryType[];
  moduleId?: string;
  states?: string[];
  verification?: string;
  tags?: string[];
  updatedSince?: string;
}

export interface SearchHit {
  entry: Entry;
  score: number;
  snippet: string;
}

interface IndexedDocument {
  id: string;
  title: string;
  aliases: string;
  tags: string;
  body: string;
}

function normalizeTerm(term: string): string {
  return term
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();
}

function stringList(value: unknown): string[] {
  if (Array.isArray(value)) return value.filter((item): item is string => typeof item === 'string');
  return typeof value === 'string' ? [value] : [];
}

function snippetFor(body: string, terms: string[], width = 160): string {
  const flat = body.replace(/\s+/g, ' ').trim();
  const normalized = normalizeTerm(flat);
  const position = terms.map((term) => normalized.indexOf(term)).filter((index) => index >= 0).sort((a, b) => a - b)[0];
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
      fields: ['title', 'aliases', 'tags', 'body'],
      storeFields: [],
      processTerm: normalizeTerm,
      searchOptions: { boost: { title: 4, aliases: 3, tags: 2 }, prefix: true, fuzzy: 0.2, combineWith: 'OR' },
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
    this.names.set(entry.path.split('/').pop()!.replace(/\.md$/, '').toLowerCase(), entry.id);
    const document: IndexedDocument = {
      id: entry.id,
      title: entry.title,
      aliases: stringList(entry.frontmatter['aliases']).join(' '),
      tags: stringList(entry.frontmatter['tags']).join(' '),
      body: entry.body,
    };
    if (this.search.has(entry.id)) this.search.replace(document);
    else this.search.add(document);
  }

  private forgetPath(id: string, relativePath: string): void {
    const remaining = (this.paths.get(id) ?? []).filter((candidate) => candidate !== relativePath);
    if (remaining.length) this.paths.set(id, remaining);
    else this.paths.delete(id);
    this.names.delete(relativePath.split('/').pop()!.replace(/\.md$/, '').toLowerCase());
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
    const name = target.split('/').pop()!.replace(/\.md$/, '').toLowerCase();
    return this.names.get(name);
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

  matches(entry: Entry, filter: EntryFilter): boolean {
    if (filter.projects && filter.projects !== 'all' && !(entry.projectCode && filter.projects.has(entry.projectCode))) return false;
    if (filter.project && entry.projectCode !== filter.project) return false;
    if (filter.types?.length && !filter.types.includes(entry.type)) return false;
    if (filter.moduleId && entry.moduleId !== filter.moduleId && linkTarget(entry.frontmatter['modulo']) !== filter.moduleId) return false;
    if (filter.states?.length) {
      const states = [entry.frontmatter['estado'], entry.frontmatter['estado_cambio'], entry.frontmatter['estado_decision'], entry.frontmatter['estado_propuesta']];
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
    return this.search
      .search(text, { filter: (result) => this.matches(this.entries.get(String(result.id))!, filter) })
      .map((result) => {
        const entry = this.entries.get(String(result.id))!;
        return { entry, score: Math.round(result.score * 100) / 100, snippet: snippetFor(entry.body, terms) };
      });
  }
}
