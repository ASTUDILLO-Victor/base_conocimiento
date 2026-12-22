import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdir, mkdtemp, readFile, rm, utimes, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { promisify } from 'node:util';
import { git as builderGit } from '../src/builder/git.ts';
import { KbError } from '../src/service/errors.ts';
import { LocalGit } from '../src/vault/git.ts';
import { ADMIN, createFixture, openService } from './helpers.ts';

const run = promisify(execFile);

test('un commit con rutas de más de 260 caracteres funciona aunque el vault esté en una carpeta profunda', async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), 'kb-git-largo-'));
  try {
    const git = new LocalGit(root);
    await git.init();
    const file = `Proyectos/${'p'.repeat(100)}/Modulos/${'m'.repeat(100)}/doc/DOC-ERP-20261028-ABCD casos-de-prueba.md`;
    assert.ok(path.join(root, file).length > 260);
    await mkdir(path.dirname(path.join(root, ...file.split('/'))), { recursive: true });
    await writeFile(path.join(root, ...file.split('/')), '# caso\n', 'utf8');
    assert.match(await git.commitPaths([file], 'kb(documento): prueba', { name: 'Admin', email: 'admin@test.local' }), /^[0-9a-f]{40}$/);
  } finally {
    await rm(root, { recursive: true, force: true, maxRetries: 3 });
  }
});

test('un commit con cientos de rutas no depende del límite de la línea de comandos', async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), 'kb-git-'));
  try {
    const git = new LocalGit(root);
    await git.init();
    const folder = 'Proyectos/muranov2-erp/Modulos/contabilidad/Opciones';
    await mkdir(path.join(root, ...folder.split('/')), { recursive: true });
    const paths = Array.from({ length: 300 }, (_, i) => `${folder}/OPC-ERP-CON-OPCION-CON-NOMBRE-LARGO-${String(i).padStart(3, '0')}.md`);
    assert.ok(paths.join(' ').length > 20_000);
    for (const file of paths) await writeFile(path.join(root, ...file.split('/')), `# ${file}\n`, 'utf8');
    await writeFile(path.join(root, 'fuera-del-commit.md'), 'pendiente\n', 'utf8');

    const sha = await git.commitPaths(paths, 'kb(migrar): prueba', { name: 'Admin', email: 'admin@test.local' }, { 'KB-Operation': 'migrar-engram' });
    assert.match(sha, /^[0-9a-f]{40}$/);
    assert.deepEqual(await git.changedPaths(), ['fuera-del-commit.md']);
    const [last] = await git.log({ limit: 1 });
    assert.equal(last?.operation, 'migrar-engram');
  } finally {
    await rm(root, { recursive: true, force: true, maxRetries: 3 });
  }
});

