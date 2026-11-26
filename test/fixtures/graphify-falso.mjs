// A graphify for the builder's tests (KB_GRAPHIFY): `--version` says GRAPHIFY_FALSO_VERSION; `extract` and `update`
// write <dir>/graphify-out/graph.json with one file node per file and the commit of the folder's HEAD, and note
// the call in GRAPHIFY_FALSO_LOG. A folder with a file ROMPER fails, like a repository graphify cannot read.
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
  const seen = Object.fromEntries(['KB_DB_PASSWORD', 'KB_TOKEN', 'KB_RESPALDO_CLAVE'].map((name) => [name, name in process.env]));
  writeFileSync(process.env.GRAPHIFY_FALSO_ENTORNO, JSON.stringify(seen));
}
if (process.env.GRAPHIFY_FALSO_PID) writeFileSync(process.env.GRAPHIFY_FALSO_PID, String(process.pid));
if (process.env.GRAPHIFY_FALSO_ESPERA_MS) Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, Number(process.env.GRAPHIFY_FALSO_ESPERA_MS));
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
