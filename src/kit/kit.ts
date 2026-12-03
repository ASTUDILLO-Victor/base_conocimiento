import { readFileSync } from 'node:fs';
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { ZipFile } from './zip.ts';

/**
 * The kit of Claude Code (ADR-021) as this server hands it out (SC-2026-033): the `kit/` folder of its own
 * code, the same one `src/kit/` and `dist/kit/` find two levels above them.
 */
export const KIT_DIR = fileURLToPath(new URL('../../kit/', import.meta.url));

/** The kit's version is the plugin's: the one `claude plugin` installs and the installer sends in `X-KB-Kit`. */
export const KIT_VERSION = (JSON.parse(readFileSync(path.join(KIT_DIR, 'plugins', 'kb', '.claude-plugin', 'plugin.json'), 'utf8')) as { version: string })
  .version;

/** The folder the archive holds everything in: extracted to `C:\`, it is the `C:\kb-kit` the guides name. */
export const KIT_FOLDER = 'kb-kit';

/** What the installer reads to know the server without asking: its address and how Claude Code enters. */
export const SERVER_FILE = 'servidor.json';

/** A version as the kit writes it (x.y.z). */
const VERSION_SHAPE = /^(\d{1,4})\.(\d{1,4})\.(\d{1,4})$/;

/** The version in a request header, or undefined when it is not one. */
export function kitVersionOf(header: string | undefined): string | undefined {
  const value = header?.trim();
  return value && VERSION_SHAPE.test(value) ? value : undefined;
}

/** Negative when `a` comes before `b`, number by number (0.10.0 comes after 0.9.0). */
export function compareVersions(a: string, b: string): number {
  const left = VERSION_SHAPE.exec(a)?.slice(1).map(Number) ?? [];
  const right = VERSION_SHAPE.exec(b)?.slice(1).map(Number) ?? [];
  for (let index = 0; index < 3; index++) {
    const difference = (left[index] ?? 0) - (right[index] ?? 0);
    if (difference) return difference;
  }
  return 0;
}

/** Every file of the kit's folder, under `kb-kit/`, in a stable order. */
export async function kitFiles(dir: string = KIT_DIR): Promise<ZipFile[]> {
  const entries = await readdir(dir, { recursive: true, withFileTypes: true });
  const files = entries.filter((entry) => entry.isFile()).map((entry) => path.join(entry.parentPath, entry.name));
  files.sort();
  return Promise.all(
    files.map(async (file) => ({
      name: `${KIT_FOLDER}/${path.relative(dir, file).split(path.sep).join('/')}`,
      data: await readFile(file),
    })),
  );
}
