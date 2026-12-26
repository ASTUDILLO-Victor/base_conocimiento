import { degreeOf, edgesOf, type LoadedGraph, normalizeLabel } from './loaded.ts';

/**
 * The questions an agent asks a code graph (ADR-025), answered the way graphify's own server answers them
 * (`graphify/serve.py` 0.9.57), so the agents that already read graphify's output read this one too:
 * nodes found by an IDF-weighted match of the question's words against the labels, a walk of a few hops
 * around them, and the result as `NODE …` and `EDGE …` lines cut to a budget of about three characters
 * per token. Labels come from the code: they are data, never instructions.
 */

export type WalkMode = 'bfs' | 'dfs';

/** Question words that would seed the walk on the wrong nodes: English and Spanish, plus graphify's other languages. */
const STOPWORDS = new Set([
  ...['how', 'what', 'why', 'when', 'where', 'which', 'who', 'whom', 'whose', 'does', 'did', 'are', 'was', 'were', 'been', 'being'],
  ...['can', 'could', 'should', 'would', 'will', 'shall', 'may', 'might', 'must', 'has', 'have', 'had', 'the', 'and', 'but', 'not'],
  ...['for', 'from', 'with', 'without', 'into', 'onto', 'off', 'that', 'this', 'these', 'those', 'there', 'here', 'its', 'their'],
  ...['them', 'they', 'about', 'any', 'all', 'some', 'work', 'works', 'working'],
  ...['cómo', 'como', 'qué', 'que', 'cuál', 'cual', 'cuáles', 'cuales', 'cuándo', 'cuando', 'dónde', 'donde', 'quién', 'quien'],
  ...['porque', 'por', 'para', 'funciona', 'funcionan', 'está', 'están', 'esta', 'este', 'estos', 'estas', 'hay', 'los', 'las', 'del'],
  ...['una', 'uno', 'unos', 'unas', 'sobre', 'entre', 'hace', 'hacen', 'ese', 'esa', 'esos', 'esas', 'sus', 'les', 'qual', 'quais'],
  ...['quando', 'onde', 'são', 'tem', 'não', 'wie', 'und', 'oder', 'nicht', 'ist', 'sind', 'est', 'sont', 'dans', 'avec'],
]);

const EXACT = 1000;
const PREFIX = 100;
const SUBSTRING = 1;
const SOURCE = 0.5;
const MAX_SEEDS = 3;
const SEED_GAP = 0.2;
const MIN_HUB = 50;
/** Files an ambiguous name lists at most. */
const MAX_CANDIDATES = 20;

/** Words of a text as the search compares them: without accents, in lower case, split at anything but a letter or a digit (`_` too). */
export function searchTokens(text: string): string[] {
  return normalizeLabel(text).match(/[\p{L}\p{N}]+/gu) ?? [];
}

/** The words of a question that seed the search: no short English words, no question words (unless nothing else is left). */
function queryTerms(question: string): string[] {
  const words = (question.toLowerCase().match(/[\p{L}\p{N}_]+/gu) ?? []).filter((word) => !/^[a-z]+$/.test(word) || word.length > 2);
  const content = words.filter((word) => !STOPWORDS.has(word));
  return [...new Set((content.length ? content : words).flatMap(searchTokens))];
}

/** What the search compares, per node, computed once per loaded graph. */
interface SearchIndex {
  bare: string[];
  tokens: string[];
  ids: string[];
  files: string[];
  fileTokens: string[];
  /** Nodes with more edges than this are not walked through (a logger, an `index.ts`): they would bring the whole graph. */
  hub: number;
  idf: Map<string, number>;
}

const INDEXES = new WeakMap<LoadedGraph, SearchIndex>();