test('check() distingue una carpeta sin git de un repositorio que no admite commits: merge a medias, lock viejo o carpeta de otro usuario', async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), 'kb-git-estado-'));
  try {
    const git = new LocalGit(root);
    assert.equal((await git.check())?.kind, 'no-repo');
    assert.equal(await git.isRepository(), false);
    assert.equal((await new LocalGit(path.join(root, 'no-existe')).check())?.kind, 'no-repo');

    await git.init();
    assert.equal(await git.check(), undefined);
    assert.equal(await git.isRepository(), true);

    const mergeHead = path.join(root, '.git', 'MERGE_HEAD');
    await writeFile(mergeHead, `${'a'.repeat(40)}\n`);
    assert.deepEqual([(await git.check())?.kind, (await git.check())?.code], ['blocked', 'merge']);
    assert.match((await git.check())?.detail ?? '', /merge pendiente/);
    assert.equal(await git.isRepository(), true, 'bloqueado sigue siendo un repositorio');
    await rm(mergeHead);

    const lock = path.join(root, '.git', 'index.lock');
    await writeFile(lock, '');
    assert.equal(await git.check(), undefined, 'un lock reciente es otro git trabajando');
    const old = new Date(Date.now() - 5 * 60_000);
    await utimes(lock, old, old);
    assert.equal((await git.check())?.code, 'lock');
    assert.match((await git.check())?.detail ?? '', /index\.lock lleva 5 min/);
    await rm(lock);

    // git treats a folder owned by another account as unsafe; the test asks git to pretend, with no global config that could allow it.
    const foreign = new LocalGit(root, {
      GIT_TEST_ASSUME_DIFFERENT_OWNER: '1',
      GIT_CONFIG_GLOBAL: path.join(root, 'sin-config-global'),
      GIT_CONFIG_SYSTEM: path.join(root, 'sin-config-de-sistema'),
    });
    const ownership = await foreign.check();
    assert.deepEqual([ownership?.kind, ownership?.code], ['blocked', 'propiedad']);
    assert.match(ownership?.detail ?? '', /safe\.directory/, 'con el comando que git sugiere');

    // A git that cannot even start (here, the vault's path is a file) says nothing on stderr: the detail is the error's.
    const file = path.join(root, 'no-es-carpeta');
    await writeFile(file, 'x');
    const unstarted = await new LocalGit(file).check();
    assert.deepEqual([unstarted?.kind, unstarted?.code], ['blocked', 'git']);
    assert.notEqual(unstarted?.detail.trim(), '', 'nunca un «El vault no admite escrituras:» sin el porqué');
  } finally {
    await rm(root, { recursive: true, force: true, maxRetries: 3 });
  }
});

test('bundle() produce un archivo del que git clona la misma historia; listTree(), commitCount() y branch() leen el commit, no el disco', async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), 'kb-git-bundle-'));
  try {
    const vault = path.join(root, 'vault');
    await mkdir(vault);
    const git = new LocalGit(vault);
    await git.init();
    const files = ['Proyectos/muranov2-erp/PRY-ERP.md', 'Proyectos/muranov2-erp/Modulos/cxc/doc/DOC-ERP-20261028-H6DY manual de usuario.md'];
    for (const file of files) {
      await mkdir(path.dirname(path.join(vault, ...file.split('/'))), { recursive: true });
      await writeFile(path.join(vault, ...file.split('/')), `# ${file}\n`, 'utf8');
    }
    const author = { name: 'Admin', email: 'admin@test.local' };
    await git.commitPaths([files[0]!], 'kb(proyecto): PRY-ERP', author);
    const head = await git.commitPaths([files[1]!], 'kb(documento): manual', author);
    await writeFile(path.join(vault, 'sin-commit.md'), 'pendiente\n', 'utf8');

    // git lists the tree in byte order of the path, whatever the order of the commits.
    const tree = [...files].sort();
    assert.deepEqual(await git.listTree(), tree, 'con el espacio del nombre intacto y sin el archivo sin commit');
    assert.deepEqual(await git.listTree('HEAD~1'), [files[0]]);
    assert.equal(await git.commitCount(), 2);
    assert.equal(await git.branch(), 'main');

    const bundle = path.join(root, 'vault.bundle');
    await git.bundle(bundle);
    // `bundle verify` needs a repository to check the bundle's prerequisites against.
    await run('git', ['bundle', 'verify', bundle], { cwd: vault, windowsHide: true });
    const clone = path.join(root, 'clon');
    const restored = await LocalGit.cloneBundle(bundle, clone);
    assert.equal(restored.dir, clone);
    assert.equal((await run('git', ['remote'], { cwd: clone, windowsHide: true })).stdout.trim(), '', 'el clon no apunta al bundle como remoto');
    for (const [key, value] of [
      ['core.longpaths', 'true'],
      ['core.autocrlf', 'false'],
      ['core.safecrlf', 'false'],
    ]) {
      assert.equal((await run('git', ['config', key!], { cwd: clone, windowsHide: true })).stdout.trim(), value, key);
    }
    assert.equal(await restored.head(), head);
    assert.deepEqual(await restored.listTree(), tree);
    assert.deepEqual(await restored.changedPaths(), [], 'lo editado sin commit no viaja en el bundle');
    assert.equal(await restored.branch(), 'main');
    await run('git', ['checkout', '--quiet', '--detach'], { cwd: clone, windowsHide: true });
    assert.equal(await restored.branch(), '', 'con HEAD suelto no hay rama que nombrar');
  } finally {
    await rm(root, { recursive: true, force: true, maxRetries: 3 });
  }
});

