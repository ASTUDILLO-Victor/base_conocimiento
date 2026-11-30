import { type ContractRules, type ManualContract, type ManualRelation, type ResolvedRules, ROUTE_FILES, resolveRules } from './rules.ts';

/**
 * The layer of contracts between the repositories of a project (SC-2026-003), in graphify's node-link format,
 * built the way `generar_contratos.py` built it for MV3 and from the same three sources: the URL variables of
 * each service (HTTP_CALL), the gateway's routes (GATEWAY_ROUTE) and the front's development proxy
 * (DEV_PROXY). Its ends are `<repo>::<id>` of the file nodes of each repository's graph, which the union of
 * the project resolves (ADR-025); a service with no graph in the project becomes `absent::<service>`.
 *
 * Pure: it reads nothing. What the repositories hold arrives as names of variables, files and lines only,
 * never a value of a variables file; an anchor that is not in its graph leaves that edge out and is reported,
 * and the rest of the layer stands.
 */

/** What `extractSources` read from the repositories: names and lines, never values. */
export interface ContractSources {
  /** Per repository: the services its variables file declares, with the variable's name and its first line. */
  declaraciones: Record<string, Record<string, { variable: string; linea: number }>>;
  /** Per repository: where its code uses each service's variable, by file: each line, and whether it is an import. */
  usos: Record<string, Record<string, { variable: string; archivos: Record<string, Array<[number, boolean]>> }>>;
  /** The gateway's routes: the service and its line, in the file's order. */
  gateway?: Array<[string, number]>;
  /** The keys of the front's proxy, with the first line of each. */
  proxy?: Record<string, number>;
}

/** Per repository with a graph in the project: its files, by `normPath`, and the id of each one's node. */
export type FileIndex = Record<string, Record<string, string>>;

/** The relations the rules find. */
export type RuleRelation = 'HTTP_CALL' | 'GATEWAY_ROUTE' | 'DEV_PROXY';
export type ContractRelation = RuleRelation | ManualRelation;

export interface ContractEdge {
  source: string;
  target: string;
  relation: ContractRelation;
  _origin: 'contract';
  /** `DECLARED`, found by the rules; `MANUAL`, declared by hand in the panel (SC-2026-014). */
  confidence: 'DECLARED' | 'MANUAL';
  confidence_score: number;
  weight: 1;
  source_file: string;
  source_location: string;
  context: string;
  anchor: 'service' | 'repo-fallback' | 'manual';
  note: string;
  env_gap?: true;
}

export interface AbsentNode {
  id: string;
  repo: 'absent';
  local_id: string;
  label: string;
  norm_label: string;
  file_type: 'service';
  _origin: 'contract';
  source_file: string;
  source_location: string;
  community: number;
  community_name: string;
  status: 'not_cloned';
  note: string;
}

/** An anchor that is not in its repository's graph: the edges that needed it are left out. */
export interface MissingAnchor {
  repo: string;
  /** The file looked for; null when none of ROUTE_FILES is in the graph. */
  archivo: string | null;
  para: 'origen' | 'destino' | 'proxy';
}

export interface ContractReport {
  aristas: number;
  /** The edges the rules found, by relation; the ones declared by hand count in `manuales`. */
  aristas_por_tipo: Record<RuleRelation, number>;
  env_gap: number;
  repo_fallback: number;
  a_ausentes: number;
  ausentes: string[];
  anclas_faltantes: MissingAnchor[];
  /** Contracts declared by hand that entered the layer (SC-2026-014). */
  manuales?: number;
  /** Contracts declared by hand left out: a node that is no longer in its repository's graph. */
  manuales_sin_nodo?: ManualContract[];
}

export interface ContractLayer {
  directed: false;
  multigraph: false;
  graph: Record<string, unknown>;
  hyperedges: [];
  nodes: AbsentNode[];
  links: ContractEdge[];
}

export const CONTRACTS_COMMUNITY = 100000;
const COMMUNITY_NAME = 'Contratos entre repositorios (servicios sin grafo)';
const TO_ROUTES = 'Destino = archivo de rutas del servicio, no el endpoint exacto.';

/** A source file as the index keys it: `/` for `\`, no leading dots nor slashes, lower case. */
export function normPath(file: string): string {
  return file
    .replaceAll('\\', '/')
    .replace(/^[./]+/, '')
    .toLowerCase();
}

