import { COMPACT_VERSION, type CompactGraph, Table } from './compact.ts';

/**
 * The code graphs of a project's repositories as one (ADR-025). Each node's id gets its repository in
 * front (`gateway::server`, the names graphify-cross uses) and so does its file (`gateway/src/server.ts`),
 * so an answer says where everything lives; communities are renumbered so two repositories never share
 * one. The contracts overlay joins them: an end that names a node of a repository becomes that node; one
 * that names nothing uploaded stays a node of its own, external, and is counted.
 */

export interface UnionPart {
  repo: string;
  graph: CompactGraph;
}

export function unionGraphs(parts: UnionPart[], overlay?: CompactGraph): CompactGraph {
  const files = new Table();
  const kinds = new Table();
  const relations = new Table();
  const confidences = new Table();
  const contexts = new Table();
  const union: CompactGraph = {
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
    union: true,
  };
  const positions = new Map<string, number>();

  /** Adds `graph` to the union with its ids and files renamed; a node whose id is already there is that node. */
  const join = (graph: CompactGraph, rename: { id: (id: string) => string; file: (file: string) => string; community: (name: string) => string }) => {
    const communities = new Map<number, number>();
    for (const [id, name] of graph.communities) {
      communities.set(id, union.communities.length);
      union.communities.push([union.communities.length, name ? rename.community(name) : '']);
    }
    const external = new Set(graph.external);
    const fileOf = (file: number) => (file < 0 ? -1 : files.of(rename.file(graph.files[file]!)));
    const at = graph.nodes.id.map((localId, node) => {
      const id = rename.id(localId);
      const known = positions.get(id);
      if (known !== undefined) return known;
      const position = union.nodes.id.push(id) - 1;
      union.nodes.label.push(graph.nodes.label[node]!);
      union.nodes.file.push(fileOf(graph.nodes.file[node]!));
      union.nodes.line.push(graph.nodes.line[node]!);
      union.nodes.kind.push(kinds.of(graph.kinds[graph.nodes.kind[node]!]));
      union.nodes.community.push(communities.get(graph.nodes.community[node]!) ?? -1);
      if (external.has(node)) union.external.push(position);
      positions.set(id, position);
      return position;
    });
    graph.edges.source.forEach((source, edge) => {
      union.edges.source.push(at[source]!);
      union.edges.target.push(at[graph.edges.target[edge]!]!);
      union.edges.relation.push(relations.of(graph.relations[graph.edges.relation[edge]!]));
      union.edges.confidence.push(confidences.of(graph.confidences[graph.edges.confidence[edge]!]));
      union.edges.context.push(contexts.of(graph.contexts[graph.edges.context[edge]!]));
      union.edges.file.push(fileOf(graph.edges.file[edge]!));
      union.edges.line.push(graph.edges.line[edge]!);
    });
  };

  for (const { repo, graph } of parts) {
    join(graph, { id: (id) => `${repo}::${id}`, file: (file) => `${repo}/${file}`, community: (name) => `${repo}::${name}` });
  }
  // The overlay already names its ends `<repo>::<id>`, and its files are those of `environments`.
  if (overlay) join(overlay, { id: (id) => id, file: (file) => file, community: (name) => name });
  return union;
}
