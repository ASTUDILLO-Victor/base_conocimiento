import { rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { run } from './run.ts';

/**
 * graphify, run by the builder only on code (AST, no LLM nor API key): `extract --code-only --force` builds a
 * repository from scratch, `update --force` brings the last graph up to date (`--force`: a graph with fewer
 * nodes is written anyway; the server decides whether it accepts it). KB_GRAPHIFY names another program, for
 * tests or another installation.
 */

const BUILD_MS = 2 * 60 * 60_000;

export function graphifyProgram(env: NodeJS.ProcessEnv = process.env): string {
  return env['KB_GRAPHIFY']?.trim() || 'graphify';
}

/** The version graphify says it is: a different one makes every graph be built again from scratch. */
export async function graphifyVersion(program: string): Promise<string> {
  const out = await run(program, ['--version'], { timeoutMs: 60_000 });
  const version = /\d+\.\d+[^\s]*/.exec(out)?.[0];
  if (!version) throw new Error(`${program} --version no dijo su versión: ${out.trim().slice(0, 80)}`);
  return version;
}

/** The ignore file of a mirror: the lines of its profile and the repository's own exclusions. */
export async function writeIgnore(dir: string, lines: readonly string[]): Promise<void> {
  await writeFile(path.join(dir, '.graphifyignore'), `${lines.join('\n')}\n`, 'utf8');
}

/** Builds the graph of the mirror in `dir`, from scratch or up to date; returns its `graph.json`. */
export async function buildGraph(program: string, dir: string, fromScratch: boolean): Promise<string> {
  const out = path.join(dir, 'graphify-out');
  if (fromScratch) {
    await rm(out, { recursive: true, force: true });
    await run(program, ['extract', dir, '--code-only', '--force'], { cwd: dir, timeoutMs: BUILD_MS });
  } else {
    await run(program, ['update', dir, '--force'], { cwd: dir, timeoutMs: BUILD_MS });
  }
  return path.join(out, 'graph.json');
}
