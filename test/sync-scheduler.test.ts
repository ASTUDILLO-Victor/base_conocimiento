import assert from 'node:assert/strict';
import { appendFile } from 'node:fs/promises';
import path from 'node:path';
import { test } from 'node:test';
import { setTimeout as delay } from 'node:timers/promises';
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

/** A vault whose check for pending edits is slow, to watch ticks overlap or not. */
class SlowVault implements ManualSync {
  calls = 0;
  active = 0;
  maxActive = 0;
  failFirst = false;

  async pendingManualChanges(): Promise<PendingEdits> {
    this.calls++;
    this.active++;
    this.maxActive = Math.max(this.maxActive, this.active);
    await delay(50);
    this.active--;
    if (this.failFirst && this.calls === 1) throw new Error('git no responde (simulado)');
    return NOTHING;
  }

  async syncManualChanges(): Promise<string[]> {
    return [];
  }
}

test('el sondeo corre solo, una vuelta lenta nunca se superpone con la siguiente y stop() espera la que está en curso', async () => {
  const vault = new SlowVault();
  const scheduler = new SyncScheduler(vault, { intervalMs: 10, quietMs: 0 });
  scheduler.start();
  scheduler.start(); // a second start keeps the same timer
  await delay(230);
  await scheduler.stop();

  assert.ok(vault.calls >= 2, `se esperaban varias vueltas, hubo ${vault.calls}`);
  assert.equal(vault.maxActive, 1, 'nunca dos vueltas a la vez');
  assert.equal(vault.active, 0, 'stop() esperó la vuelta en curso');
  const calls = vault.calls;
  await delay(60);
  assert.equal(vault.calls, calls, 'después de stop() no hay más vueltas');
});

/** A vault whose check fails on demand, to watch the back-off between failures. */
class FailingVault extends FakeVault {
  fail = false;

  override async pendingManualChanges(): Promise<PendingEdits> {
    if (this.fail) throw new Error('git no responde (simulado)');
    return super.pendingManualChanges();
  }
}

test('tras un fallo, el sondeo salta 1, 2, 4… vueltas antes de reintentar, avisa cada fallo con su cuenta, y se recupera', async () => {
  const vault = new FailingVault();
  const failures: number[] = [];
  const scheduler = new SyncScheduler(vault, { intervalMs: 10 * SECOND, quietMs: 0, now: () => 0, onError: (_error, count) => failures.push(count) });
  const results: string[] = [];
  vault.fail = true;
  for (let i = 0; i < 11; i++) results.push(await scheduler.tick());
  assert.deepEqual(results, ['failed', 'skipped', 'failed', 'skipped', 'skipped', 'failed', 'skipped', 'skipped', 'skipped', 'skipped', 'failed']);
  assert.deepEqual(failures, [1, 2, 3, 4]);

  vault.fail = false;
  assert.deepEqual([await scheduler.tick(), await scheduler.tick()], ['skipped', 'skipped'], 'la espera en curso se respeta');
  for (let i = 0; i < 6; i++) await scheduler.tick();
  assert.equal(await scheduler.tick(), 'clean', 'después de 8 saltos vuelve a sondear');
  vault.fail = true;
  assert.deepEqual(
    [await scheduler.tick(), await scheduler.tick(), await scheduler.tick()],
    ['failed', 'skipped', 'failed'],
    'un fallo nuevo empieza la cuenta de cero',
  );
  assert.deepEqual(failures.slice(4), [1, 2]);
});

test('un error en una vuelta se informa y el sondeo sigue', async () => {
  const vault = new SlowVault();
  vault.failFirst = true;
  const errors: unknown[] = [];
  const scheduler = new SyncScheduler(vault, { intervalMs: 10, quietMs: 0, onError: (error) => errors.push(error) });
  scheduler.start();
  await delay(200);
  await scheduler.stop();

  assert.equal(errors.length, 1);
  assert.match(String(errors[0]), /git no responde/);
  assert.ok(vault.calls >= 2, 'siguió sondeando después del error');
});