test('deletedPaths() lista los commits que borraron archivos, del más nuevo al más viejo, con su padre; showBytes() devuelve el adjunto intacto', async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), 'kb-git-borrados-'));
  try {
    const git = new LocalGit(root);
    await git.init();
    const author = { name: 'Admin', email: 'admin@test.local' };
    const note = 'Proyectos/erp/Modulos/cxc/doc/DOC-ERP-20261028-H6DY manual de usuario.md';
    const attachment = 'Proyectos/erp/Modulos/cxc/doc/DOC-ERP-20261028-H6DY manual de usuario.pdf';
    const other = 'Proyectos/erp/Modulos/cxc/MOD-ERP-CXC.md';
    const bytes = Buffer.from([0x25, 0x50, 0x44, 0x46, 0x00, 0xff, 0xfe, 0x0d, 0x0a, 0x80]);
    await mkdir(path.join(root, 'Proyectos', 'erp', 'Modulos', 'cxc', 'doc'), { recursive: true });
    await writeFile(path.join(root, ...note.split('/')), '---\nid: DOC-ERP-20261028-H6DY\n---\n# Manual\n', 'utf8');
    await writeFile(path.join(root, ...attachment.split('/')), bytes);
    await writeFile(path.join(root, ...other.split('/')), '# Módulo\n', 'utf8');
    const created = await git.commitPaths([note, attachment, other], 'kb(documento): alta', author);
    assert.deepEqual(await git.deletedPaths({ limit: 10 }), [], 'todavía nada borrado');

    await rm(path.join(root, ...other.split('/')));
    const firstDeletion = await git.commitPaths([other], 'kb(eliminar): MOD-ERP-CXC', author);
    await rm(path.join(root, ...note.split('/')));
    await rm(path.join(root, ...attachment.split('/')));
    const secondDeletion = await git.commitPaths([note, attachment], 'kb(eliminar): DOC-ERP-20261028-H6DY', author);

    const bare = (commits: Awaited<ReturnType<typeof git.deletedPaths>>) => commits.map(({ sha, parent, paths }) => ({ sha, parent, paths }));
    assert.deepEqual(bare(await git.deletedPaths({ limit: 10 })), [
      { sha: secondDeletion, parent: firstDeletion, paths: [note, attachment] },
      { sha: firstDeletion, parent: created, paths: [other] },
    ]);
    assert.deepEqual(bare(await git.deletedPaths({ limit: 10, pathspecs: [':(glob)**/MOD-ERP-CXC.md', ':(glob)**/MOD-ERP-CXC *'] })), [
      { sha: firstDeletion, parent: created, paths: [other] },
    ]);
    assert.deepEqual(bare(await git.deletedPaths({ limit: 10, pathspecs: [':(glob)**/DOC-ERP-20261028-H6DY.*', ':(glob)**/DOC-ERP-20261028-H6DY *'] })), [
      { sha: secondDeletion, parent: firstDeletion, paths: [note, attachment] },
    ]);
    assert.deepEqual(bare(await git.deletedPaths({ limit: 1 })), [{ sha: secondDeletion, parent: firstDeletion, paths: [note, attachment] }]);
    const [, second] = await git.deletedPaths({ limit: 2 });
    assert.equal(second?.sha, firstDeletion);
    assert.equal(second?.subject, 'kb(eliminar): MOD-ERP-CXC');
    assert.ok(second?.author && /^\d{4}-\d{2}-\d{2}T/.test(second.date), 'dice quién y cuándo');

    assert.ok((await git.showBytes(firstDeletion, attachment)).equals(bytes), 'bytes idénticos, sin pasar por utf8');
    assert.equal(await git.show(firstDeletion, note), '---\nid: DOC-ERP-20261028-H6DY\n---\n# Manual\n');
    await assert.rejects(git.showBytes(secondDeletion, attachment), 'en el commit del borrado el archivo ya no está');
  } finally {
    await rm(root, { recursive: true, force: true, maxRetries: 3 });
  }
});

