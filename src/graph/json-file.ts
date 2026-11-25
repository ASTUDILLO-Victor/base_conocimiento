import { randomBytes } from 'node:crypto';
import { mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';

/**
 * A JSON file next to the graphs that the server changes now and then (the graphs' configuration, the
 * builder's state). Every change reads, changes and writes it one at a time, so two requests never undo each
 * other's; it is checked on reading and on writing, written whole and then renamed over the old one, so a
 * reader (the builder, the backup) finds one or the other, never half.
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
      text = await readFile(this.file, 'utf8');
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
      await rename(temporary, this.file);
    } finally {
      await rm(temporary, { force: true });
    }
  }
}
