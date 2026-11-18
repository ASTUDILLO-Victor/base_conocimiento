import type { CompactGraph } from './compact.ts';
import { degreeOf, type LoadedGraph } from './loaded.ts';

/**
 * What a graph holds, computed once when it is uploaded (`stats.json`): enough to describe it without
 * loading it. Keys in Spanish, as the agent reads them.
 */
export interface GraphStats {
  nodos: number;
  aristas: number;
  comunidades: number;
  /** Ends an overlay names that live in another graph. */
  externos: number;
  por_tipo: Record<string, number>;
  por_relacion: Record<string, number>;
  por_confianza: Record<string, number>;
  /** The most connected real symbols, as graphify ranks its god nodes. */
  nodos_dios: Array<{ id: string; etiqueta: string; grado: number; archivo?: string }>;
  /** Every community, the largest first. */
  lista_comunidades: Array<{ id: number; nombre: string; nodos: number }>;
}

const GOD_NODES = 50;

/** Labels that rank high in any code base and say nothing about this one: part of graphify's `_BUILTIN_NOISE_LABELS`, plus the JavaScript built-ins. */
const NOISE_LABELS = new Set([
  'str',
  'int',
  'float',
  'bool',
  'bytes',
  'object',
  'True',
  'False',
  'Any',
  'Optional',
  'List',
  'Dict',
  'Set',
  'Tuple',
  'Union',
  'Callable',
  'Type',
  'Enum',
  'String',
  'Number',
  'Boolean',
  'Date',
  'Error',
  'Promise',
  'Array',
  'Object',
  'Map',
  'JSON',
  'Math',
  'console',
]);

/** Keys of `package.json` and the like: a JSON key node is noise. */
const JSON_NOISE_LABELS = new Set([
  'start',
  'end',
  'name',
  'id',
  'type',
  'properties',
  'value',
  'key',
  'data',
  'items',
  'title',
  'description',
  'version',
  'dependencies',
  'devdependencies',
  'peerdependencies',
  'optionaldependencies',
  'bundleddependencies',
  'bundledependencies',
]);

/** The node of a whole file: its label is the file name, alone or with some of its folders. */
function isFileNode(label: string, file: string): boolean {
  if (!file) return false;
  if (label === file.slice(file.lastIndexOf('/') + 1)) return true;
  return label.includes('/') && (file === label || file.endsWith(`/${label}`));
}

/** Not a symbol of the code: a file, a method or function stub, a concept, a JSON key or a built-in (graphify's rules). */
function isNoise(label: string, file: string, degree: number): boolean {
  if (isFileNode(label, file)) return true;
  if (label.startsWith('.') && label.endsWith('()')) return true;
  if (label.endsWith('()') && degree <= 1) return true;
  // A concept: no file, or a "file" without an extension.
  if (!file.slice(file.lastIndexOf('/') + 1).includes('.')) return true;
  if (file.toLowerCase().endsWith('.json') && JSON_NOISE_LABELS.has(label.trim().toLowerCase())) return true;
  return NOISE_LABELS.has(label);
}

function countBy(values: readonly number[], names: readonly string[]): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const value of values) {
    const name = names[value] ?? '(sin dato)';
    counts[name] = (counts[name] ?? 0) + 1;
  }
  return counts;
}

export function graphStats(loaded: LoadedGraph): GraphStats {
  const { graph } = loaded;
  const count = graph.nodes.id.length;
  const external = new Set(graph.external);
  const fileOf = (node: number) => graph.files[graph.nodes.file[node]!] ?? '';

  const ranked: number[] = [];
  for (let node = 0; node < count; node++) {
    if (!external.has(node) && !isNoise(graph.nodes.label[node]!, fileOf(node), degreeOf(loaded, node))) ranked.push(node);
  }
  ranked.sort((a, b) => degreeOf(loaded, b) - degreeOf(loaded, a) || a - b);

  return {
    nodos: count - external.size,
    aristas: graph.edges.source.length,
    comunidades: graph.communities.length,
    externos: external.size,
    por_tipo: countBy(
      graph.nodes.kind.filter((_, node) => !external.has(node)),
      graph.kinds,
    ),
    por_relacion: countBy(graph.edges.relation, graph.relations),
    por_confianza: countBy(graph.edges.confidence, graph.confidences),
    nodos_dios: ranked.slice(0, GOD_NODES).map((node) => ({
      id: graph.nodes.id[node]!,
      etiqueta: graph.nodes.label[node]!,
      grado: degreeOf(loaded, node),
      ...(fileOf(node) ? { archivo: fileOf(node) } : {}),
    })),
    lista_comunidades: communitySizes(graph),
  };
}

function communitySizes(graph: CompactGraph): GraphStats['lista_comunidades'] {
  const sizes = new Map<number, number>();
  for (const community of graph.nodes.community) if (community >= 0) sizes.set(community, (sizes.get(community) ?? 0) + 1);
  return graph.communities
    .map(([id, name]) => ({ id, nombre: name || `Comunidad ${id}`, nodos: sizes.get(id) ?? 0 }))
    .sort((a, b) => b.nodos - a.nodos || a.id - b.id);
}