test('los git del servidor, el del vault y el del constructor, no heredan ninguna variable KB_*, escrita como se escriba; el del constructor recibe por nombre la cuenta de un constructor aparte (SC-2026-040, criterio 3; SC-2026-048, criterio 2)', async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), 'kb-git-entorno-'));
  const secrets = {
    kb_respaldo_clave: 'la clave del respaldo',
    Kb_Db_Password: 'la de la base',
    KB_TOKEN: 'kb_un-token',
    KB_GITLAB_TOKEN: 'glpat-del-entorno',
  };
  const names = ['KB_RESPALDO_CLAVE', 'KB_DB_PASSWORD', ...Object.keys(secrets), 'PRUEBA_VISIBLE', 'PRUEBA_SALIDA'];
  const saved = Object.fromEntries(names.map((name) => [name, process.env[name]]));
  // biome-ignore lint/suspicious/noTemplateCurlyInString: shell syntax, expanded by the hook's shell, not by JavaScript.
  const show = '"${kb_respaldo_clave-ausente}|${Kb_Db_Password-ausente}|${KB_TOKEN-ausente}|${KB_GITLAB_TOKEN-ausente}|${PRUEBA_VISIBLE-ausente}"';
  try {
    const vault = path.join(root, 'vault');
    await mkdir(vault);
    const git = new LocalGit(vault);
    await git.init();
    // A hook that writes what its git got: `post-commit` runs even with --no-verify.
    const hooks = path.join(root, 'hooks');
    await mkdir(hooks);
    await writeFile(path.join(hooks, 'post-commit'), `#!/bin/sh\nprintf '%s' ${show} > "$PRUEBA_SALIDA"\n`, { mode: 0o755 });
    await run('git', ['config', 'core.hooksPath', hooks.replaceAll('\\', '/')], { cwd: vault, windowsHide: true });
    const out = path.join(root, 'entorno.txt');
    // In Windows a variable has one name whatever its case: the ones of this console go first, so the test's keep the
    // case they are written in, as in a server started with `$env:kb_respaldo_clave`.
    for (const name of ['KB_RESPALDO_CLAVE', 'KB_DB_PASSWORD', ...Object.keys(secrets)]) delete process.env[name];
    Object.assign(process.env, secrets, { PRUEBA_VISIBLE: 'si', PRUEBA_SALIDA: out });
    await writeFile(path.join(vault, 'nota.md'), '# Nota\n', 'utf8');
    await git.commitPaths(['nota.md'], 'una nota', { name: 'Ana', email: 'ana@test.local' });
    assert.equal(await readFile(out, 'utf8'), 'ausente|ausente|ausente|ausente|si', 'el del vault, ninguna');

    const seen = await builderGit(['-c', `alias.entorno=!printf '%s' ${show}`, 'entorno'], { cwd: vault, timeoutMs: 30_000 });
    assert.equal(seen.trim(), 'ausente|ausente|ausente|glpat-del-entorno|si', 'el del constructor, solo la cuenta que su ayudante lee');
  } finally {
    for (const name of names) {
      if (saved[name] === undefined) delete process.env[name];
      else process.env[name] = saved[name];
    }
    await rm(root, { recursive: true, force: true, maxRetries: 3 });
  }
});

