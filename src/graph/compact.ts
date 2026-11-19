import { scanSecrets } from '../knowledge/secrets.ts';

/**
 * A code graph as the server keeps it (ADR-025): the `graph.json` graphify writes (node-link: `nodes`,
 * `links`), checked and turned into parallel arrays. Repeated strings (files, relations, kinds) are
 * stored once and named by their position; -1 means none. Several times smaller than the JSON, and
 * what the queries read.
 */

export const COMPACT_VERSION = 1;

export const OMITTED_TEXT = '(omitido: parecía un secreto)';

/** Longest label or path kept: a longer one is cut, it is not a symbol name. */
const MAX_TEXT = 500;

/** Edges pointing at missing nodes a repository graph tolerates before it is taken for something else. */
const MAX_DANGLING_SHARE = 0.5;

export interface CompactGraph {
  version: typeof COMPACT_VERSION;
  files: string[];
  kinds: string[];
  relations: string[];
  confidences: string[];
  contexts: string[];
  nodes: {
    id: string[];
    label: string[];
    file: number[];
    line: string[];
    kind: number[];
    community: number[];
  };
  /** Community number → name, as graphify named it; in the order they first appear. */
  communities: Array<[number, string]>;
  /** Nodes an overlay points at that live in another graph: they join it in the union of the project. */
  external: number[];
  /** Only in memory, on the union of a project's graphs: ids are `<repo>::<id>`, and answers name each node's repository. */
  union?: true;
  edges: {
    source: number[];
    target: number[];
    relation: number[];
    confidence: number[];
    context: number[];
    file: number[];
    line: string[];
  };
}

export interface CompactReport {
  /** The commit graphify built it from (`built_at_commit`), when it says. */
  builtAtCommit?: string;
  /** Edges dropped because one end is not in the graph. */
  dangling: number;
  /** Nodes whose label, id or file looked like a secret: their text was replaced. */
  omitted: number;
}

export class GraphFormatError extends Error {
  readonly problems: string[];
  constructor(problems: string[]) {
    super(`no es un grafo de graphify: ${problems.slice(0, 10).join('; ')}`);
    this.name = 'GraphFormatError';
    this.problems = problems;
  }
}

/** Strings stored once, named by their position. */
export class Table {
  readonly values: string[] = [];
  readonly #index = new Map<string, number>();
  of(value: unknown): number {
    if (typeof value !== 'string' || value === '') return -1;
    const text = cut(value);
    let position = this.#index.get(text);
    if (position === undefined) {
      position = this.values.push(text) - 1;
      this.#index.set(text, position);
    }
    return position;
  }
}

function cut(text: string): string {
  return text.length > MAX_TEXT ? text.slice(0, MAX_TEXT) : text;
}

