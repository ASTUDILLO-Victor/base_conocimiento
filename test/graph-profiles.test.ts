import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { promisify } from 'node:util';
import { profileLines } from '../src/graph/config.ts';

/**
 * The php profile (SC-2026-012) over a tree shaped like Murano V2: what graphify leaves out, asked to git, which reads
 * ignore files with the same rules graphify 0.9.57 uses (negations included, the last line that matches wins).
 */

const run = promisify(execFile);

const LEFT_OUT = [
  'murano/library/Zend/Db/Adapter.php',
  'murano_ws/library/Zend/Soap/Server.php',
  'murano/library/PHPExcel/Classes/PHPExcel.php',
  'murano/library/dompdf-master/src/Dompdf.php',
  'murano_ws/library/SFTP/phpseclib/Net/SFTP.php',
  'murano_ws/library/Viamatica/Filter/HTMLPurifier/Lexer.php',
  'murano_ws/vendor/firebase/php-jwt/JWT.php',
  'murano/public/js/jquery/jquery-1.11.js',
  'murano/public/css/murano.css',
  'murano/public/index.php',
  'murano_ws/public/sendgrid-php/SendGrid.php',
  'murano/public/js/jsMurano/comun/tabla.min.js',
  'murano/data/cache/zend_cache---x',
  'docs/manual.md',
  '.claude/settings.json',
];

const KEPT = [
  'murano/application/modules/cxc/controllers/CobroController.php',
  'murano/application/modules/cxc/models/bo/Cobro.php',
  'murano/library/Viamatica/Util/Fecha.php',
  'murano/public/js/jsMurano/cxc/cobro.js',
  'murano_ws/application/modules/ws/models/Soap.php',
  'murano_ws/library/Viamatica/Filter/Texto.php',
];

test('el perfil php deja afuera el framework, las librerías de terceros, public/ salvo jsMurano, vendor y lo que no es código; deja adentro el código propio', async () => {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'kb-perfil-php-'));
  try {
    await run('git', ['init', '--quiet', dir], { windowsHide: true });
    const lines = await profileLines('php');
    assert.ok(lines.length > 10 && lines.every((line) => !line.startsWith('#')), 'sin comentarios ni blancos');
    await writeFile(path.join(dir, '.gitignore'), `${lines.join('\n')}\n`, 'utf8');
    for (const file of [...LEFT_OUT, ...KEPT]) {
      await mkdir(path.dirname(path.join(dir, file)), { recursive: true });
      await writeFile(path.join(dir, file), 'x\n', 'utf8');
    }
    // check-ignore prints the ignored paths and exits 1 when there is none.
    const { stdout } = await run('git', ['-C', dir, 'check-ignore', '--no-index', ...LEFT_OUT, ...KEPT], { windowsHide: true }).catch(
      (error: { stdout?: string }) => ({ stdout: error.stdout ?? '' }),
    );
    const ignored = new Set(stdout.split(/\r?\n/).filter(Boolean));
    assert.deepEqual(
      LEFT_OUT.filter((file) => !ignored.has(file)),
      [],
      'todo esto queda afuera',
    );
    assert.deepEqual(
      KEPT.filter((file) => ignored.has(file)),
      [],
      'y esto, adentro',
    );
  } finally {
    await rm(dir, { recursive: true, force: true, maxRetries: 3 });
  }
});