/** A repository's files and the node of each one (the first at `L1` of that file), from its graph's nodes. */
export function fileIndex(nodes: readonly unknown[]): Record<string, string> {
  const files = new Map<string, string>();
  for (const node of nodes) {
    if (typeof node !== 'object' || node === null) continue;
    const { id, source_file: file, source_location: location } = node as Record<string, unknown>;
    if (location !== 'L1' || typeof id !== 'string' || typeof file !== 'string') continue;
    const key = normPath(file);
    if (!files.has(key)) files.set(key, id);
  }
  return Object.fromEntries(files);
}

/**
 * The file that stands for a service's use of a variable: its helper (`<servicio sin guiones>helper.ts`) if it
 * has one, else the first by path; and its first line that is not an import.
 */
function pickConsumer(byFile: Record<string, Array<[number, boolean]>>, service: string): [string, number] {
  // In path order, so the choice does not depend on the order the disk lists files in.
  const files = Object.keys(byFile).sort();
  const helper = `${service.replaceAll('-', '')}helper.ts`;
  const chosen = files.find((file) => (file.split('/').pop() ?? '').toLowerCase() === helper) ?? files[0]!;
  const lines = byFile[chosen]!;
  const uses = lines.filter(([, isImport]) => !isImport).map(([line]) => line);
  return [chosen, Math.min(...(uses.length ? uses : lines.map(([line]) => line)))];
}

/**
 * The layer and its report. `nodes`, the ids of every node of each repository's graph, checks the contracts declared
 * by hand (SC-2026-014): one whose node is not there is left out and reported; without it, they all enter.
 */
