import { createWriteStream } from 'node:fs';
import { mkdtemp, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import type { OAuthTokenVerifier } from '@modelcontextprotocol/express';
import { type Request, Router } from 'express';
import * as z from 'zod/v4';
import type { KbConfig } from '../../config.ts';
import { builderStatus } from '../../graph/builder-state.ts';
import { projectCode } from '../../mcp/schemas.ts';
import { KbError } from '../../service/errors.ts';
import type { KnowledgeService } from '../../service/knowledge-service.ts';
import { requireApiActor, requireToken, watchRejectedTokens } from '../auth.ts';
import { rateLimit, requestContext } from '../middleware.ts';
import { apiLimited, jsonRoute } from '../respond.ts';

const graphQuery = z.object({
  project: projectCode,
  repositorio: z.string().min(1).max(300),
  rama: z.string().min(1).max(250),
});

const uploadQuery = graphQuery.extend({
  commit: z.string().max(64).optional(),
  fecha_commit: z.string().max(40).optional(),
  graphify: z.string().max(40).optional(),
  forzar: z.enum(['1', 'true', 'si']).optional(),
});

const listQuery = z.object({ project: projectCode.optional() });

const NO_BODY = 'Envíe el graph.json en el cuerpo, como application/octet-stream';

/** The temporary folders of the uploads in course, in the system's temporary folder. */
export const UPLOAD_PREFIX = 'kb-subida-grafo-';

/**
 * Writes the body to `file` as it arrives, never more than `maxBytes`. Past the limit it stops writing and
 * lets the rest of the body go by unread, so the connection lives to carry the 413.
 */
function writeBody(req: Request, file: string, maxBytes: number): Promise<number> {
  return new Promise((resolve, reject) => {
    const out = createWriteStream(file);
    let received = 0;
    let failed = false;
    const fail = (error: unknown) => {
      if (failed) return;
      failed = true;
      req.unpipe(out);
      out.destroy();
      req.resume();
      reject(error);
    };
    req.on('data', (chunk: Buffer) => {
      received += chunk.length;
      if (received > maxBytes) fail(new KbError('TOO_LARGE', `El grafo supera los ${maxBytes} bytes permitidos`));
    });
    req.on('close', () => {
      if (!req.complete) fail(new KbError('INVALID_ARGUMENT', 'La subida se cortó antes de terminar'));
    });
    out.on('error', fail);
    out.on('finish', () => {
      if (!failed) resolve(received);
    });
    req.pipe(out);
  });
}

/**
 * Writes the body to a temporary file as it arrives: a graph of a large repository passes 100 MB, which
 * the server must not hold in memory. The JSON parser of the app reads `application/json` bodies before
 * any route, with a limit of its own, so the graph comes as `application/octet-stream`.
 */
async function receiveGraph(req: Request, maxBytes: number): Promise<{ dir: string; file: string }> {
  if (!req.is('application/octet-stream')) throw new KbError('INVALID_ARGUMENT', NO_BODY);
  if (Number(req.headers['content-length']) > maxBytes) {
    req.resume();
    throw new KbError('TOO_LARGE', `El grafo supera los ${maxBytes} bytes permitidos`);
  }
  const dir = await mkdtemp(path.join(os.tmpdir(), UPLOAD_PREFIX));
  const file = path.join(dir, 'graph.json');
  try {
    if ((await writeBody(req, file, maxBytes)) === 0) throw new KbError('INVALID_ARGUMENT', NO_BODY);
  } catch (error) {
    await rm(dir, { recursive: true, force: true });
    throw error;
  }
  return { dir, file };
}

/**
 * `/api/graphs`: how the builder of the graphs (a scheduled task or a GitLab pipeline) uploads the
 * `graph.json` of a repository with a service account's token (ADR-025). On the MCP endpoint's listener,
 * with the same limits and audit trail as `/api/documents`; the service keeps the rules.
 */
export function createGraphsRouter(service: KnowledgeService, verifier: OAuthTokenVerifier, config: KbConfig): Router {
  const router = Router();
  router.use(
    rateLimit(
      () => config.limits.requestsPerMinutePerIp,
      (req) => req.ip ?? 'desconocido',
      apiLimited,
    ),
    watchRejectedTokens(service, 'api'),
    requireToken(verifier),
    rateLimit(
      () => config.limits.requestsPerMinute,
      (req) => req.auth?.clientId ?? req.ip ?? 'anonimo',
      apiLimited,
    ),
    requireApiActor,
    requestContext('api'),
  );
  const route = jsonRoute(service);

  router.get(
    '/',
    route((req, actor) => service.listGraphs(actor, listQuery.parse(req.query))),
  );
  router.post(
    '/',
    route(async (req, actor) => {
      const query = uploadQuery.parse(req.query);
      const { dir, file } = await receiveGraph(req, config.graphs.maxGraphBytes);
      try {
        const { forzar, ...rest } = query;
        return await service.uploadGraph(actor, { ...rest, forzar: forzar !== undefined, file });
      } finally {
        await rm(dir, { recursive: true, force: true });
      }
    }),
  );
  router.delete(
    '/',
    route((req, actor) => service.removeGraph(actor, graphQuery.parse(req.query))),
  );
  // The graph builder (SC-2026-004): what to keep up to date, and how its last cycle went.
  router.get(
    '/plan',
    route((_req, actor) => service.graphPlan(actor)),
  );
  router.post(
    '/status',
    route((req, actor) => service.reportBuilderStatus(actor, builderStatus.parse(req.body))),
  );
  return router;
}
