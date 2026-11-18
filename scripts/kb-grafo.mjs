#!/usr/bin/env node
// Sube a la base de conocimiento el grafo de código que hizo graphify de un repositorio (ADR-025), desde
// la PC que construye los grafos o desde un pipeline de GitLab. Solo necesita Node 20 o más: habla con
// `POST /api/graphs` por fetch y manda el archivo a medida que lo lee, sin cargarlo entero en memoria.
//
// Uso:
//   node kb-grafo.mjs <graph.json> --proyecto <COD> --repositorio <url> --rama <rama> [--commit <sha>]
//                     [--fecha-commit <fecha ISO>] [--graphify <versión>] [--forzar] [--servidor <url>]
// Variables: KB_URL (https://kb-murano.viamatica.com:8787; sirve la misma URL del MCP) y KB_TOKEN, el token
// de una cuenta de servicio del proyecto o del administrador.
import { execFileSync } from 'node:child_process';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import path from 'node:path';
import { Readable } from 'node:stream';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

export const USAGE = [
  'Uso: node kb-grafo.mjs <graph.json> --proyecto <código> --repositorio <url> --rama <rama> [--commit <sha>]',
  '                       [--fecha-commit <fecha ISO>] [--graphify <versión>] [--forzar] [--servidor <url>]',
  '--forzar: acepta un grafo con muchos menos nodos que el actual (se quitó código o cambió .graphifyignore).',
  'Variables: KB_URL (dirección del servidor, por ejemplo https://kb-murano.viamatica.com:8787) y KB_TOKEN',
  '(el token de una cuenta de servicio del proyecto). Sin --repositorio, usa el remoto origin del repositorio',
  'en que se ejecuta; sin --commit, el servidor toma el que graphify anotó en el grafo.',
].join('\n');

const OPTIONS = {
  proyecto: { type: 'string' },
  repositorio: { type: 'string' },
  rama: { type: 'string' },
  commit: { type: 'string' },
  'fecha-commit': { type: 'string' },
  graphify: { type: 'string' },
  forzar: { type: 'boolean' },
  servidor: { type: 'string' },
  ayuda: { type: 'boolean', short: 'h' },
};

/** The arguments as the command line gives them: the file first, the rest as options. */
export function parse(argv) {
  const { values, positionals } = parseArgs({ args: argv, options: OPTIONS, allowPositionals: true });
  return { file: positionals[0], ...values };
}

/** The server's address without a trailing slash or `/mcp`: `--servidor` or KB_URL, the same one Claude Code uses. */
export function baseUrl(env, server) {
  const raw = server?.trim() || env.KB_URL?.trim();
  if (!raw) throw new Error('Defina KB_URL con la dirección del servidor, por ejemplo https://kb-murano.viamatica.com:8787.');
  return raw.replace(/\/+$/, '').replace(/\/mcp$/, '');
}

/** The request the arguments describe: URL with the metadata in the query and the headers; the file is the body. */
export function buildRequest(args, env) {
  if (!args.file) throw new Error(`Indique el graph.json.\n${USAGE}`);
  if (!args.proyecto || !args.repositorio || !args.rama) throw new Error(`Indique --proyecto, --repositorio y --rama.\n${USAGE}`);
  const token = env.KB_TOKEN?.trim();
  if (!token) throw new Error('Defina KB_TOKEN con el token de una cuenta de servicio del proyecto.');
  const query = new URLSearchParams({ project: args.proyecto.toUpperCase(), repositorio: args.repositorio, rama: args.rama });
  for (const [option, field] of [
    ['commit', 'commit'],
    ['fecha-commit', 'fecha_commit'],
    ['graphify', 'graphify'],
  ]) {
    if (args[option]) query.set(field, args[option]);
  }
  if (args.forzar) query.set('forzar', '1');
  const headers = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/octet-stream' };
  return { method: 'POST', url: `${baseUrl(env, args.servidor)}/api/graphs?${query}`, headers };
}

/** The `origin` remote of the repository `cwd` is in, if any. */
export function remoteOf(cwd) {
  try {
    const remote = execFileSync('git', ['remote', 'get-url', 'origin'], { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], windowsHide: true });
    return remote.trim() || undefined;
  } catch {
    return undefined;
  }
}

/** Sends the file as it reads it and returns the status with the parsed body, or the raw text when it is not JSON. */
export async function upload(args, env, fetchImpl = fetch) {
  const request = buildRequest(args, env);
  const file = path.resolve(args.file);
  const { size } = await stat(file);
  const response = await fetchImpl(request.url, {
    method: request.method,
    headers: { ...request.headers, 'Content-Length': String(size) },
    body: Readable.toWeb(createReadStream(file)),
    duplex: 'half',
  });
  const text = await response.text();
  let body;
  try {
    body = JSON.parse(text);
  } catch {
    body = undefined;
  }
  return { status: response.status, body, text };
}

/** What to tell the person: the lines for the console and the exit code (0 done, 1 refused by the server). */
export function describe({ status, body, text }) {
  if (body?.ok) {
    const data = body.data;
    const what = `${data.proyecto} ${data.repo} (${data.rama}) commit ${String(data.commit).slice(0, 12)}: ${data.nodos} nodos, ${data.aristas} aristas`;
    const lines = [data.cambio ? `${what}: guardado.` : `${what}: es el mismo archivo que ya estaba; nada cambió.`];
    if (data.omitidos) lines.push(`${data.omitidos} nodo(s) con un texto que parecía un secreto: se guardaron sin ese texto.`);
    if (data.colgantes) lines.push(`${data.colgantes} arista(s) hacia nodos que no están en el grafo: se descartaron.`);
    return { code: 0, lines };
  }
  const error = body?.error;
  if (typeof error === 'string') return { code: 1, lines: [`${error}: ${body.error_description ?? 'token rechazado'}. Revise KB_TOKEN.`] };
  if (error?.code) {
    const lines = [`${error.code}: ${error.message}`];
    if (error.sugerencia === 'forzar_subida') lines.push('Si la reducción es correcta, repita con --forzar.');
    for (const problem of error.details?.problemas ?? []) lines.push(`- ${typeof problem === 'string' ? problem : `${problem.campo}: ${problem.mensaje}`}`);
    if (error.request_id) lines.push(`Referencia: ${error.request_id}`);
    return { code: 1, lines };
  }
  return { code: 1, lines: [`El servidor respondió ${status}: ${text.slice(0, 300)}`] };
}

async function main(argv, env) {
  let args;
  try {
    args = parse(argv);
  } catch (error) {
    console.error(error.message);
    console.error(USAGE);
    return 2;
  }
  if (args.ayuda) {
    console.log(USAGE);
    return 0;
  }
  if (!args.repositorio) args.repositorio = remoteOf(process.cwd());
  let result;
  try {
    result = await upload(args, env);
  } catch (error) {
    console.error(error.message);
    return 2;
  }
  const { code, lines } = describe(result);
  for (const line of lines) (code === 0 ? console.log : console.error)(line);
  return code;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  process.exitCode = await main(process.argv.slice(2), process.env);
}
