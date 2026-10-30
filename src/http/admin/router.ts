import { requireBearerAuth, type OAuthTokenVerifier } from '@modelcontextprotocol/express';
import { Router } from 'express';
import type { Actor } from '../../access/roles.ts';
import type { KbConfig } from '../../config.ts';
import type { KnowledgeService } from '../../service/knowledge-service.ts';
import { requirePanelAdmin } from '../auth.ts';
import { panelGate, rateLimit } from '../middleware.ts';

/**
 * `/api/admin`: the administration panel's API (ADR-015). Every route goes through the same chain: the
 * panel's listener, a limit per address before authentication, the token, and the administrator role.
 */
export function createAdminRouter(service: KnowledgeService, verifier: OAuthTokenVerifier, config: KbConfig, ownListener: boolean): Router {
  const router = Router();
  router.use(
    panelGate(ownListener),
    rateLimit(config.limits.requestsPerMinutePerIp, (req) => req.ip ?? 'desconocido'),
    requireBearerAuth({ verifier }),
    requirePanelAdmin,
  );

  router.get('/me', (_req, res) => {
    const actor = res.locals['actor'] as Actor;
    res.json({ ok: true, served_commit: service.servedCommit(), data: { usuario: actor.user, nombre: actor.name, email: actor.email, rol: actor.role } });
  });

  return router;
}