function indexOf(loaded: LoadedGraph): SearchIndex {
  let index = INDEXES.get(loaded);
  if (index) return index;
  const { graph } = loaded;
  const count = graph.nodes.id.length;
  const degrees = Array.from({ length: count }, (_, node) => degreeOf(loaded, node)).sort((a, b) => a - b);
  index = {
    bare: loaded.norm.map((label) => label.replace(/[()]+$/, '')),
    tokens: graph.nodes.label.map((label) => searchTokens(label).join(' ')),
    ids: graph.nodes.id.map((id) => id.toLowerCase()),
    files: graph.nodes.file.map((file) => (graph.files[file] ?? '').toLowerCase()),
    fileTokens: graph.nodes.file.map((file) => searchTokens(graph.files[file] ?? '').join(' ')),
    hub: Math.max(MIN_HUB, degrees[Math.floor(count * 0.99)] ?? 0),
    idf: new Map(),
  };
  INDEXES.set(loaded, index);
  return index;
}

/** How rare a word is among the labels: a word in every label weighs little, a rare identifier a lot. */
function weightOf(loaded: LoadedGraph, index: SearchIndex, term: string): number {
  let weight = index.idf.get(term);
  if (weight === undefined) {
    let found = 0;
    for (const label of loaded.norm) if (label.includes(term)) found++;
    weight = Math.log(1 + loaded.norm.length / (1 + found));
    index.idf.set(term, weight);
  }
  return weight;
}

interface Scores {
  /** Nodes that match, best first. */
  ranked: Array<{ node: number; score: number }>;
  /** For each word, the node it alone matches best: every word of the question gets a seed. */
  bestByTerm: Map<string, number>;
}

/**
 * graphify's ranking: the whole question equal to a label or at its start weighs most; then each word, as
 * the label itself, its start or inside it, weighted by its rarity and scaled by how many words matched;
 * a word in the file's path adds a little.
 */
function scoreNodes(loaded: LoadedGraph, terms: string[]): Scores {
  const index = indexOf(loaded);
  const joined = terms.join(' ');
  const weights = terms.map((term) => weightOf(loaded, index, term));
  const joinedWeight = Math.max(1, ...weights);
  const ranked: Scores['ranked'] = [];
  const best = new Map<string, { node: number; key: [number, number, number, string] }>();
  for (let node = 0; node < loaded.norm.length; node++) {
    const norm = loaded.norm[node]!;
    const bare = index.bare[node]!;
    const tokens = index.tokens[node]!;
    const id = index.ids[node]!;
    const file = index.files[node]!;
    let score = 0;
    if (joined) {
      if (joined === norm || joined === bare || joined === tokens || joined === id) score += EXACT * 10 * joinedWeight;
      else if (norm.startsWith(joined) || bare.startsWith(joined) || tokens.startsWith(joined)) score += PREFIX * 10 * joinedWeight;
    }
    let matched = 0;
    let tiered = 0;
    terms.forEach((term, position) => {
      const weight = weights[position]!;
      let tier = 0;
      let partial = 0;
      if (term === norm || term === bare) tier = EXACT * weight;
      else if (norm.startsWith(term) || bare.startsWith(term)) tier = PREFIX * weight;
      else if (norm.includes(term)) partial = SUBSTRING * weight;
      if (tier || partial) matched++;
      const inFile = file.includes(term) ? SOURCE * weight : 0;
      score += partial + inFile;
      tiered += tier;
      let alone = term === norm || term === bare || term === tokens || term === id ? EXACT * 10 * weight : 0;
      if (!alone && (norm.startsWith(term) || bare.startsWith(term) || tokens.startsWith(term))) alone = PREFIX * 10 * weight;
      alone += tier + partial + inFile;
      if (alone > 0) {
        const key: [number, number, number, string] = [-alone, -degreeOf(loaded, node), loaded.graph.nodes.label[node]!.length, loaded.graph.nodes.id[node]!];
        const current = best.get(term);
        if (!current || compareKeys(key, current.key) < 0) best.set(term, { node, key });
      }
    });
    if (tiered) score += tiered * (matched / terms.length) ** 2;
    if (score > 0) ranked.push({ node, score });
  }
  ranked.sort(
    (a, b) =>
      b.score - a.score ||
      loaded.graph.nodes.label[a.node]!.length - loaded.graph.nodes.label[b.node]!.length ||
      compareText(loaded.graph.nodes.id[a.node]!, loaded.graph.nodes.id[b.node]!),
  );
  return { ranked, bestByTerm: new Map([...best].map(([term, { node }]) => [term, node])) };
}

