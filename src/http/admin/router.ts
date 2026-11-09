import { requireBearerAuth, type OAuthTokenVerifier } from '@modelcontextprotocol/express';
import express, { type Request, type RequestHandler, Router } from 'express';
import { ROLES, type Actor } from '../../access/roles.ts';
import type { KbConfig } from '../../config.ts';
import { SUPPORTED_FORMATS } from '../../knowledge/documents.ts';
import { SECTIONS } from '../../knowledge/templates.ts';
import { AGENT_CREATABLE_TYPES, ENTRY_TYPES } from '../../knowledge/types.ts';
import { createEntryInput, proposeInput, restoreInput, reviewInput, updateEntryInput } from '../../mcp/schemas.ts';
import { KbError } from '../../service/errors.ts';
import type { KnowledgeService } from '../../service/knowledge-service.ts';
import { requirePanelAccess, watchRejectedTokens } from '../auth.ts';
import { apiNotFound } from '../errors.ts';
import { LIMITED, panelGate, panelRequestContext, rateLimit } from '../middleware.ts';
import {
  auditExportQuery,
  auditQuery,
  documentQuery,
  documentsQuery,
  documentVersionQuery,
  entriesQuery,
  historyQuery,
  moduleBody,
  newUserBody,
  projectBody,
  projectHistoryQuery,
  proposalsQuery,
  relatedQuery,
  renewBody,
  searchQuery,
  sectionQuery,
  userPatchBody,
} from './schemas.ts';

/**
 * `/api/admin`: the administration panel's API (ADR-015). Every route goes through the same chain (the
 * panel's listener, a limit per address before authentication, the token, a reviewer's or
 * administrator's role and a request context) and calls one use case of the facade: the rules live in
 * the service (ADR-014), which is what keeps a reviewer out of the administrator's routes.
 */