function textOf(value: unknown): string {
  return typeof value === 'string' ? cut(value) : '';
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

const looksSecret = (text: string) => text !== '' && scanSecrets(text).length > 0;

/**
 * The graph in `raw`, checked and compacted. A repository graph must have nodes, and an edge to a node it
 * does not have is dropped (counted); if most are like that, it is not a graph of this repository. An
 * overlay (the contracts between repositories) may have no nodes of its own: the ends it names that are
 * not in it become external nodes, to be joined with the graph they belong to.
 */
export function compactGraph(raw: unknown, options: { overlay: boolean }): { graph: CompactGraph; report: CompactReport } {
  if (!isRecord(raw)) throw new GraphFormatError(['debe ser un objeto JSON']);
  const nodes = raw['nodes'];
  const edges = raw['links'] ?? raw['edges'];
  const problems: string[] = [];
  if (!Array.isArray(nodes)) problems.push('falta la lista "nodes"');
  else if (nodes.length === 0 && !options.overlay) problems.push('"nodes" está vacía');
  if (!Array.isArray(edges)) problems.push('falta la lista "links"');
  if (problems.length) throw new GraphFormatError(problems);

  const files = new Table();
  const kinds = new Table();
  const relations = new Table();
  const confidences = new Table();
  const contexts = new Table();
  const graph: CompactGraph = {
    version: COMPACT_VERSION,
    files: files.values,
    kinds: kinds.values,
    relations: relations.values,
    confidences: confidences.values,
    contexts: contexts.values,
    nodes: { id: [], label: [], file: [], line: [], kind: [], community: [] },
    communities: [],
    external: [],
    edges: { source: [], target: [], relation: [], confidence: [], context: [], file: [], line: [] },
  };
  const positions = new Map<string, number>();
  const communityNames = new Map<number, string>();
  let omitted = 0;

  /** Adds a node under the id the edges name it by, which is the one it came with even when its text is omitted. */
  const addNode = (id: string, shown: string, label: string, file: number, line: string, kind: number, community: number): number => {
    const position = graph.nodes.id.push(shown) - 1;
    graph.nodes.label.push(label);
    graph.nodes.file.push(file);
    graph.nodes.line.push(line);
    graph.nodes.kind.push(kind);
    graph.nodes.community.push(community);
    positions.set(id, position);
    return position;
  };

  (nodes as unknown[]).forEach((node, index) => {
    if (problems.length >= 10) return;
    if (!isRecord(node) || typeof node['id'] !== 'string' || node['id'] === '') {
      problems.push(`nodes.${index}: sin "id" de texto`);
      return;
    }
    const id = cut(node['id']);
    if (positions.has(id)) {
      problems.push(`nodes.${index}: el id ${id} se repite`);
      return;
    }
    const label = textOf(node['label']) || id;
    const sourceFile = textOf(node['source_file']);
    const secret = looksSecret(id) || looksSecret(label) || looksSecret(sourceFile);
    if (secret) omitted += 1;
    const community = Number.isInteger(node['community']) ? (node['community'] as number) : -1;
    const name = textOf(node['community_name']);
    if (community >= 0 && !communityNames.has(community)) communityNames.set(community, name);
    addNode(
      id,
      secret ? `omitido-${index}` : id,
      secret ? OMITTED_TEXT : label,
      secret ? -1 : files.of(sourceFile),
      textOf(node['source_location']),
      kinds.of(node['file_type']),
      community,
    );
  });
  if (problems.length) throw new GraphFormatError(problems);

  const endOf = (id: string): number | undefined => {
    const known = positions.get(id);
    if (known !== undefined || !options.overlay) return known;
    const label = id.includes('::') ? id.slice(id.indexOf('::') + 2) : id;
    const position = addNode(id, id, label, -1, '', -1, -1);
    graph.external.push(position);
    return position;
  };

  let dangling = 0;
  (edges as unknown[]).forEach((edge, index) => {
    if (problems.length >= 10) return;
    if (!isRecord(edge) || typeof edge['source'] !== 'string' || typeof edge['target'] !== 'string') {
      problems.push(`links.${index}: sin "source" y "target" de texto`);
      return;
    }
    const source = endOf(cut(edge['source']));
    const target = endOf(cut(edge['target']));
    if (source === undefined || target === undefined) {
      dangling += 1;
      return;
    }
    graph.edges.source.push(source);
    graph.edges.target.push(target);
    graph.edges.relation.push(relations.of(edge['relation']));
    graph.edges.confidence.push(confidences.of(edge['confidence']));
    graph.edges.context.push(contexts.of(edge['context']));
    const sourceFile = textOf(edge['source_file']);
    graph.edges.file.push(looksSecret(sourceFile) ? -1 : files.of(sourceFile));
    graph.edges.line.push(textOf(edge['source_location']));
  });
  if (problems.length) throw new GraphFormatError(problems);
  const total = (edges as unknown[]).length;
  if (total > 0 && dangling / total > MAX_DANGLING_SHARE) {
    throw new GraphFormatError([`${dangling} de ${total} aristas apuntan a nodos que no están en el grafo`]);
  }
  if (options.overlay && graph.edges.source.length === 0) throw new GraphFormatError(['la capa de contratos no tiene aristas']);

  graph.communities = [...communityNames];
  const commit = raw['built_at_commit'];
  return {
    graph,
    report: { ...(typeof commit === 'string' && commit ? { builtAtCommit: commit } : {}), dangling, omitted },
  };
}