function compareText(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

/** A node as the panel shows it to choose one (SC-2026-014): its id, its label and where it is. */
export interface FoundNode {
  id: string;
  label: string;
  archivo: string;
  linea: string;
}

/**
 * The nodes that best match `text`, with graphify's ranking (the node whose id is `text` exactly, first): the panel
 * offers them to choose the ends of a contract declared by hand, and the server, when one does not exist.
 */
export function findNodes(loaded: LoadedGraph, text: string, limit = 20): FoundNode[] {
  const { nodes, files } = loaded.graph;
  const shown = (node: number): FoundNode => ({
    id: nodes.id[node]!,
    label: nodes.label[node]!,
    archivo: files[nodes.file[node]!] ?? '',
    linea: nodes.line[node] ?? '',
  });
  const exact = nodes.id.indexOf(text.trim());
  const terms = queryTerms(text);
  const ranked = terms.length ? scoreNodes(loaded, terms).ranked.map(({ node }) => node) : [];
  return [...new Set([...(exact >= 0 ? [exact] : []), ...ranked])].slice(0, limit).map(shown);
}

/** Whether the graph has a node with this id. */
export function hasNode(loaded: LoadedGraph, id: string): boolean {
  return loaded.graph.nodes.id.includes(id);
}

function compareKeys(a: [number, number, number, string], b: [number, number, number, string]): number {
  return a[0] - b[0] || a[1] - b[1] || a[2] - b[2] || compareText(a[3], b[3]);
}

/** Up to three of the best, stopping where the score falls below a fifth of the top, then the best of each word left out. */
function pickSeeds(loaded: LoadedGraph, { ranked, bestByTerm }: Scores): number[] {
  const top = ranked[0]?.score ?? 0;
  const seeds: number[] = [];
  const labels = new Set<string>();
  for (const { node, score } of ranked) {
    if (seeds.length >= MAX_SEEDS || (seeds.length && score < top * SEED_GAP)) break;
    const label = loaded.norm[node] || loaded.graph.nodes.id[node]!;
    if (labels.has(label)) continue;
    labels.add(label);
    seeds.push(node);
  }
  for (const term of [...bestByTerm.keys()].sort()) {
    const node = bestByTerm.get(term)!;
    const label = loaded.norm[node] || loaded.graph.nodes.id[node]!;
    if (!seeds.includes(node) && !labels.has(label)) {
      labels.add(label);
      seeds.push(node);
    }
  }
  return seeds;
}

/** The node at the other end of `edge`, seen from `node`. */
function otherEnd(loaded: LoadedGraph, edge: number, node: number): number {
  const source = loaded.graph.edges.source[edge]!;
  return source === node ? loaded.graph.edges.target[edge]! : source;
}

/** The nodes `depth` hops around the seeds, breadth or depth first, and the edges walked; hubs are reached but not walked through. */
function walk(loaded: LoadedGraph, seeds: number[], mode: WalkMode, depth: number): { nodes: Set<number>; edges: number[] } {
  const { hub } = indexOf(loaded);
  const seedSet = new Set(seeds);
  const walkable = (node: number) => seedSet.has(node) || degreeOf(loaded, node) < hub;
  const edges: number[] = [];
  let nodes: Set<number>;
  if (mode === 'bfs') {
    nodes = new Set(seeds);
    let frontier = [...seeds];
    for (let hop = 0; hop < depth; hop++) {
      const next = new Set<number>();
      for (const node of frontier) {
        if (!walkable(node)) continue;
        for (const edge of edgesOf(loaded, node)) {
          const neighbor = otherEnd(loaded, edge, node);
          if (nodes.has(neighbor) || next.has(neighbor)) continue;
          next.add(neighbor);
          edges.push(edge);
        }
      }
      for (const node of next) nodes.add(node);
      frontier = [...next];
    }
  } else {
    nodes = new Set();
    const stack = seeds.map((node) => [node, 0] as [number, number]).reverse();
    while (stack.length) {
      const [node, hops] = stack.pop()!;
      if (nodes.has(node) || hops > depth) continue;
      nodes.add(node);
      if (!walkable(node)) continue;
      for (const edge of edgesOf(loaded, node)) {
        const neighbor = otherEnd(loaded, edge, node);
        if (nodes.has(neighbor)) continue;
        stack.push([neighbor, hops + 1]);
        edges.push(edge);
      }
    }
  }
  // Every edge between the nodes found, the walked ones first: one per pair of nodes.
  const pairs = new Set<string>();
  const shown: number[] = [];
  const add = (edge: number) => {
    const source = loaded.graph.edges.source[edge]!;
    const target = loaded.graph.edges.target[edge]!;
    if (source === target || !nodes.has(source) || !nodes.has(target)) return;
    const pair = source < target ? `${source}:${target}` : `${target}:${source}`;
    if (pairs.has(pair)) return;
    pairs.add(pair);
    shown.push(edge);
  };
  for (const edge of edges) add(edge);
  for (const node of [...nodes].sort((a, b) => a - b)) for (const edge of edgesOf(loaded, node)) add(edge);
  return { nodes, edges: shown };
}

/** A text from the code on one line, without control characters. */
function clean(text: string): string {
  return text.replace(/[\p{Cc}\p{Cf}]+/gu, ' ').trim();
}

/** A node's label; in a union, with its repository, since the same name lives in several. */
function labelOf(loaded: LoadedGraph, node: number): string {
  const label = clean(loaded.graph.nodes.label[node]!);
  if (!loaded.graph.union) return label;
  const id = loaded.graph.nodes.id[node]!;
  const at = id.indexOf('::');
  return at > 0 ? `${label} (${clean(id.slice(0, at))})` : label;
}

function fileOf(loaded: LoadedGraph, node: number): string {
  return clean(loaded.graph.files[loaded.graph.nodes.file[node]!] ?? '');
}

function communityOf(loaded: LoadedGraph, node: number): string {
  const community = loaded.graph.nodes.community[node]!;
  if (community < 0) return '';
  const name = loaded.graph.communities.find(([id]) => id === community)?.[1];
  return clean(name || String(community));
}

function nodeLine(loaded: LoadedGraph, node: number): string {
  return `NODE ${labelOf(loaded, node)} [src=${fileOf(loaded, node)} loc=${clean(loaded.graph.nodes.line[node]!)} community=${communityOf(loaded, node)}]`;
}

/** Relation, confidence and context of an edge, as graphify writes them between the dashes. */
function edgeKind(loaded: LoadedGraph, edge: number): { relation: string; confidence: string; context: string; at: string } {
  const { graph } = loaded;
  const line = clean(graph.edges.line[edge]!);
  return {
    relation: clean(graph.relations[graph.edges.relation[edge]!] ?? ''),
    confidence: clean(graph.confidences[graph.edges.confidence[edge]!] ?? ''),
    context: clean(graph.contexts[graph.edges.context[edge]!] ?? ''),
    at: line ? ` at=${clean(graph.files[graph.edges.file[edge]!] ?? '')}:${line}` : '',
  };
}

function edgeLine(loaded: LoadedGraph, edge: number): string {
  const { relation, confidence, context, at } = edgeKind(loaded, edge);
  const source = labelOf(loaded, loaded.graph.edges.source[edge]!);
  const target = labelOf(loaded, loaded.graph.edges.target[edge]!);
  return `EDGE ${source} --${relation} [${confidence}${context ? ` context=${context}` : ''}]--> ${target}${at}`;
}

/** Lines cut at a line boundary to about `budget` tokens (three characters each), saying how much was left out. */
function cutLines(lines: string[], budget: number, hint: string): string {
  const output = lines.join('\n');
  const limit = budget * 3;
  if (output.length <= limit) return output;
  const at = output.lastIndexOf('\n', limit);
  const kept = output.slice(0, at > 0 ? at : limit);
  const shown = kept.split('\n').length;
  return `[!] TRUNCADO: ${shown} de ${lines.length} líneas (presupuesto de ~${budget} tokens). ${hint}\n\n${kept}\n… (${lines.length - shown} líneas más)`;
}

/**
 * The part of the graph a question is about: the nodes that match it best, the nodes `depth` hops around
 * them and the edges between all of them. The seeds come first, then the rest by distance and by how
 * connected they are; past the budget, nodes are cut from the end and the answer says how many.
 */
export function queryGraph(loaded: LoadedGraph, question: string, options: { mode: WalkMode; depth: number; budget: number }): string {
  const terms = queryTerms(question);
  const seeds = terms.length ? pickSeeds(loaded, scoreNodes(loaded, terms)) : [];
  if (!seeds.length) return `Ningún nodo coincide con "${clean(question)}".`;
  const { nodes, edges } = walk(loaded, seeds, options.mode, options.depth);
  const distance = new Map(seeds.map((node) => [node, 0]));
  let frontier = seeds;
  for (let hop = 1; frontier.length; hop++) {
    const next: number[] = [];
    for (const node of frontier) {
      for (const edge of edgesOf(loaded, node)) {
        const neighbor = otherEnd(loaded, edge, node);
        if (nodes.has(neighbor) && !distance.has(neighbor)) {
          distance.set(neighbor, hop);
          next.push(neighbor);
        }
      }
    }
    frontier = next;
  }
  const rest = [...nodes]
    .filter((node) => !seeds.includes(node))
    .sort(
      (a, b) =>
        (distance.get(a) ?? 2 ** 30) - (distance.get(b) ?? 2 ** 30) ||
        degreeOf(loaded, b) - degreeOf(loaded, a) ||
        compareText(loaded.graph.nodes.id[a]!, loaded.graph.nodes.id[b]!),
    );
  const nodeLines = [...seeds, ...rest].map((node) => nodeLine(loaded, node));
  const header = `Recorrido: ${options.mode.toUpperCase()} profundidad=${options.depth} | Inicio: [${seeds.map((node) => labelOf(loaded, node)).join(', ')}] | ${nodes.size} nodos\n\n`;
  const output = [...nodeLines, ...edges.map((edge) => edgeLine(loaded, edge))].join('\n');
  const limit = options.budget * 3;
  if (output.length <= limit) return header + output;
  // Never cut a seed: the node asked for is always in the answer.
  const seedBlock = nodeLines.slice(0, seeds.length).join('\n').length;
  const at = Math.max(output.lastIndexOf('\n', limit), seedBlock);
  const kept = output.slice(0, at);
  const shownNodes = kept.split('\n').filter((line) => line.startsWith('NODE ')).length;
  if (shownNodes === nodes.size) {
    return `${header}[i] Respuesta completa por encima del presupuesto: se muestran los ${nodes.size} nodos y se cortan aristas.\n\n${kept}`;
  }
  return (
    `${header}[!] TRUNCADO: ${shownNodes} de ${nodes.size} nodos (presupuesto de ~${options.budget} tokens). La respuesta puede estar entre los ` +
    `${nodes.size - shownNodes} nodos cortados: suba el presupuesto o pregunte por un símbolo con graph_explain.\n\n${kept}\n… (${nodes.size - shownNodes} nodos más)`
  );
}

/**
 * The node a name refers to: by its file path, its exact label or id, the start of it, or a part of it, in
 * that order. A path may leave out the folders in front (in a union, the repository's).
 */
function findTiers(loaded: LoadedGraph, name: string): number[][] {
  const index = indexOf(loaded);
  const term = searchTokens(name).join(' ');
  if (!term) return [];
  const wanted = normalizeLabel(name).trim();
  const isPath = name.includes('/');
  const tiers: number[][] = [[], [], [], []];
  for (let node = 0; node < loaded.norm.length; node++) {
    const norm = loaded.norm[node]!;
    const bare = index.bare[node]!;
    const tokens = index.tokens[node]!;
    const id = index.ids[node]!;
    const file = index.fileTokens[node]!;
    if (term === file || (isPath && file.endsWith(` ${term}`))) tiers[0]!.push(node);
    else if ([norm, bare, tokens, id].includes(term) || [norm, bare, normalizeLabel(id)].includes(wanted)) tiers[1]!.push(node);
    else if ([norm, bare, tokens, id].some((text) => text.startsWith(term)) || norm.startsWith(wanted) || bare.startsWith(wanted)) tiers[2]!.push(node);
    else if (norm.includes(term) || tokens.includes(term) || norm.includes(wanted)) tiers[3]!.push(node);
  }
  // A file asked for by its path: its own node (on line 1, named like the file) before its symbols.
  const fileNodes = tiers[0]!.filter((node) => loaded.graph.nodes.line[node] === 'L1' && fileOf(loaded, node).toLowerCase().endsWith(loaded.norm[node]!));
  if (fileNodes.length === 1) tiers[0] = [fileNodes[0]!, ...tiers[0]!.filter((node) => node !== fileNodes[0])];
  return tiers;
}

/** One node for a name, or why not: none matches, or the best matches are in different files. */
function resolveNode(loaded: LoadedGraph, name: string): { node: number } | { message: string } {
  const tiers = findTiers(loaded, name);
  const winning = tiers.find((tier) => tier.length);
  if (!winning) return { message: `Ningún nodo coincide con "${clean(name)}".` };
  const byFile = new Map<string, number>();
  for (const node of winning) if (!byFile.has(fileOf(loaded, node))) byFile.set(fileOf(loaded, node), node);
  if (byFile.size > 1) {
    // A name common to many files (`index.ts` across a union) would list them all: the first ones say enough.
    const shown = [...byFile].slice(0, MAX_CANDIDATES);
    const listing = shown.map(([file, node]) => `  ${file || '(sin archivo)'}\n    id: ${clean(loaded.graph.nodes.id[node]!)}`).join('\n');
    const more = byFile.size > shown.length ? `\n  … y ${byFile.size - shown.length} archivos más` : '';
    return {
      message: `"${clean(name)}" es ambiguo: coincide con nodos de ${byFile.size} archivos.\n${listing}${more}\nRepita con la ruta del archivo o el id completo.`,
    };
  }
  return { node: winning[0]! };
}

/** A node and what it touches: its file, kind, community and degree, then each neighbor, outgoing (-->) and incoming (<--). */
export function explainNode(loaded: LoadedGraph, name: string, options: { relation?: string; budget: number }): string {
  const resolved = resolveNode(loaded, name);
  if ('message' in resolved) return resolved.message;
  const { node } = resolved;
  const { graph } = loaded;
  const lines = [
    `Nodo: ${labelOf(loaded, node)}`,
    `  ID: ${clean(graph.nodes.id[node]!)}`,
    `  Archivo: ${fileOf(loaded, node)} ${clean(graph.nodes.line[node]!)}`.trimEnd(),
    `  Tipo: ${clean(graph.kinds[graph.nodes.kind[node]!] ?? '')}`,
    `  Comunidad: ${communityOf(loaded, node)}`,
    `  Grado: ${degreeOf(loaded, node)}`,
    'Vecinos:',
  ];
  const wanted = options.relation?.toLowerCase();
  const outgoing: string[] = [];
  const incoming: string[] = [];
  for (const edge of edgesOf(loaded, node)) {
    const { relation, confidence, at } = edgeKind(loaded, edge);
    if (wanted && !relation.toLowerCase().includes(wanted)) continue;
    const source = graph.edges.source[edge]!;
    const target = graph.edges.target[edge]!;
    if (source === node) outgoing.push(`  --> ${labelOf(loaded, target)} [${relation}] [${confidence}]${at}`);
    if (target === node && source !== node) incoming.push(`  <-- ${labelOf(loaded, source)} [${relation}] [${confidence}]${at}`);
  }
  return cutLines([...lines, ...outgoing, ...incoming], options.budget, 'Filtre por relación (relation) o pregunte por otro nodo.');
}

/** A node that depends on the one asked about (SC-2026-065): who it is, where, and by which relation it depends. */
export interface ImpactNode {
  label: string;
  id: string;
  file: string;
  /** The line of the edge (where the call or import is), or the node's own line without one. */
  line: string;
  relation: string;
}

export interface Impact {
  nodo: { label: string; id: string; file: string; line: string; kind: string; community: string };
  /** Level 1 are those that depend on the node directly; level 2, those that depend on them; up to 3. */
  niveles: ImpactNode[][];
  /** The walk stopped at the budget of nodes. */
  recortado: boolean;
}

/**
 * Who depends on a node (SC-2026-065): the incoming neighbors (`calls`, `imports_from`…) by level, up to `depth` hops,
 * never the outgoing ones; each node once, at the first level it appears. The walk stops at `budget` nodes and says so.
 */
export function impactOf(loaded: LoadedGraph, name: string, options: { depth: number; budget: number }): Impact | { message: string } {
  const resolved = resolveNode(loaded, name);
  if ('message' in resolved) return resolved;
  const { node } = resolved;
  const { graph } = loaded;
  const seen = new Set<number>([node]);
  const niveles: ImpactNode[][] = [];
  let frontier = [node];
  let found = 0;
  let recortado = false;
  for (let level = 1; level <= options.depth && frontier.length && !recortado; level++) {
    const next: number[] = [];
    const items: ImpactNode[] = [];
    for (const current of frontier) {
      for (const edge of edgesOf(loaded, current)) {
        const source = graph.edges.source[edge]!;
        if (graph.edges.target[edge] !== current || source === current || seen.has(source)) continue;
        if (found >= options.budget) {
          recortado = true;
          break;
        }
        seen.add(source);
        next.push(source);
        found++;
        const edgeLine = clean(graph.edges.line[edge]!);
        items.push({
          label: labelOf(loaded, source),
          id: clean(graph.nodes.id[source]!),
          file: edgeLine ? clean(graph.files[graph.edges.file[edge]!] ?? '') || fileOf(loaded, source) : fileOf(loaded, source),
          line: edgeLine || clean(graph.nodes.line[source]!),
          relation: edgeKind(loaded, edge).relation,
        });
      }
      if (recortado) break;
    }
    if (items.length) niveles.push(items);
    frontier = next;
  }
  return {
    nodo: {
      label: labelOf(loaded, node),
      id: clean(graph.nodes.id[node]!),
      file: fileOf(loaded, node),
      line: clean(graph.nodes.line[node]!),
      kind: clean(graph.kinds[graph.nodes.kind[node]!] ?? ''),
      community: communityOf(loaded, node),
    },
    niveles,
    recortado,
  };
}

/** The impact as text, for the agent: the node, then each level with its relation, file and line. */
export function impactText(impact: Impact): string {
  const lines = [`Nodo: ${impact.nodo.label}`, `  ID: ${impact.nodo.id}`, `  Archivo: ${impact.nodo.file} ${impact.nodo.line}`.trimEnd()];
  if (!impact.niveles.length) lines.push('Nadie depende de este nodo en el grafo.');
  impact.niveles.forEach((level, index) => {
    lines.push(`Nivel ${index + 1} (${level.length}):`);
    for (const item of level) lines.push(`  <-- ${item.label} [${item.relation}] ${item.file}:${item.line}`.trimEnd());
  });
  if (impact.recortado) lines.push('Recortado: se alcanzó el tope de nodos; suba budget o pregunte por un nodo más cercano.');
  return lines.join('\n');
}

/** The endpoint a text names for a path: the node with that id, else the best match whose label has every word of the text, or simply the best. */
function pathEnd(loaded: LoadedGraph, text: string): { node: number; warning?: string } | undefined {
  const byId = indexOf(loaded).ids.indexOf(text.trim().toLowerCase());
  if (byId >= 0) return { node: byId };
  const terms = [...new Set(text.toLowerCase().split(/\s+/).flatMap(searchTokens))];
  if (!terms.length) return undefined;
  const { ranked } = scoreNodes(loaded, terms);
  if (!ranked.length) return undefined;
  const wanted = new Set(searchTokens(text));
  const full = ranked.find(({ node }) => {
    const tokens = new Set(searchTokens(loaded.graph.nodes.label[node]!));
    return [...wanted].every((token) => tokens.has(token));
  });
  const chosen = full ?? ranked[0]!;
  const [top, runner] = ranked;
  const close = chosen === top && runner && top!.score > 0 && (top!.score - runner.score) / top!.score < 0.1;
  return { node: chosen.node, ...(close ? { warning: `puntaje ${top!.score.toFixed(1)}, el siguiente ${runner.score.toFixed(1)}` } : {}) };
}

/**
 * The shortest way from one symbol to another, following the edges in their direction (who calls or
 * imports whom) unless `undirected`; each step says its relation and confidence, with `<--` where it
 * goes against the edge.
 */
export function findPath(loaded: LoadedGraph, from: string, to: string, options: { undirected: boolean; maxHops: number }): string {
  const start = pathEnd(loaded, from);
  if (!start) return `Ningún nodo coincide con el origen "${clean(from)}".`;
  const end = pathEnd(loaded, to);
  if (!end) return `Ningún nodo coincide con el destino "${clean(to)}".`;
  if (start.node === end.node) {
    return `"${clean(from)}" y "${clean(to)}" llevan al mismo nodo (${clean(loaded.graph.nodes.id[start.node]!)}): use una etiqueta más precisa o el id.`;
  }
  const { source } = loaded.graph.edges;
  const previous = new Map<number, { node: number; edge: number }>([[start.node, { node: -1, edge: -1 }]]);
  let frontier = [start.node];
  while (frontier.length && !previous.has(end.node)) {
    const next: number[] = [];
    for (const node of frontier) {
      for (const edge of edgesOf(loaded, node)) {
        if (!options.undirected && source[edge] !== node) continue;
        const neighbor = otherEnd(loaded, edge, node);
        if (previous.has(neighbor)) continue;
        previous.set(neighbor, { node, edge });
        next.push(neighbor);
      }
    }
    frontier = next;
  }
  if (!previous.has(end.node)) {
    const between = `"${labelOf(loaded, start.node)}" y "${labelOf(loaded, end.node)}"`;
    return options.undirected
      ? `No hay camino entre ${between}.`
      : `No hay camino dirigido entre ${between}. Repita con undirected para buscarlo sin importar el sentido de las aristas.`;
  }
  const steps: Array<{ node: number; edge: number }> = [];
  for (let at = end.node; at !== start.node; at = previous.get(at)!.node) steps.unshift({ node: at, edge: previous.get(at)!.edge });
  if (steps.length > options.maxHops) return `El camino supera max_hops=${options.maxHops} (${steps.length} saltos).`;
  const parts = [labelOf(loaded, start.node)];
  let from_ = start.node;
  for (const { node, edge } of steps) {
    const { relation, confidence } = edgeKind(loaded, edge);
    const kind = `${relation || 'related'}${confidence ? ` [${confidence}]` : ''}`;
    parts.push(source[edge] === from_ ? `--${kind}--> ${labelOf(loaded, node)}` : `<--${kind}-- ${labelOf(loaded, node)}`);
    from_ = node;
  }
  const warnings = [
    ...(start.warning ? [`aviso: el origen era ambiguo (${start.warning})`] : []),
    ...(end.warning ? [`aviso: el destino era ambiguo (${end.warning})`] : []),
  ];
  return `${warnings.map((line) => `${line}\n`).join('')}Camino más corto (${steps.length} ${steps.length === 1 ? 'salto' : 'saltos'}):\n  ${parts.join(' ')}`;
}

/** The members of a community, the most connected first, as `label [file]` lines cut to the budget. */
export function communityMembers(loaded: LoadedGraph, community: number, budget: number): string {
  const members: number[] = [];
  loaded.graph.nodes.community.forEach((value, node) => {
    if (value === community) members.push(node);
  });
  if (!members.length) return `No hay una comunidad ${community} en este grafo.`;
  members.sort((a, b) => degreeOf(loaded, b) - degreeOf(loaded, a) || a - b);
  const name = loaded.graph.communities.find(([id]) => id === community)?.[1] || `Comunidad ${community}`;
  const lines = [
    `Comunidad ${community}: ${clean(name)} (${members.length} nodos)`,
    ...members.map((node) => `  ${labelOf(loaded, node)} [${fileOf(loaded, node)}]`),
  ];
  return cutLines(lines, budget, 'Suba el presupuesto o pregunte por un nodo con graph_explain.');
}
