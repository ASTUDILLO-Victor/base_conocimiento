/**
 * Graphs shaped as graphify writes them (`graphify extract --code-only` + `cluster-only`): a small
 * repository with every kind of node the god-node ranking leaves out, and the contracts overlay
 * `generar_contratos.py` writes, whose edges join nodes of other repositories.
 */

export const MINI_COMMIT = 'a1b2c3d4e5f60718293a4b5c6d7e8f9012345678';

const node = (id: string, label: string, sourceFile: string, line: string, community: number, extra: Record<string, unknown> = {}) => ({
  id,
  label,
  _origin: 'ast',
  community,
  file_type: 'code',
  norm_label: label.toLowerCase(),
  source_file: sourceFile,
  source_location: line,
  ...extra,
});

const edge = (source: string, target: string, relation: string, confidence = 'EXTRACTED', extra: Record<string, unknown> = {}) => ({
  source,
  target,
  relation,
  _origin: 'ast',
  confidence,
  confidence_score: confidence === 'EXTRACTED' ? 1 : 0.5,
  weight: 1,
  ...extra,
});

/** Degrees: Server 5, Conexión 4, rutas 3 (a self-loop counts once), app.ts, .start() and Promise 2, the rest 1. */
export function miniGraph() {
  return {
    directed: false,
    multigraph: false,
    graph: {},
    nodes: [
      node('src_app', 'app.ts', 'src/app.ts', 'L1', 0, { community_name: 'app.ts' }),
      node('src_app_server', 'Server', 'src/app.ts', 'L5', 0, { community_name: 'app.ts', _callable: true }),
      node('src_app_server_start', '.start()', 'src/app.ts', 'L9', 0, { community_name: 'app.ts' }),
      node('src_db_conexion', 'Conexión', 'src/db.ts', 'L3', 1, { community_name: 'db.ts' }),
      node('src_db_consultar', 'consultar()', 'src/db.ts', 'L10', 1, { community_name: 'db.ts' }),
      { id: 'concept_cache', label: 'Caché', file_type: 'concept', community: 1, community_name: 'db.ts' },
      node('pkg_name', 'name', 'package.json', 'L2', 2),
      node('promise', 'Promise', 'src/types.d.ts', 'L1', 2),
      node('src_rutas', 'rutas', 'src/rutas.ts', 'L1', 1, { community_name: 'db.ts' }),
    ],
    links: [
      edge('src_app', 'src_app_server', 'contains', 'EXTRACTED', { source_file: 'src/app.ts', source_location: 'L5' }),
      edge('src_app_server', 'src_app_server_start', 'method'),
      edge('src_app_server_start', 'promise', 'calls'),
      edge('src_app_server', 'src_db_conexion', 'calls', 'EXTRACTED', { context: 'call', source_file: 'src/app.ts', source_location: 'L12' }),
      edge('src_rutas', 'src_app_server', 'imports_from'),
      edge('src_app_server', 'promise', 'references', 'INFERRED'),
      edge('src_db_conexion', 'src_db_consultar', 'calls'),
      edge('src_rutas', 'src_db_conexion', 'calls', 'INFERRED'),
      edge('src_db_conexion', 'concept_cache', 'references', 'INFERRED'),
      edge('src_app', 'pkg_name', 'contains'),
      edge('src_rutas', 'src_rutas', 'calls'),
      edge('src_app_server', 'no_existe', 'calls'),
    ],
    hyperedges: [],
    built_at_commit: MINI_COMMIT,
  };
}

/** The contracts between repositories: one node of its own (a service nobody cloned) and four ends that live in other graphs. */
export function contractsOverlay() {
  const contract = (source: string, target: string, relation: string, context: string) => ({
    source,
    target,
    relation,
    _origin: 'contract',
    confidence: 'DECLARED',
    confidence_score: 1,
    weight: 1,
    source_file: 'environments/ms-financiero.env',
    source_location: 'L36',
    context,
    anchor: 'service',
  });
  return {
    directed: false,
    multigraph: false,
    graph: { kind: 'cross-repo-contracts' },
    hyperedges: [],
    nodes: [
      {
        id: 'absent::nomina',
        repo: 'absent',
        label: 'nomina',
        file_type: 'service',
        _origin: 'contract',
        source_file: 'environments/ms-nomina.env',
        community: 100000,
        community_name: 'Contratos cross-repo (servicios no clonados)',
        status: 'not_cloned',
      },
    ],
    links: [
      contract('financiero::src_helpers_inventariohelper', 'inventario::src_modules_routes', 'HTTP_CALL', 'URL_MS_INVENTARIO'),
      contract('gateway::server', 'inventario::src_modules_routes', 'GATEWAY_ROUTE', 'inventario'),
      contract('financiero::src_helpers_nominahelper', 'absent::nomina', 'HTTP_CALL', 'URL_MS_NOMINA'),
    ],
  };
}
