import type { OAuthTokenVerifier } from '@modelcontextprotocol/express';
import { type Request, type RequestHandler, Router } from 'express';
import type { KbConfig } from '../../config.ts';
import { repositoryField } from '../../mcp/schemas.ts';
import type { KnowledgeService } from '../../service/knowledge-service.ts';
import { documentQuery, documentsQuery, documentVersionQuery } from '../admin/schemas.ts';
import { createDocumentsVerifier, requireApiActor, requireToken, watchRejectedTokens } from '../auth.ts';
import { rateLimit, requestContext } from '../middleware.ts';
import { apiLimited, fileOf, jsonRoute, rawFile } from '../respond.ts';

/**
 * An upload ticket of `/kb:doc` serves only to upload, a document or a version of one: anything else is
 * refused before the token check, which would spend it.
 */
const uploadsOnly: RequestHandler = (req, res, next) => {
  if (req.method === 'POST' || !/^Bearer\s+kbu_/i.test(req.headers.authorization ?? '')) {
    next();
    return;
  }
  res.status(403).json({ ok: false, error: { code: 'FORBIDDEN', message: 'Un ticket de subida solo sirve para subir un documento' } });
};

/** The upload names the repository the developer works in, as `create_entry` does (ADR-016). */
const apiDocumentQuery = documentQuery.extend({ repositorio: repositoryField.optional() });

/**
 * `/api/documents`: how a developer registers a document from their own machine (ADR-019). It answers
 * on the MCP endpoint's listener, which the network reaches, with the same token, limits and audit
 * trail as `/mcp`; the service keeps the rules (contributor, own projects, formats, duplicates).
 */
export function createDocumentsRouter(service: KnowledgeService, verifier: OAuthTokenVerifier, config: KbConfig): Router {
  const router = Router();
  router.use(
    // Before authentication, per address: bounds token guessing. After it, per user: fair use.
    rateLimit(
      () => config.limits.requestsPerMinutePerIp,
      (req) => req.ip ?? 'desconocido',
      apiLimited,
    ),
    uploadsOnly,
    watchRejectedTokens(service, 'api'),
    requireToken(createDocumentsVerifier(service, verifier)),
    rateLimit(
      () => config.limits.requestsPerMinute,
      (req) => req.auth?.clientId ?? req.ip ?? 'anonimo',
      apiLimited,
    ),
    requireApiActor,
    requestContext('api'),
  );
  const route = jsonRoute(service);
  const file = rawFile(config.limits.maxDocumentBytes);
  const id = (req: Request) => String(req.params['id']);

  router.get(
    '/',
    route((req, actor) => service.listDocuments(actor, documentsQuery.parse(req.query))),
  );
  router.post(
    '/',
    file,
    route(async (req, actor) => service.registerDocument(actor, { ...apiDocumentQuery.parse(req.query), bytes: fileOf(req) }), 201),
  );
  router.post(
    '/:id/versions',
    file,
    route(async (req, actor) => service.updateDocument(actor, { id: id(req), ...documentVersionQuery.parse(req.query), bytes: fileOf(req) })),
  );
  return router;
}
