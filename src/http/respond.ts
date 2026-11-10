import express, { type Request, type RequestHandler } from 'express';
import type { Actor } from '../access/roles.ts';
import { KbError } from '../service/errors.ts';
import type { KnowledgeService } from '../service/knowledge-service.ts';
import { LIMITED } from './middleware.ts';

/** What the JSON APIs (the panel's and the documents one) share: the answer envelope, the limit body and the raw file. */

/** Answers `{ ok, served_commit, data }` with what the use case returned, for the actor the chain left in `res.locals`. */
export function jsonRoute(service: KnowledgeService) {
  return (handler: (req: Request, actor: Actor) => Promise<unknown>, status = 200): RequestHandler =>
    async (req, res) => {
      const data = await handler(req, res.locals['actor'] as Actor);
      res.status(status).json({ ok: true, served_commit: service.servedCommit(), data });
    };
}

/** The 429 body of the JSON APIs, in their own envelope. */
export function apiLimited() {
  return { ok: false, error: { code: 'RATE_LIMITED', message: LIMITED } };
}

/** The parser of a document sent as the raw body, bounded by the document limit. */
export function rawFile(maxBytes: number): RequestHandler {
  return express.raw({ type: 'application/octet-stream', limit: maxBytes });
}

/** The file of a request parsed by `rawFile`; a missing or empty body is the caller's error. */
export function fileOf(req: Request): Buffer {
  if (!Buffer.isBuffer(req.body) || req.body.length === 0)
    throw new KbError('INVALID_ARGUMENT', 'Envíe el archivo en el cuerpo, como application/octet-stream');
  return req.body;
}
