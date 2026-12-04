import { randomBytes } from 'node:crypto';
import { mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';

/**
 * What Windows answers while someone else has the file open: renaming over a file that a reader holds
 * fails with EPERM, and reading one held without sharing, with EBUSY. The reader is another request of
 * this server, the builder, the backup or the antivirus, and it lets go in milliseconds.
 */
const HELD = new Set(['EPERM', 'EBUSY', 'EACCES']);
/** The waits between one attempt and the next: ten attempts in about two seconds. */
const WAITS_MS = [10, 20, 40, 80, 160, 320, 500, 500, 500];

function heldBy(error: unknown): string | undefined {
  const code = (error as NodeJS.ErrnoException).code;
  return code !== undefined && HELD.has(code) ? code : undefined;
}

/** Runs `operation` again while the file is held by someone else; when it never lets go, says which file. */
export async function whenFree<R>(file: string, verb: 'leer' | 'escribir', operation: () => Promise<R>): Promise<R> {
  for (const wait of WAITS_MS) {
    try {
      return await operation();
    } catch (error) {
      if (!heldBy(error)) throw error;
      await delay(wait);
    }
  }
  try {
    return await operation();
  } catch (error) {
    const code = heldBy(error);
    if (!code) throw error;
    throw new Error(
      `No se pudo ${verb} ${file}: sigue ocupado tras ${WAITS_MS.length + 1} intentos (${code}). Otro proceso lo tiene abierto, o la cuenta del servidor no tiene permiso sobre el archivo.`,
      { cause: error },
    );
  }
}

/**
 * A JSON file next to the graphs that the server changes now and then (the graphs' configuration, the
 * builder's state). Every change reads, changes and writes it one at a time, so two requests never undo each
 * other's; it is checked on reading and on writing, written whole and then renamed over the old one, so a
 * reader (the builder, the backup) finds one or the other, never half. A reader that holds the file for a
 * moment does not fail the change: the reading and the renaming wait for it and try again.
 */
export class JsonFile<T> {
  readonly file: string;
  readonly #parse: (raw: unknown, file: string) => T;
  readonly #empty: () => T;
  #tail: Promise<unknown> = Promise.resolve();

  constructor(file: string, parse: (raw: unknown, file: string) => T, empty: () => T) {
    this.file = file;
    this.#parse = parse;
    this.#empty = empty;
  }

  /** The content on disk, checked; the empty one when there is no file. */
  async read(): Promise<T> {
    let text: string;
    try {
      text = await whenFree(this.file, 'leer', () => readFile(this.file, 'utf8'));
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') return this.#empty();
      throw error;
    }
    let raw: unknown;
    try {
      raw = JSON.parse(text);
    } catch (error) {
      throw new Error(`${this.file} no es JSON válido: ${(error as Error).message}`);
    }
    return this.#parse(raw, this.file);
  }

  /** Applies `change` to the current content and writes what it returns; `result` goes back to the caller. */
  update<R>(change: (current: T) => { next: T; result: R }): Promise<R> {
    const run = this.#tail.then(async () => {
      const { next, result } = change(await this.read());
      await this.#write(next);
      return result;
    });
    this.#tail = run.catch(() => undefined);
    return run;
  }

  async #write(content: T): Promise<void> {
    const checked = this.#parse(content, this.file);
    await mkdir(path.dirname(this.file), { recursive: true });
    const temporary = `${this.file}.${randomBytes(4).toString('hex')}.tmp`;
    try {
      await writeFile(temporary, `${JSON.stringify(checked, null, 2)}\n`, 'utf8');
      await whenFree(this.file, 'escribir', () => rename(temporary, this.file));
    } finally {
      await rm(temporary, { force: true });
    }
  }
}