export function createAdminRouter(service: KnowledgeService, verifier: OAuthTokenVerifier, config: KbConfig, ownListener: boolean): Router {
  const router = Router();
  router.use(
    panelGate(ownListener),
    rateLimit(
      config.limits.requestsPerMinutePerIp,
      (req) => req.ip ?? 'desconocido',
      () => ({ ok: false, error: { code: 'RATE_LIMITED', message: LIMITED } }),
    ),
    watchRejectedTokens(service, 'panel'),
    requireBearerAuth({ verifier }),
    requirePanelAccess,
    panelRequestContext,
  );

  /** Answers `{ ok, served_commit, data }` with what the use case returned. */
  const route =
    (handler: (req: Request, actor: Actor) => Promise<unknown>, status = 200): RequestHandler =>
    async (req, res) => {
      const data = await handler(req, res.locals['actor'] as Actor);
      res.status(status).json({ ok: true, served_commit: service.servedCommit(), data });
    };
  const id = (req: Request) => String(req.params['id']);

  // ---------------------------------------------------------------- session, vault and audit trail
  router.get(
    '/me',
    route((_req, actor) => service.getUser(actor, actor.user)),
  );
  router.get(
    '/config',
    route(async () => ({
      limites: {
        maxBodyBytes: config.limits.maxBodyBytes,
        maxDocumentBytes: config.limits.maxDocumentBytes,
        maxOperations: config.limits.maxOperations,
      },
      formatos: SUPPORTED_FORMATS,
      roles: ROLES,
      tipos: ENTRY_TYPES,
      tipos_creables: AGENT_CREATABLE_TYPES,
      secciones: SECTIONS,
    })),
  );
  router.get(
    '/status',
    route((_req, actor) => service.vaultStatus(actor)),
  );
  router.get(
    '/health',
    route((_req, actor) => service.auditVault(actor)),
  );
  router.post(
    '/vault/sync',
    route((_req, actor) => service.sync(actor)),
  );
  router.post(
    '/vault/reload',
    route((_req, actor) => service.reloadIndex(actor)),
  );
  router.get(
    '/audit/verify',
    route((_req, actor) => service.verifyAudit(actor)),
  );
  router.get(
    '/audit/months',
    route((_req, actor) => service.auditMonths(actor)),
  );
  router.get(
    '/audit/events',
    route((req, actor) => service.auditEvents(actor, auditQuery.parse(req.query))),
  );
  router.get('/audit/export', async (req, res) => {
    const file = await service.auditExport(res.locals['actor'] as Actor, auditExportQuery.parse(req.query));
    res.set({
      'Content-Type': 'application/x-ndjson; charset=utf-8',
      'Content-Disposition': `attachment; filename*=UTF-8''${encodeURIComponent(file.archivo)}`,
    });
    res.send(file.lineas.map((line) => `${line}\n`).join(''));
  });

  // ---------------------------------------------------------------- users
  router.get(
    '/users',
    route((_req, actor) => service.listUsers(actor)),
  );
  router.post(
    '/users',
    route((req, actor) => {
      const body = newUserBody.parse(req.body);
      return service.createUser(actor, {
        user: body.usuario,
        name: body.nombre,
        email: body.email,
        role: body.rol,
        projects: body.proyectos,
        validDays: body.dias,
      });
    }, 201),
  );
  router.get(
    '/users/:user',
    route((req, actor) => service.getUser(actor, String(req.params['user']))),
  );
  router.patch(
    '/users/:user',
    route((req, actor) => {
      const body = userPatchBody.parse(req.body);
      return service.updateUser(actor, String(req.params['user']), {
        ...(body.nombre !== undefined ? { name: body.nombre } : {}),
        ...(body.email !== undefined ? { email: body.email } : {}),
        ...(body.rol !== undefined ? { role: body.rol } : {}),
        ...(body.proyectos !== undefined ? { projects: body.proyectos } : {}),
        ...(body.vence !== undefined ? { expires: body.vence } : {}),
      });
    }),
  );
  router.post(
    '/users/:user/renew',
    route((req, actor) => service.renewToken(actor, String(req.params['user']), renewBody.parse(req.body ?? {}).dias)),
  );
  router.delete(
    '/users/:user',
    route((req, actor) => service.revokeUser(actor, String(req.params['user']))),
  );

  // ---------------------------------------------------------------- projects and modules
  router.get(
    '/projects',
    route((_req, actor) => service.listProjects(actor)),
  );
  router.post(
    '/projects',
    route((req, actor) => service.createProject(actor, projectBody.parse(req.body)), 201),
  );
  router.get(
    '/projects/:codigo',
    route((req, actor) => service.project(actor, { project: String(req.params['codigo']) })),
  );
  router.get(
    '/projects/:codigo/modules',
    route((req, actor) => service.listModules(actor, { project: String(req.params['codigo']) })),
  );
  router.get(
    '/projects/:codigo/history',
    route((req, actor) => service.history(actor, { project: String(req.params['codigo']), ...projectHistoryQuery.parse(req.query) })),
  );
  router.post(
    '/projects/:codigo/modules',
    route((req, actor) => {
      const body = moduleBody.parse(req.body);
      return service.create(actor, {
        project: String(req.params['codigo']),
        tipo: 'modulo',
        titulo: body.titulo,
        campos: { codigo_modulo: body.codigo },
        ...(body.descripcion ? { secciones: { Descripción: body.descripcion } } : {}),
      });
    }, 201),
  );

  // ---------------------------------------------------------------- documents: the file travels as the raw body
  const rawFile = express.raw({ type: 'application/octet-stream', limit: config.limits.maxDocumentBytes });
  const fileOf = (req: Request): Buffer => {
    if (!Buffer.isBuffer(req.body) || req.body.length === 0)
      throw new KbError('INVALID_ARGUMENT', 'Envíe el archivo en el cuerpo, como application/octet-stream');
    return req.body;
  };
  router.get(
    '/documents',
    route((req, actor) => service.listDocuments(actor, documentsQuery.parse(req.query))),
  );
  router.post(
    '/documents',
    rawFile,
    route(async (req, actor) => {
      const query = documentQuery.parse(req.query);
      return service.registerDocument(actor, { ...query, bytes: fileOf(req) });
    }, 201),
  );
  router.post(
    '/documents/:id/versions',
    rawFile,
    route(async (req, actor) => service.updateDocument(actor, { id: id(req), ...documentVersionQuery.parse(req.query), bytes: fileOf(req) })),
  );
  router.get(
    '/documents/:id',
    route((req, actor) => service.get(actor, { id: id(req) })),
  );
  router.get('/documents/:id/archivo', async (req, res) => {
    const file = await service.readDocument(res.locals['actor'] as Actor, { id: id(req) });
    res.set({
      'Content-Type': 'application/octet-stream',
      'Content-Disposition': `attachment; filename*=UTF-8''${encodeURIComponent(file.archivo)}`,
      'X-Kb-Integro': String(file.integro),
    });
    res.send(Buffer.from(file.bytes));
  });

  // ---------------------------------------------------------------- entries
  router.get(
    '/entries',
    // The panel shows everything, obsolete and archived entries included.
    route((req, actor) => service.list(actor, { ...entriesQuery.parse(req.query), incluir_inactivas: true })),
  );
  router.get(
    '/entries/search',
    route((req, actor) => {
      const { q, ...filters } = searchQuery.parse(req.query);
      return service.search(actor, { query: q, ...filters, incluir_inactivas: true });
    }),
  );
  router.post(
    '/entries',
    route((req, actor) => service.create(actor, createEntryInput.parse(req.body)), 201),
  );
  router.get(
    '/entries/:id',
    route((req, actor) => service.get(actor, { id: id(req), ...sectionQuery.parse(req.query) })),
  );
  router.patch(
    '/entries/:id',
    route((req, actor) => service.update(actor, { id: id(req), ...updateEntryInput.omit({ id: true }).parse(req.body) })),
  );
  router.get(
    '/entries/:id/related',
    route((req, actor) => service.related(actor, { id: id(req), ...relatedQuery.parse(req.query) })),
  );
  router.get(
    '/entries/:id/history',
    route((req, actor) => {
      const { from, to, ...query } = historyQuery.parse(req.query);
      return service.history(actor, { id: id(req), ...query, ...(from && to ? { diff: { from, to } } : {}) });
    }),
  );
  router.post(
    '/entries/:id/restore',
    route((req, actor) => service.restore(actor, { id: id(req), ...restoreInput.omit({ id: true }).parse(req.body) })),
  );
  router.post(
    '/entries/:id/validate',
    route((req, actor) => service.validate(actor, { id: id(req) })),
  );

  // ---------------------------------------------------------------- proposals
  router.get(
    '/proposals',
    route((req, actor) => service.listProposals(actor, proposalsQuery.parse(req.query))),
  );
  router.post(
    '/proposals',
    route((req, actor) => service.propose(actor, proposeInput.parse(req.body)), 201),
  );
  router.get(
    '/proposals/:id',
    route((req, actor) => service.get(actor, { id: id(req) })),
  );
  router.post(
    '/proposals/:id/review',
    route((req, actor) => service.review(actor, { id: id(req), ...reviewInput.omit({ id: true }).parse(req.body) })),
  );

  router.use(apiNotFound);
  return router;
}
