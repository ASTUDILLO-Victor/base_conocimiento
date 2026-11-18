import { stripAccents } from '../knowledge/text.ts';
import { COMPACT_VERSION, type CompactGraph } from './compact.ts';

/**
 * A compact graph ready to be walked: who touches each node, in both directions (graphify walks the
 * graph as undirected and tells the direction of each edge apart when it shows it), and every label
 * normalized for search.
 */
export interface LoadedGraph {
  readonly graph: CompactGraph;
  /** Label without accents, in lower case: what a search compares against. */
  readonly norm: readonly string[];
  /** Node `n` touches the edges `edgesAt[offsets[n]]` … `edgesAt[offsets[n + 1] - 1]`. */
  readonly offsets: Uint32Array;
  readonly edgesAt: Uint32Array;
}

export function normalizeLabel(label: string): string {
  return stripAccents(label).toLowerCase();
}

/** The graph read from `compacto.json`: refused when it is not a compact graph of this version. */
export function loadGraph(graph: CompactGraph): LoadedGraph {
  const count = graph.nodes.id.length;
  const { source, target } = graph.edges;
  if (graph.version !== COMPACT_VERSION || graph.nodes.label.length !== count || target.length !== source.length) {
    throw new Error(`compacto de otra versión o dañado (versión ${String(graph.version)})`);
  }
  const offsets = new Uint32Array(count + 1);
  for (let edge = 0; edge < source.length; edge++) {
    offsets[source[edge]! + 1]! += 1;
    if (target[edge] !== source[edge]) offsets[target[edge]! + 1]! += 1;
  }
  for (let node = 0; node < count; node++) offsets[node + 1]! += offsets[node]!;
  const edgesAt = new Uint32Array(offsets[count]!);
  const filled = offsets.slice(0, count);
  for (let edge = 0; edge < source.length; edge++) {
    edgesAt[filled[source[edge]!]!++] = edge;
    if (target[edge] !== source[edge]) edgesAt[filled[target[edge]!]!++] = edge;
  }
  return { graph, norm: graph.nodes.label.map(normalizeLabel), offsets, edgesAt };
}

/** The edges that touch `node`, in the order they were in the file. */
export function edgesOf(loaded: LoadedGraph, node: number): Uint32Array {
  return loaded.edgesAt.subarray(loaded.offsets[node]!, loaded.offsets[node + 1]!);
}

/** How many edges touch `node`; a self-loop counts once. */
export function degreeOf(loaded: LoadedGraph, node: number): number {
  return loaded.offsets[node + 1]! - loaded.offsets[node]!;
}
