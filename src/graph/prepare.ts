import { createHash } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { copyFile, mkdir, readFile, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { Worker } from 'node:worker_threads';
import { type CompactReport, compactGraph, GraphFormatError } from './compact.ts';
import { loadGraph } from './loaded.ts';
import { graphStats } from './stats.ts';

/**
 * Turning an uploaded `graph.json` into what the store keeps: the file itself, its compact form and its
 * statistics, in a folder of their own. A 100 MB graph takes seconds and a lot of memory to parse, so the
 * server does it in a worker thread with a memory ceiling, and goes on answering meanwhile.
 */

export interface PrepareInput {
  /** The uploaded `graph.json`. */
  file: string;
  /** The contracts between repositories: it may name nodes of other graphs. */
  overlay: boolean;
  /** Where to write the three files; created if missing. */
  outDir: string;
  maxBytes: number;
}

export interface PreparedGraph {
  dir: string;
  sha256: string;
  bytes: number;
  report: CompactReport;
  nodes: number;
  edges: number;
  communities: number;
  external: number;
}

export type PrepareFailure = 'formato' | 'tamano' | 'memoria';

export class GraphPrepareError extends Error {
  readonly reason: PrepareFailure;
  readonly problems: string[];
  constructor(reason: PrepareFailure, message: string, problems: string[] = []) {
    super(message);
    this.name = 'GraphPrepareError';
    this.reason = reason;
    this.problems = problems;
  }
}

export const GRAPH_FILE = 'graph.json';
export const COMPACT_FILE = 'compacto.json';
export const STATS_FILE = 'stats.json';

/** The SHA-256 of a file, read as a stream: telling an upload already stored needs neither the memory nor the worker. */
export async function fileSha256(file: string): Promise<string> {
  const hash = createHash('sha256');
  for await (const chunk of createReadStream(file)) hash.update(chunk as Buffer);
  return hash.digest('hex');
}

/** Checks, compacts and describes the graph in this thread; `prepareInWorker` is what the server calls. */
export async function prepareGraph(input: PrepareInput): Promise<PreparedGraph> {
  const { size } = await stat(input.file);
  if (size > input.maxBytes) {
    throw new GraphPrepareError('tamano', `el grafo pesa ${size} bytes y el máximo es ${input.maxBytes}`);
  }
  const content = await readFile(input.file);
  const sha256 = createHash('sha256').update(content).digest('hex');
  let raw: unknown;
  try {
    raw = JSON.parse(content.toString('utf8').replace(/^﻿/, ''));
  } catch (error) {
    throw new GraphPrepareError('formato', `no es JSON válido: ${(error as Error).message}`);
  }
  let compacted: ReturnType<typeof compactGraph>;
  try {
    compacted = compactGraph(raw, { overlay: input.overlay });
  } catch (error) {
    if (error instanceof GraphFormatError) throw new GraphPrepareError('formato', error.message, error.problems);
    throw error;
  }
  const stats = graphStats(loadGraph(compacted.graph));
  await mkdir(input.outDir, { recursive: true });
  await copyFile(input.file, path.join(input.outDir, GRAPH_FILE));
  await writeFile(path.join(input.outDir, COMPACT_FILE), JSON.stringify(compacted.graph));
  await writeFile(path.join(input.outDir, STATS_FILE), JSON.stringify(stats));
  return {
    dir: input.outDir,
    sha256,
    bytes: size,
    report: compacted.report,
    nodes: stats.nodos,
    edges: stats.aristas,
    communities: stats.comunidades,
    external: stats.externos,
  };
}

/** The worker's entry point, next to this file and with its extension (`.ts` from the sources, `.js` once built). */
const WORKER = new URL(`./prepare-worker${path.extname(new URL(import.meta.url).pathname)}`, import.meta.url);

export type WorkerReply = { ok: true; prepared: PreparedGraph } | { ok: false; reason: PrepareFailure | 'interno'; message: string; problems: string[] };

/** `prepareGraph` in a worker thread that may use up to `memoryMb`: a graph that needs more is refused, not the server. */
export function prepareInWorker(input: PrepareInput, memoryMb: number): Promise<PreparedGraph> {
  return new Promise((resolve, reject) => {
    let replied = false;
    const worker = new Worker(WORKER, { workerData: input, resourceLimits: { maxOldGenerationSizeMb: memoryMb } });
    worker.once('message', (reply: WorkerReply) => {
      replied = true;
      if (reply.ok) resolve(reply.prepared);
      else if (reply.reason === 'interno') reject(new Error(reply.message));
      else reject(new GraphPrepareError(reply.reason, reply.message, reply.problems));
    });
    worker.once('error', (error: NodeJS.ErrnoException) => {
      replied = true;
      if (error.code === 'ERR_WORKER_OUT_OF_MEMORY') {
        reject(new GraphPrepareError('memoria', `procesar el grafo necesita más de ${memoryMb} MB de memoria`));
      } else reject(error);
    });
    worker.once('exit', (code) => {
      if (!replied) reject(new Error(`el proceso del grafo terminó sin responder (código ${code})`));
    });
  });
}