export function buildContracts(
  input: ContractRules,
  sources: ContractSources,
  index: FileIndex,
  nodes?: Record<string, ReadonlySet<string>>,
): { capa: ContractLayer; informe: ContractReport } {
  const rules: ResolvedRules = resolveRules(input);
  // The repositories with a graph that a service may be: not the gateway, the front nor the variables.
  const special = new Set([rules.gateway.repo, rules.proxy.repo, rules.variables.repo]);
  const serviceRepos = Object.keys(index)
    .filter((repo) => !special.has(repo))
    .sort();
  const repoOf = (service: string) => rules.servicios[service] ?? service;

  const missing: MissingAnchor[] = [];
  const miss = (anchor: MissingAnchor) => {
    if (!missing.some((other) => other.repo === anchor.repo && other.archivo === anchor.archivo && other.para === anchor.para)) missing.push(anchor);
  };
  const fileNode = (repo: string, file: string): string | undefined => {
    const files = index[repo];
    const key = normPath(file);
    return files && Object.hasOwn(files, key) ? `${repo}::${files[key]}` : undefined;
  };
  const anchorFile = (repo: string): string | undefined => rules.anclas[repo] ?? ROUTE_FILES.find((file) => fileNode(repo, file) !== undefined);
  const anchorOf = (repo: string, para: MissingAnchor['para']): string | undefined => {
    const file = anchorFile(repo);
    const id = file === undefined ? undefined : fileNode(repo, file);
    if (id === undefined) miss({ repo, archivo: file ?? null, para });
    return id;
  };

  const absent = new Map<string, AbsentNode>();
  const absentNode = (service: string, file: string, location: string, named: string): string => {
    const known = absent.get(service);
    if (known) return known.id;
    const node: AbsentNode = {
      id: `absent::${service}`,
      repo: 'absent',
      local_id: service,
      label: service,
      norm_label: service.toLowerCase(),
      file_type: 'service',
      _origin: 'contract',
      source_file: file,
      source_location: location,
      community: CONTRACTS_COMMUNITY,
      community_name: COMMUNITY_NAME,
      status: 'not_cloned',
      note: `Servicio nombrado en el contrato (${named}) sin grafo en el proyecto: nodo de reemplazo.`,
    };
    absent.set(service, node);
    return node.id;
  };
  /** Where a call to `service` lands: its repository's anchor, or its absent node; undefined when the anchor is missing. */
  const destination = (service: string, file: string, location: string, named: string): string | undefined => {
    const repo = repoOf(service);
    if (serviceRepos.includes(repo)) return anchorOf(repo, 'destino');
    return absentNode(service, file, location, named);
  };

  const edges: ContractEdge[] = [];
  const edge = (fields: Omit<ContractEdge, '_origin' | 'confidence' | 'confidence_score' | 'weight'>) => {
    edges.push({ ...fields, _origin: 'contract', confidence: 'DECLARED', confidence_score: fields.env_gap ? 0.5 : 1, weight: 1 });
  };

  // The services the contracts know: declared in some variables file, or routed by the gateway; a variable of
  // another name (an example in a comment) is noise.
  const routes = sources.gateway ?? [];
  const known = new Set([...serviceRepos.flatMap((repo) => Object.keys(sources.declaraciones[repo] ?? {})), ...routes.map(([service]) => service)]);

  // 1) HTTP_CALL: a service calls another through the variable of its URL.
  for (const repo of serviceRepos) {
    const declared = sources.declaraciones[repo] ?? {};
    const used = sources.usos[repo] ?? {};
    const variablesFile = `${rules.variables.repo}/${rules.variables.archivo.replaceAll('<repo>', repo)}`;
    const services = [...new Set([...Object.keys(declared), ...Object.keys(used)])].filter((service) => known.has(service)).sort();
    for (const service of services) {
      const declaration = declared[service];
      const byFile = used[service]?.archivos ?? {};
      const inCode = Object.keys(byFile).length > 0;
      const gap = !declaration && inCode;
      const variable = declaration?.variable ?? used[service]!.variable;
      let origin: string | undefined;
      let consumer: [string, number] | undefined;
      if (inCode) {
        consumer = pickConsumer(byFile, service);
        origin = fileNode(repo, consumer[0]);
        if (origin === undefined) {
          miss({ repo, archivo: consumer[0], para: 'origen' });
          continue;
        }
      } else {
        origin = anchorOf(repo, 'origen');
        if (origin === undefined) continue;
      }
      const [file, location] = declaration ? [variablesFile, `L${declaration.linea}`] : [`${repo}/${consumer![0]}`, `L${consumer![1]}`];
      const target = destination(service, file, location, variable);
      if (target === undefined) continue;
      const note = gap
        ? `El código usa ${variable} pero ${variablesFile} no la declara: la llamada falla en ejecución. ${TO_ROUTES}`
        : inCode
          ? TO_ROUTES
          : `${variablesFile} la declara, pero ningún código la usa: se ancla al archivo de rutas del repositorio de origen. ${TO_ROUTES}`;
      edge({
        source: origin,
        target,
        relation: 'HTTP_CALL',
        source_file: file,
        source_location: location,
        context: variable,
        anchor: inCode ? 'service' : 'repo-fallback',
        note,
        ...(gap ? { env_gap: true as const } : {}),
      });
    }
  }

  // 2) GATEWAY_ROUTE: the gateway sends each route to its service.
  const gatewayFile = `${rules.gateway.repo}/${rules.gateway.archivo}`;
  const gatewayEntry = fileNode(rules.gateway.repo, rules.gateway.entrada);
  if (routes.length && gatewayEntry === undefined) miss({ repo: rules.gateway.repo, archivo: rules.gateway.entrada, para: 'origen' });
  else {
    for (const [service, line] of routes) {
      const location = `L${line}`;
      const route = rules.gateway.ruta.replace('<servicio>', service);
      const target = destination(service, gatewayFile, location, `ruta ${route}`);
      if (target === undefined) continue;
      const placeholder = absent.get(service);
      if (placeholder) {
        // An absent service the gateway routes points at the gateway's file.
        placeholder.source_file = gatewayFile;
        placeholder.source_location = location;
      }
      edge({
        source: gatewayEntry!,
        target,
        relation: 'GATEWAY_ROUTE',
        source_file: gatewayFile,
        source_location: location,
        context: `apiEndpoint ${service} (${route}) -> serviceEndpoint ms-${service}`,
        anchor: 'service',
        note: `Ruta declarada en ${gatewayFile}, que graphify no lee: el único nodo del gateway es su entrada. ${TO_ROUTES}`,
      });
    }
  }

  // 3) DEV_PROXY: the front's development proxy sends each key to the gateway or to a service.
  const keys = sources.proxy ?? {};
  const proxyFile = `${rules.proxy.repo}/${rules.proxy.archivo}`;
  const proxyOrigin = fileNode(rules.proxy.repo, rules.proxy.archivo);
  if (Object.keys(keys).length && proxyOrigin === undefined) miss({ repo: rules.proxy.repo, archivo: rules.proxy.archivo, para: 'origen' });
  else {
    for (const key of Object.keys(keys).sort()) {
      const repo = rules.proxy.claves[key];
      if (repo === undefined) continue;
      const file = repo === rules.gateway.repo ? rules.gateway.entrada : anchorFile(repo);
      const target = file === undefined ? undefined : fileNode(repo, file);
      if (target === undefined) {
        miss({ repo, archivo: file ?? null, para: 'proxy' });
        continue;
      }
      edge({
        source: proxyOrigin!,
        target,
        relation: 'DEV_PROXY',
        source_file: proxyFile,
        source_location: `L${keys[key]}`,
        context: `${key} -> ${repo}`,
        anchor: 'service',
        note: 'Regla del proxy de desarrollo del front; en producción la replica el proxy inverso.',
      });
    }
  }

  // 4) What the rules do not see, declared by hand in the panel (SC-2026-014): a queue, an event, a shared table.
  const missingManual: ManualContract[] = [];
  const exists = (repo: string, node: string) => nodes === undefined || nodes[repo]?.has(node) === true;
  rules.manuales.forEach((manual, position) => {
    if (!exists(manual.desde.repo, manual.desde.nodo) || !exists(manual.hacia.repo, manual.hacia.nodo)) {
      missingManual.push(manual);
      return;
    }
    edges.push({
      source: `${manual.desde.repo}::${manual.desde.nodo}`,
      target: `${manual.hacia.repo}::${manual.hacia.nodo}`,
      relation: manual.relacion,
      _origin: 'contract',
      confidence: 'MANUAL',
      confidence_score: 1,
      weight: 1,
      source_file: 'grafos/config.json',
      source_location: `contratos.manuales[${position}]`,
      context: manual.nota ?? `${manual.relacion} declarado a mano`,
      anchor: 'manual',
      note: 'Contrato declarado a mano en el panel (SC-2026-014): las reglas no lo ven.',
    });
  });

  // The same edge twice (a route written twice) counts once.
  const seen = new Set<string>();
  const links = edges.filter((one) => {
    const key = JSON.stringify([one.source, one.target, one.relation]);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  const absentNodes = [...absent.keys()].sort().map((service) => absent.get(service)!);
  const absentIds = new Set(absentNodes.map((node) => node.id));
  const byRules = links.filter((one) => one.confidence === 'DECLARED');
  const count = (relation: RuleRelation) => byRules.filter((one) => one.relation === relation).length;
  const manualCount = links.length - byRules.length;
  return {
    capa: {
      directed: false,
      multigraph: false,
      graph: {
        kind: 'cross-repo-contracts',
        generated_by: 'kb-mcp (SC-2026-003)',
        origin_marker: "_origin == 'contract'",
        relations: {
          HTTP_CALL: 'servicio -> servicio, por la variable de su URL (o declarado a mano)',
          GATEWAY_ROUTE: 'gateway -> servicio',
          DEV_PROXY: 'front -> gateway o servicio (proxy de desarrollo)',
          EVENT: 'declarado a mano: un evento que un repositorio emite y otro escucha',
          QUEUE: 'declarado a mano: un mensaje por una cola',
          SHARED_DB: 'declarado a mano: una tabla que dos repositorios usan',
        },
        confidence: { DECLARED: 'hallado por las reglas', MANUAL: 'declarado a mano en el panel' },
        confidence_score: { '1.0': 'declarado y usado', '0.5': 'usado sin declarar (env_gap)' },
        secrets: 'sin secretos: solo nombres de servicios y variables, rutas y líneas; ningún valor',
      },
      hyperedges: [],
      nodes: absentNodes,
      links,
    },
    informe: {
      aristas: links.length,
      aristas_por_tipo: { HTTP_CALL: count('HTTP_CALL'), GATEWAY_ROUTE: count('GATEWAY_ROUTE'), DEV_PROXY: count('DEV_PROXY') },
      env_gap: links.filter((one) => one.env_gap).length,
      repo_fallback: links.filter((one) => one.anchor === 'repo-fallback').length,
      a_ausentes: links.filter((one) => absentIds.has(one.target)).length,
      ausentes: absentNodes.map((node) => node.local_id),
      anclas_faltantes: missing,
      ...(manualCount ? { manuales: manualCount } : {}),
      ...(missingManual.length ? { manuales_sin_nodo: missingManual } : {}),
    },
  };
}