/**
 * A git that answers as git, except once: while the file named in KB_GIT_COLGAR exists, the first call whose arguments
 * name what the file says (any call, when it is empty) removes it and never answers.
 */
const HANGING_GIT = [
  "import { existsSync, readFileSync, unlinkSync } from 'node:fs';",
  "import { spawnSync } from 'node:child_process';",
  'const flag = process.env.KB_GIT_COLGAR;',
  "const wanted = flag && existsSync(flag) ? readFileSync(flag, 'utf8').trim() : undefined;",
  'if (wanted !== undefined && (wanted === "" || process.argv.slice(2).includes(wanted))) {',
  '  unlinkSync(flag);',
  '  setInterval(() => undefined, 60_000);',
  '} else {',
  "  const result = spawnSync('git', process.argv.slice(2), { stdio: 'inherit' });",
  '  process.exit(result.status ?? 1);',
  '}',
].join('\n');

test('un git del vault que no responde se corta a su plazo: el pedido falla con un error claro, el candado se libera y el estado lo dice una hora (SC-2026-041)', {
  timeout: 180_000,
}, async () => {
  const fx = await createFixture();
  try {
    const flag = path.join(fx.root, 'colgar-una-vez');
    const shim = path.join(fx.root, 'git-que-se-cuelga.mjs');
    await writeFile(shim, HANGING_GIT, 'utf8');
    const git = new LocalGit(fx.config.vaultDir, { KB_GIT_COLGAR: flag }, { program: process.execPath, prefix: [shim], timeoutMs: 2000 });
    const service = await openService(fx, { git });
    const draft = (titulo: string) => ({
      project: 'ERP',
      tipo: 'conocimiento' as const,
      titulo,
      secciones: { Descripción: `${titulo}: una nota de la prueba.` },
    });
    const first = await service.create(ADMIN, draft('Antes de que git se cuelgue'));
    const failsWith = (code: string) => (error: unknown) => {
      assert.ok(error instanceof KbError, String(error));
      assert.equal(error.code, code, error.message);
      assert.match(error.message, /git no respondió en 2 s/);
      return true;
    };

    // The check of the vault before a write: the write is refused, saying why.
    await writeFile(flag, '', 'utf8');
    const started = Date.now();
    await assert.rejects(service.create(ADMIN, draft('Mientras git no responde')), failsWith('WRITE_FAILED'));
    assert.ok(Date.now() - started < 15_000, 'no espera más que su plazo');
    assert.match(service.status().avisos.join('\n'), /git no respondió en 2 s/, 'el estado, y con él Salud, lo dice');
    assert.ok(service.probe().avisos.includes('git_sin_respuesta'));
    // The commit itself, and a read of the history: GIT_TIMEOUT, 503 by HTTP.
    await writeFile(flag, 'commit', 'utf8');
    await assert.rejects(service.create(ADMIN, draft('Cuando el commit no responde')), failsWith('GIT_TIMEOUT'));
    await writeFile(flag, 'log', 'utf8');
    await assert.rejects(service.history(ADMIN, { id: first.id, limit: 5 }), failsWith('GIT_TIMEOUT'));

    const after = await service.create(ADMIN, draft('Después de que git se cortó'));
    assert.match(after.commit ?? '', /^[0-9a-f]{40}$/, 'el candado quedó libre: la siguiente escritura pasa');
    const listed = JSON.stringify(await service.list(ADMIN, { project: 'ERP', limit: 50 }));
    assert.doesNotMatch(listed, /Mientras git|Cuando el commit/, 'lo que no se confirmó no quedó');
    // An hour later, the notice is gone.
    const later = await openService(fx, { git, now: () => new Date(Date.now() + 61 * 60_000) });
    assert.doesNotMatch(later.status().avisos.join('\n'), /git no respondió/);
    assert.ok(!later.probe().avisos.includes('git_sin_respuesta'));
  } finally {
    await fx.cleanup();
  }
});
