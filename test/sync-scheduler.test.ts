import assert from 'node:assert/strict';
import { appendFile } from 'node:fs/promises';
import path from 'node:path';
import { test } from 'node:test';
import { SyncScheduler, type ManualSync } from '../src/service/sync-scheduler.ts';
import type { PendingEdits } from '../src/service/sync.ts';
import { actor, ADMIN, createFixture, openService } from './helpers.ts';

const SECOND = 1000;
const NOTHING: PendingEdits = { paths: [], fingerprint: '' };

/** A vault where the test decides what is pending; committing clears it. */
class FakeVault implements ManualSync {
  pending = NOTHING;
  commits = 0;

  edit(fingerprint: string): void {
    this.pending = { paths: ['Proyectos/erp/PRY-ERP.md'], fingerprint };
  }

  async pendingManualChanges(): Promise<PendingEdits> {
    return this.pending;
  }

  async syncManualChanges(): Promise<string[]> {
    this.commits++;
    const { paths } = this.pending;
    this.pending = NOTHING;
    return paths;
  }
}

test('confirma las ediciones recién cuando dejaron de cambiar durante el periodo de calma', async () => {
  let clock = 0;
  const vault = new FakeVault();
  const scheduler = new SyncScheduler(vault, { intervalMs: 10 * SECOND, quietMs: 20 * SECOND, now: () => clock });

  assert.equal(await scheduler.tick(), 'clean');

  vault.edit('v1');
  assert.equal(await scheduler.tick(), 'waiting', 'primera vez que se ve la edición');
  clock = 10 * SECOND;
  assert.equal(await scheduler.tick(), 'waiting', '10 s sin cambios: todavía no');

  vault.edit('v2'); // the administrator saves again
  clock = 20 * SECOND;
  assert.equal(await scheduler.tick(), 'waiting', 'cambió: la espera vuelve a empezar');
  clock = 30 * SECOND;
  assert.equal(await scheduler.tick(), 'waiting');
  assert.equal(vault.commits, 0);

  clock = 40 * SECOND;
  assert.equal(await scheduler.tick(), 'committed', '20 s sin cambios desde el último guardado');
  assert.equal(vault.commits, 1);
  clock = 50 * SECOND;
  assert.equal(await scheduler.tick(), 'clean');
});

test('si la edición se deshace antes de confirmarse, no hay commit y la espera se reinicia', async () => {
  let clock = 0;
  const vault = new FakeVault();
  const scheduler = new SyncScheduler(vault, { intervalMs: 10 * SECOND, quietMs: 20 * SECOND, now: () => clock });

  vault.edit('v1');
  assert.equal(await scheduler.tick(), 'waiting');
  vault.pending = NOTHING; // the file went back to its committed content
  clock = 10 * SECOND;
  assert.equal(await scheduler.tick(), 'clean');

  vault.edit('v1'); // the same edit again: it is new, the wait starts over
  clock = 20 * SECOND;
  assert.equal(await scheduler.tick(), 'waiting');
  clock = 30 * SECOND;
  assert.equal(await scheduler.tick(), 'waiting');
  assert.equal(vault.commits, 0);
});

test('con el vault real: confirma tras la calma y sirve al instante los commits de otro proceso', async () => {
  const fx = await createFixture();
  try {
    let clock = Date.parse('2026-10-29T12:00:00.000Z');
    const service = await openService(fx, { now: () => new Date(clock) });
    const scheduler = new SyncScheduler(service, { intervalMs: 10 * SECOND, quietMs: 20 * SECOND, now: () => clock });
    const head = await fx.git.head();

    const project = await service.get(ADMIN, { id: 'PRY-ERP' });
    await appendFile(path.join(fx.config.vaultDir, ...project.ruta.split('/')), '\nEditado en Obsidian.\n', 'utf8');
    assert.equal(await scheduler.tick(), 'waiting');
    clock += 10 * SECOND;
    assert.equal(await scheduler.tick(), 'waiting');
    assert.equal(await fx.git.head(), head, 'nada confirmado todavía');
    assert.equal(service.status().ultima_sincronizacion, '2026-10-29T12:00:10.000Z', 'cada vuelta cuenta como sincronización');

    clock += 10 * SECOND;
    assert.equal(await scheduler.tick(), 'committed');
    assert.equal((await service.history(ADMIN, { id: 'PRY-ERP', limit: 1 })).commits[0]?.operation, 'manual');
    assert.deepEqual(await fx.git.changedPaths(), []);

    // Another process (the CLI) commits: the next tick serves it, with nothing manual pending.
    const created = await fx.service.create(actor('dev1', 'contribuidor'), { project: 'ERP', tipo: 'conocimiento', titulo: 'Cierre anual de inventario' });
    clock += 10 * SECOND;
    assert.equal(await scheduler.tick(), 'clean');
    assert.equal(service.status().served_commit, created.commit);
    assert.equal((await service.get(ADMIN, { id: created.id })).id, created.id);
  } finally {
    await fx.cleanup();
  }
});
