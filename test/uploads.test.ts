import assert from 'node:assert/strict';
import { afterEach, beforeEach, test } from 'node:test';
import { KbError } from '../src/service/errors.ts';
import type { KnowledgeService } from '../src/service/knowledge-service.ts';
import { TICKET_MINUTES } from '../src/service/upload-tickets.ts';
import { ADMIN, actor, createFixture, type Fixture, openService } from './helpers.ts';

/** The upload tickets of `/kb:doc` (ADR-023): one use, a few minutes, for the contributor that asked. */

let fx: Fixture;
let service: KnowledgeService;
let clock: Date;
const DEV = actor('dfranco', 'contribuidor', ['ERP']);

beforeEach(async () => {
  fx = await createFixture();
  clock = new Date('2026-11-17T15:00:00Z');
  await fx.service.createUser(ADMIN, {
    user: 'dfranco',
    name: 'Domenica Franco',
    email: 'dfranco@test.local',
    role: 'contribuidor',
    projects: ['ERP'],
    validDays: 30,
  });
  service = await openService(fx, { now: () => clock });
});

afterEach(async () => {
  await fx.cleanup();
});

test('un contribuidor pide un ticket: sirve una vez, hasta que vence, y solo si su usuario sigue activo', async () => {
  const issued = await service.requestUpload(DEV);
  assert.match(issued.ticket, /^kbu_[\w-]{43}$/);
  assert.equal(issued.vence, new Date(clock.getTime() + TICKET_MINUTES * 60_000).toISOString());
  assert.equal('servidor' in issued, false, 'sin publicUrl, el script usa KB_URL');
  assert.equal((await service.uploadTicketUser(issued.ticket))?.usuario.user, 'dfranco');
  assert.equal(await service.uploadTicketUser(issued.ticket), undefined, 'se gasta al usarlo');

  const late = await service.requestUpload(DEV);
  clock = new Date(clock.getTime() + TICKET_MINUTES * 60_000);
  assert.equal(await service.uploadTicketUser(late.ticket), undefined, 'vencido');

  const revoked = await service.requestUpload(DEV);
  await fx.service.revokeUser(ADMIN, 'dfranco');
  assert.equal(await service.uploadTicketUser(revoked.ticket), undefined, 'de un usuario revocado');
  assert.equal(await service.uploadTicketUser('kb_no-es-un-ticket'), undefined);
});

test('un lector no pide tickets; con publicUrl el ticket dice a qué servidor subir; cada pedido queda auditado sin el ticket', async () => {
  await assert.rejects(service.requestUpload(actor('lee', 'lector', ['ERP'])), (error: unknown) => error instanceof KbError && error.code === 'FORBIDDEN');
  fx.config.publicUrl = 'https://kb.test:8787';
  const issued = await service.requestUpload(DEV);
  assert.equal(issued.servidor, 'https://kb.test:8787');
  // The month of the service's clock: every audit line follows it.
  const lines = (await fx.audit.read(clock.toISOString().slice(0, 7), { tool: 'request_upload', limit: 10 })).records;
  assert.deepEqual(
    lines.map((line) => [line.user, line.result, line.ids]),
    [
      ['dfranco', 'ok', ['USR-dfranco']],
      ['lee', 'error', []],
    ],
    'de la más nueva a la más vieja',
  );
  assert.ok(!JSON.stringify(lines).includes(issued.ticket), 'el ticket no llega a la auditoría');
});

test('cada usuario tiene a lo sumo cinco tickets abiertos: el sexto anula el más viejo', async () => {
  const tickets = [];
  for (let i = 0; i < 6; i++) tickets.push((await service.requestUpload(DEV)).ticket);
  assert.equal(await service.uploadTicketUser(tickets[0]!), undefined, 'el más viejo ya no sirve');
  for (const ticket of tickets.slice(1)) assert.ok(await service.uploadTicketUser(ticket));
});
