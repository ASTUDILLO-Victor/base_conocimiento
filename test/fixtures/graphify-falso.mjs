// A graphify for the builder's tests (KB_GRAPHIFY): `--version` says GRAPHIFY_FALSO_VERSION; `extract` and `update`
// write <dir>/graphify-out/graph.json with one file node per file and the commit of the folder's HEAD, and note
// the call in GRAPHIFY_FALSO_LOG. A folder with a file ROMPER fails, like a repository graphify cannot read.
// Each build may wait (GRAPHIFY_FALSO_ESPERA_MS, or GRAPHIFY_FALSO_ESPERA_POR by folder, or until a gate file exists,
// GRAPHIFY_FALSO_PUERTAS) and note when it ran.
import { execFileSync } from 'node:child_process';
import { appendFileSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const [command, dir] = process.argv.slice(2);
if (command === '--version') {
  console.log(`graphify ${process.env.GRAPHIFY_FALSO_VERSION ?? '0.1.0'}`);
  process.exit(0);
}
if (process.env.GRAPHIFY_FALSO_LOG) appendFileSync(process.env.GRAPHIFY_FALSO_LOG, `${command} ${path.basename(dir)}\n`);
// For the tests of the builder the server runs (SC-2026-010): what reached its environment, its process number,
// and a long build that a stop has to cut short.
if (process.env.GRAPHIFY_FALSO_ENTORNO) {
  const names = ['KB_DB_PASSWORD', 'KB_TOKEN', 'KB_RESPALDO_CLAVE', 'KB_GITLAB_TOKEN', 'KB_GITLAB_USUARIO'];
  const seen = Object.fromEntries(names.map((name) => [name, name in process.env]));
  writeFileSync(process.env.GRAPHIFY_FALSO_ENTORNO, JSON.stringify(seen));
}
if (process.env.GRAPHIFY_FALSO_PID) writeFileSync(process.env.GRAPHIFY_FALSO_PID, String(process.pid));
// For the builder's queue (SC-2026-013): a wait of each repository's own (a JSON of folder name → ms), and when each build
// started and ended, in GRAPHIFY_FALSO_TIEMPOS, as «inicio|fin <name> <ms since 1970>».
const own = JSON.parse(process.env.GRAPHIFY_FALSO_ESPERA_POR ?? '{}')[path.basename(dir)];
const mark = (what) => {
  if (process.env.GRAPHIFY_FALSO_TIEMPOS) appendFileSync(process.env.GRAPHIFY_FALSO_TIEMPOS, `${what} ${path.basename(dir)} ${Date.now()}\n`);
};
mark('inicio');
const wait = own ?? process.env.GRAPHIFY_FALSO_ESPERA_MS;
if (wait) Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, Number(wait));
// A gate (GRAPHIFY_FALSO_PUERTAS, a JSON of folder name → file): the build waits until the test creates the file, so
// it lasts exactly as long as the test needs, however loaded the machine is.
const gate = JSON.parse(process.env.GRAPHIFY_FALSO_PUERTAS ?? '{}')[path.basename(dir)];
for (const end = Date.now() + 600_000; gate && !existsSync(gate) && Date.now() < end; ) Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 100);
process.on('exit', () => mark('fin'));
if (existsSync(path.join(dir, 'ROMPER'))) {
  console.error('graphify falso: no se pudo leer el repositorio');
  process.exit(1);
}

const files = [];
const walk = (relative) => {
  for (const entry of readdirSync(path.join(dir, relative), { withFileTypes: true })) {
    if (['.git', 'graphify-out', '.graphifyignore'].includes(entry.name)) continue;
    const next = relative ? `${relative}/${entry.name}` : entry.name;
    if (entry.isDirectory()) walk(next);
    else files.push(next);
  }
};
walk('');
files.sort();
const nodes = files.map((file) => ({
  id: file.replace(/[^a-z0-9]+/gi, '_').toLowerCase(),
  label: path.basename(file),
  source_file: file,
  source_location: 'L1',
  file_type: 'code',
  community: 0,
  community_name: 'todo',
}));
const links = nodes.slice(1).map((node, index) => ({ source: nodes[index].id, target: node.id, relation: 'imports', confidence: 'EXTRACTED' }));
const commit = execFileSync('git', ['-C', dir, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
mkdirSync(path.join(dir, 'graphify-out'), { recursive: true });
writeFileSync(
  path.join(dir, 'graphify-out', 'graph.json'),
  JSON.stringify({ directed: false, multigraph: false, graph: {}, nodes, links, built_at_commit: commit }),
);
