#!/usr/bin/env node
// Sube un documento, o una versión nueva de uno, a la base de conocimiento desde la máquina del
// desarrollador (ADR-019). Solo necesita Node 20 o más: habla con `POST /api/documents` por fetch.
//
// Uso:
//   node kb-subir.mjs <archivo> --proyecto <COD> [--modulo <código o MOD-…>] [--titulo <t>] [--resumen <r>]
//                     [--version <v>] [--fecha AAAA-MM-DD] [--repositorio <url>] [--ticket <kbu_…>] [--servidor <url>]
//   node kb-subir.mjs <archivo> --version-de <DOC-…> [--version <v>] [--notas <texto>] [--ticket <kbu_…>] [--servidor <url>]
// Con --ticket (de la herramienta request_upload del MCP, de un solo uso) no hace falta KB_TOKEN, y con
// --servidor tampoco KB_URL. Sin ellos, las variables de entorno KB_URL (https://kb-murano.viamatica.com:8787;
// sirve la misma URL del MCP) y KB_TOKEN.
import { execFileSync } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

export const USAGE = [
  'Uso: node kb-subir.mjs <archivo> --proyecto <código> [--modulo <código o MOD-…>] [--titulo <texto>] [--resumen <texto>]',
  '                        [--version <v>] [--fecha AAAA-MM-DD] [--repositorio <url>] [--ticket <kbu_…>] [--servidor <url>]',
  '     node kb-subir.mjs <archivo> --version-de <DOC-…> [--version <v>] [--notas <texto>] [--ticket <kbu_…>] [--servidor <url>]',
  '--ticket: el ticket de un solo uso de la herramienta request_upload del MCP kb (reemplaza a KB_TOKEN).',
  '--servidor: la dirección del servidor que devolvió request_upload (reemplaza a KB_URL).',
  'Variables: KB_URL (dirección del servidor, por ejemplo https://kb-murano.viamatica.com:8787) y KB_TOKEN (su token).',
  'Sin --repositorio, usa el remoto origin del repositorio en que se ejecuta, si lo hay.',
].join('\n');

const OPTIONS = {
  proyecto: { type: 'string' },
  modulo: { type: 'string' },
  titulo: { type: 'string' },
  resumen: { type: 'string' },
  version: { type: 'string' },
  fecha: { type: 'string' },
  repositorio: { type: 'string' },
  'version-de': { type: 'string' },
  notas: { type: 'string' },
  ticket: { type: 'string' },
  servidor: { type: 'string' },
  ayuda: { type: 'boolean', short: 'h' },
};

/** The arguments as the command line gives them: the file first, the rest as options. */
export function parse(argv) {
  const { values, positionals } = parseArgs({ args: argv, options: OPTIONS, allowPositionals: true });
  return { file: positionals[0], ...values };
}

/**
 * The server's address without a trailing slash or `/mcp`: `--servidor` (what `request_upload` answered)
 * or KB_URL, the same one Claude Code uses.
 */
export function baseUrl(env, server) {
  const raw = server?.trim() || env.KB_URL?.trim();
  if (!raw) throw new Error('Defina KB_URL con la dirección del servidor, por ejemplo https://kb-murano.viamatica.com:8787.');
  return raw.replace(/\/+$/, '').replace(/\/mcp$/, '');
}

/** `MOD-<proyecto>-<código>` from a bare module code, as `kb doc registrar` does; a full id is kept. */
export function moduleId(project, modulo) {
  if (!modulo) return undefined;
  const upper = modulo.toUpperCase();
  return upper.startsWith('MOD-') ? upper : `MOD-${project}-${upper}`;
}

/** The name of the file as the server stores it: the last part of the path, written with either separator. */
function fileNameOf(file) {
  return file.split(/[\\/]/).pop() ?? file;
}

/**
 * The request the arguments describe: method, URL with the metadata in the query and the headers.
 * The file travels as the body, so the caller reads it.
 */
export function buildRequest(args, env) {
  if (!args.file) throw new Error(`Indique el archivo.\n${USAGE}`);
  // A ticket of `request_upload` says who uploads, once; without one, the personal token of the variable.
  const token = args.ticket?.trim() || env.KB_TOKEN?.trim();
  if (!token) throw new Error('Pase --ticket con el ticket de request_upload, o defina KB_TOKEN con su token de la base de conocimiento.');
  const base = baseUrl(env, args.servidor);
  const fileName = fileNameOf(args.file);
  const headers = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/octet-stream' };
  if (args['version-de']) {
    const query = new URLSearchParams({ fileName });
    if (args.version) query.set('version', args.version);
    if (args.notas) query.set('notas', args.notas);
    return { method: 'POST', url: `${base}/api/documents/${encodeURIComponent(args['version-de'].toUpperCase())}/versions?${query}`, headers };
  }
  if (!args.proyecto) throw new Error(`Indique --proyecto <código>.\n${USAGE}`);
  const project = args.proyecto.toUpperCase();
  const query = new URLSearchParams({ project, fileName });
  const modulo = moduleId(project, args.modulo);
  if (modulo) query.set('modulo', modulo);
  for (const [option, field] of [
    ['titulo', 'titulo'],
    ['resumen', 'resumen'],
    ['version', 'version'],
    ['fecha', 'fecha_documento'],
    ['repositorio', 'repositorio'],
  ]) {
    if (args[option]) query.set(field, args[option]);
  }
  return { method: 'POST', url: `${base}/api/documents?${query}`, headers };
}

/** The `origin` remote of the repository `cwd` is in, if any: the server checks it belongs to the project (ADR-016). */
export function remoteOf(cwd) {
  try {
    const remote = execFileSync('git', ['remote', 'get-url', 'origin'], { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], windowsHide: true });
    return remote.trim() || undefined;
  } catch {
    return undefined;
  }
}

/** Sends the file and returns the status with the parsed body, or the raw text when it is not JSON. */
export async function upload(args, env, fetchImpl = fetch) {
  const request = buildRequest(args, env);
  const bytes = await readFile(path.resolve(args.file));
  const response = await fetchImpl(request.url, { method: request.method, headers: request.headers, body: bytes });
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
    const commit = typeof data.commit === 'string' ? ` (commit ${data.commit.slice(0, 8)})` : '';
    const line = data.ruta
      ? `Documento ${data.id} registrado: ${data.archivo}${commit}`
      : `Documento ${data.id} actualizado a la versión ${data.version}: ${data.archivo}${commit}`;
    return { code: 0, lines: [line] };
  }
  const error = body?.error;
  if (typeof error === 'string') {
    // The 401 of the server has the OAuth shape: `error` and `error_description`.
    return { code: 1, lines: [`${error}: ${body.error_description ?? 'token rechazado'}. Pida otro ticket con request_upload, o revise KB_TOKEN.`] };
  }
  if (error?.code) {
    const lines = [`${error.code}: ${error.message}${error.sugerencia ? ` (sugerencia: ${error.sugerencia})` : ''}`];
    for (const problem of error.details?.problemas ?? []) lines.push(`- ${problem.campo}: ${problem.mensaje}`);
    for (const similar of error.details?.similar ?? []) lines.push(`- ya existe ${similar.id}: ${similar.titulo}`);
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
  if (!args['version-de'] && !args.repositorio) {
    const remote = remoteOf(process.cwd());
    if (remote) args.repositorio = remote;
  }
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
