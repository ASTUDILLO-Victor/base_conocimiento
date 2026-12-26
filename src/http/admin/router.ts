import type { OAuthTokenVerifier } from '@modelcontextprotocol/express';
import { type Request, Router } from 'express';
import { ROLES, type Actor } from '../../access/roles.ts';
import type { KbConfig } from '../../config.ts';
import { SUPPORTED_FORMATS } from '../../knowledge/documents.ts';
import { SECTIONS } from '../../knowledge/templates.ts';
import { AGENT_CREATABLE_TYPES, ENTRY_TYPES } from '../../knowledge/types.ts';
import { createEntryInput, proposeInput, restoreInput, reviewInput, updateEntryInput } from '../../mcp/schemas.ts';
import { PANEL_READ_CHARS } from '../../service/entries.ts';
import type { KnowledgeService } from '../../service/knowledge-service.ts';
import { requirePanelAccess, requireToken, watchRejectedTokens } from '../auth.ts';
import { apiNotFound } from '../errors.ts';
import { panelGate, rateLimit, requestContext } from '../middleware.ts';
import { apiLimited, fileOf, jsonRoute, rawFile } from '../respond.ts';
import {
  assignIntegrationBody,
  integrationMerge,
  auditExportQuery,
  auditQuery,
  brokenNoteQuery,
  contractsPreviewBody,
  databaseImportQuery,
  databaseTablesQuery,
  documentFileQuery,
  documentQuery,
  documentsQuery,
  documentVersionQuery,
  repairBody,
  expiriesQuery,
  alertsQuery,
  askQuery,
  routeBody,
  closingBody,
  viewBody,
  viewPatchBody,
  batchBody,
  requestBody,
  requestsQuery,
  resolveRequestBody,
  discardRequestBody,
  alertSeenBody,
  reviewBody,
  revokeBody,
  workQuery,
  linkSuggestionsQuery,
  entriesQuery,
  builderProcessBody,
  credentialBody,
  credentialChangeBody,
  graphBuilderBody,
  graphNodesQuery,
  graphPathBody,
  graphExplainBody,
  graphImpactBody,
  graphQueryBody,
  graphRebuildBody,
  graphProjectBody,
  graphRemoveQuery,
  deletedQuery,
  historyQuery,
  indicatorsQuery,
  monthReportQuery,
  moduleBody,
  noticesQuery,
  noticesReadBody,
  absenceBody,
  assignBody,
  assigneesQuery,
  evolutionQuery,
  questionBody,
  reportBody,
  newUserBody,
  oauthClientBody,
  passwordAndCodeBody,
  acceptGroupBody,
  verificationGroupsQuery,
  verificationQueueQuery,
  verificationReviewQuery,
  passwordChangeBody,
  projectBody,
  projectsQuery,
  projectOptionsQuery,
  projectHistoryQuery,
  proposalsQuery,
  relatedQuery,
  renewBody,
  resetBody,
  searchQuery,
  secondFactorCodeBody,
  secretBody,
  backupScheduleBody,
  certificateBody,
  configChangeBody,
  sectionQuery,
  signInBody,
  userPatchBody,
  wizardBranchesQuery,
  wizardPreviewBody,
  wizardProbeBody,
  wizardSaveBody,
} from './schemas.ts';

/**
 * `/api/admin`: the administration panel's API (ADR-015). Every route goes through the same chain (the
 * panel's listener, a limit per address before authentication, the token, a reviewer's or
 * administrator's role and a request context) and calls one use case of the facade: the rules live in
 * the service (ADR-014), which is what keeps a reviewer out of the administrator's routes.
 */
export function createAdminRouter(service: KnowledgeService, verifier: OAuthTokenVerifier, config: KbConfig, ownListener: boolean): Router {
  const router = Router();
  const address = (req: Request) => req.ip ?? 'desconocido';
  router.use(
    panelGate(ownListener, config.admin.allowedNetworks),
    rateLimit(() => config.limits.requestsPerMinutePerIp, address, apiLimited),
  );

  // ---------------------------------------------------------------- signing in (ADR-023): before the token, since it is how one is got
  router.get('/session', (_req, res) => {
    res.json({ ok: true, data: { modo: service.accountsEnabled() ? 'contrasena' : 'token' } });
  });
  router.post('/session', async (req, res) => {
    const body = signInBody.parse(req.body ?? {});
    const session = await service.signIn({
      user: body.usuario,
      password: body.contrasena,
      address: address(req),
      ...(body.codigo !== undefined ? { code: body.codigo } : {}),
    });
    res.status(201).json({ ok: true, served_commit: service.servedCommit(), data: session });
  });

  router.use(watchRejectedTokens(service, 'panel'), requireToken(verifier), requirePanelAccess, requestContext('panel'));
  // A session lasts while someone uses the panel (SC-2026-016): the panel says how many seconds ago the person clicked or typed.
  router.use((req, _res, next) => {
    const idle = req.get('x-kb-inactivo');
    const expires = new Date((req.auth?.expiresAt ?? 0) * 1000);
    service.touchPanelSession(req.auth?.token ?? '', expires, idle !== undefined && /^\d{1,9}$/.test(idle) ? Number(idle) : undefined).then(() => next(), next);
  });

  const route = jsonRoute(service);
  const id = (req: Request) => String(req.params['id']);

  // ---------------------------------------------------------------- session, vault and audit trail
  router.delete(
    '/session',
    route((req, actor) => service.signOut(actor, req.auth!.token)),
  );
  router.put(
    '/me/contrasena',
    route((req, actor) => {
      const body = passwordChangeBody.parse(req.body);
      return service.changePassword(actor, { actual: body.actual, nueva: body.nueva, address: address(req) });
    }),
  );
  router.post(
    '/me/segundo-factor',
    route((_req, actor) => service.startSecondFactor(actor)),
  );
  router.post(
    '/me/segundo-factor/confirmar',
    route((req, actor) => service.confirmSecondFactor(actor, { codigo: secondFactorCodeBody.parse(req.body).codigo, address: address(req) })),
  );
  router.post(
    '/me/segundo-factor/codigos',
    route((req, actor) => {
      const body = passwordAndCodeBody.parse(req.body);
      return service.renewBackupCodes(actor, { contrasena: body.contrasena, codigo: body.codigo, address: address(req) });
    }),
  );
  // The session confirmed with the second factor for five minutes, for what is of high risk (SC-2026-016).
  router.post(
    '/me/confirmar',
    route((req, actor) => service.confirmSession(actor, { codigo: secondFactorCodeBody.parse(req.body).codigo, address: address(req) })),
  );
  router.get(
    '/avisos-seguridad',
    route((_req, actor) => service.securityNotices(actor)),
  );
  // The panel sessions of the last day, with their address (SC-2026-017).
  router.get(
    '/sessions/recent',
    route((_req, actor) => service.recentSessions(actor)),
  );
  router.post(
    '/me/segundo-factor/quitar',
    route((req, actor) => {
      const body = passwordAndCodeBody.parse(req.body);
      return service.removeSecondFactor(actor, actor.user, { contrasena: body.contrasena, codigo: body.codigo, address: address(req) });
    }),
  );
  router.get(
    '/me',
    route((_req, actor) => service.getUser(actor, actor.user)),
  );
  // What «Mi cuenta» shows every role of its own (SC-2026-026): the account, the sessions, the proposals and what came back.
  router.get(
    '/me/cuenta',
    route((_req, actor) => service.accountStatus(actor, actor.user)),
  );
  router.get(
    '/me/sessions',
    route((_req, actor) => service.ownSessions(actor)),
  );
  router.post(
    '/me/sessions/close-others',
    route((_req, actor) => service.closeOtherSessions(actor)),
  );
  router.get(
    '/me/propuestas',
    route((_req, actor) => service.ownProposals(actor)),
  );
  router.get(
    '/me/devueltas',
    route((_req, actor) => service.returnedToMe(actor)),
  );
  // «Mi día» (SC-2026-052), for every role: what is assigned to the person, what came back and what it proposed.
  router.get(
    '/me/dia',
    route((_req, actor) => service.myDay(actor)),
  );
  // Each person's notices (SC-2026-051), for every role: the own ones only, and marking them read.
  router.get(
    '/me/avisos',
    route((req, actor) => service.myNotices(actor, { unreadOnly: noticesQuery.parse(req.query).no_leidos === true })),
  );
  router.post(
    '/me/avisos/leidos',
    route((req, actor) => service.markNoticesRead(actor, noticesReadBody.parse(req.body ?? {}))),
  );
  // The kit of Claude Code, from «Mi cuenta» for every role (SC-2026-033).
  router.get(
    '/me/kit/info',
    route((_req, actor) => service.kitInfo(actor)),
  );
  // The routes of induction of the person's projects (SC-2026-061), for every role.
  router.get(
    '/me/rutas',
    route((_req, actor) => service.myRoutes(actor)),
  );
  // The person's drafts from GitLab, to complete (SC-2026-060), for every role.
  router.get(
    '/me/borradores',
    route((_req, actor) => service.myDrafts(actor)),
  );
  // The merges without an owner (SC-2026-060): the administrator of the whole server assigns or discards them.
  router.get(
    '/integrations',
    route((_req, actor) => service.listIntegrations(actor)),
  );
  router.post(
    '/integrations/:merge/asignar',
    route((req, actor) => service.assignIntegration(actor, integrationMerge.parse(req.params['merge']), assignIntegrationBody.parse(req.body).usuario)),
  );
  router.post(
    '/integrations/:merge/descartar',
    route((req, actor) => service.discardIntegration(actor, integrationMerge.parse(req.params['merge']))),
  );
  router.get('/me/kit', async (_req, res) => {
    const kit = await service.downloadKit(res.locals['actor'] as Actor);
    res.set({ 'Content-Type': 'application/zip', 'Content-Disposition': `attachment; filename="${kit.archivo}"` });
    res.send(kit.bytes);
  });
  router.get(
    '/kit',
    route((_req, actor) => service.kitUsage(actor)),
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
      // The areas of the company (SC-2026-049): read on every request, so a change from Sistema → Servidor shows at once.
      areas: config.areas,
    })),
  );
  router.get(
    '/status',
    route((_req, actor) => service.vaultStatus(actor)),
  );
  // The report of Salud, kept and made again when the vault changes (SC-2026-031); `refresh` makes it now.
  router.get(
    '/health',
    route((_req, actor) => service.healthReport(actor)),
  );
  // The evolution of Salud, week by week (SC-2026-052).
  router.get(
    '/health/evolucion',
    route((req, actor) => service.healthEvolution(actor, evolutionQuery.parse(req.query).semanas)),
  );
  // Reassigning elements of the queues and of Salud (SC-2026-052): a reviewer or an administrator, with a reason.
  router.get(
    '/queue/assignees',
    route((req, actor) => {
      const query = assigneesQuery.parse(req.query);
      return service.assignees(actor, query.project, query.para);
    }),
  );
  router.post(
    '/queue/assign',
    route((req, actor) => service.reassign(actor, assignBody.parse(req.body ?? {}))),
  );
  router.post(
    '/health/refresh',
    route((_req, actor) => service.healthReport(actor, { force: true })),
  );
  router.get(
    '/health/notes',
    route((req, actor) => service.brokenNote(actor, brokenNoteQuery.parse(req.query))),
  );
  // Where a broken link may have meant to point (SC-2026-044).
  router.get(
    '/health/links',
    route((req, actor) => service.linkSuggestions(actor, linkSuggestionsQuery.parse(req.query))),
  );
  router.post(
    '/health/repairs',
    route((req, actor) => service.repair(actor, repairBody.parse(req.body))),
  );
  // The server and its supervisor (SC-2026-023): restarting and replacing a secret are of high risk.
  router.get(
    '/server',
    route((_req, actor) => service.serverStatus(actor)),
  );
  router.post(
    '/server/restart',
    route((_req, actor) => service.restartServer(actor), 202),
  );
  router.put(
    '/server/secrets/:nombre',
    route((req, actor) => service.replaceSecret(actor, String(req.params['nombre'] ?? ''), secretBody.parse(req.body).valor)),
  );
  // Its configuration (SC-2026-024): every key, and changing them and the certificate, of high risk too.
  router.get(
    '/server/config',
    route((_req, actor) => service.serverConfig(actor)),
  );
  router.put(
    '/server/config',
    route((req, actor) => service.changeServerConfig(actor, configChangeBody.parse(req.body).cambios, { address: req.ip, local: req.socket.localAddress })),
  );
  router.put(
    '/server/config/certificate',
    route((req, actor) => service.replaceCertificate(actor, certificateBody.parse(req.body).certificado)),
  );
  // The backup (SC-2026-025): no route hands out a backup or its passphrase.
  router.get(
    '/backups',
    route((_req, actor) => service.backupStatus(actor)),
  );
  router.put(
    '/backups/schedule',
    route((req, actor) => service.setBackupSchedule(actor, backupScheduleBody.parse(req.body), { address: req.ip, local: req.socket.localAddress })),
  );
  router.post(
    '/backups',
    route((_req, actor) => service.startBackup(actor), 202),
  );
  router.post(
    '/backups/:id/test',
    route((req, actor) => service.testBackup(actor, String(req.params['id'] ?? '')), 202),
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
  // «Preguntar a la base» and the requests of knowledge (SC-2026-058): the question is never kept.
  router.get(
    '/ask',
    route((req, actor) => service.askKnowledge(actor, askQuery.parse(req.query))),
  );
  router.get(
    '/requests',
    route((req, actor) => service.listRequests(actor, requestsQuery.parse(req.query))),
  );
  router.post(
    '/requests',
    route((req, actor) => service.requestKnowledge(actor, requestBody.parse(req.body)), 201),
  );
  router.post(
    '/requests/:id/tomar',
    route((req, actor) => service.takeRequest(actor, String(req.params['id']))),
  );
  router.post(
    '/requests/:id/resolver',
    route((req, actor) => service.resolveRequest(actor, String(req.params['id']), resolveRequestBody.parse(req.body).entrada)),
  );
  router.post(
    '/requests/:id/descartar',
    route((req, actor) => service.discardRequest(actor, String(req.params['id']), discardRequestBody.parse(req.body).motivo)),
  );
  // The alerts of unusual use (SC-2026-056).
  router.get(
    '/audit/alerts',
    route((req, actor) => service.listAlerts(actor, alertsQuery.parse(req.query))),
  );
  router.post(
    '/audit/alerts/:id/vista',
    route((req, actor) => service.markAlertSeen(actor, String(req.params['id']), alertSeenBody.parse(req.body).nota)),
  );
  // The operations and channels by their names (SC-2026-032): what the filters offer.
  router.get(
    '/audit/operations',
    route((_req, actor) => service.auditOperations(actor)),
  );
  router.get('/audit/export', async (req, res) => {
    const file = await service.auditExport(res.locals['actor'] as Actor, auditExportQuery.parse(req.query));
    const csv = file.formato === 'csv';
    res.set({
      'Content-Type': csv ? 'text/csv; charset=utf-8' : 'application/x-ndjson; charset=utf-8',
      'Content-Disposition': `attachment; filename*=UTF-8''${encodeURIComponent(file.archivo)}`,
    });
    // A CSV for a spreadsheet: lines ended in CRLF (RFC 4180), and a BOM so it opens as UTF-8.
    res.send(csv ? `\ufeff${file.lineas.map((line) => `${line}\r\n`).join('')}` : file.lineas.map((line) => `${line}\n`).join(''));
  });

  // ---------------------------------------------------------------- users
  router.get(
    '/users',
    // `?por_revisar=true`: the accesses whose review is due that the actor makes (SC-2026-055).
    route((req, actor) => (req.query['por_revisar'] === 'true' ? service.accessReviewsDue(actor) : service.listUsers(actor))),
  );
  // The review of an access, what a person has in charge, and revoking with a destination for it (SC-2026-055).
  router.post(
    '/users/:user/revision',
    route((req, actor) => {
      const body = reviewBody.parse(req.body);
      return service.reviewAccess(actor, String(req.params['user']), {
        decision: body.decision,
        role: body.rol,
        projects: body.proyectos,
        destinos: body.destinos,
      });
    }),
  );
  router.get(
    '/users/:user/a-cargo',
    route((req, actor) => service.chargeOf(actor, String(req.params['user']))),
  );
  router.post(
    '/users/:user/revoke',
    route((req, actor) => service.revokeUser(actor, String(req.params['user']), revokeBody.parse(req.body ?? {}).destinos)),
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
        ...(body.servicio ? { service: true } : {}),
        ...(body.entrega ? { delivery: body.entrega } : {}),
        ...(body.datos ? { datos: body.datos } : {}),
        ...(body.solicitud ? { solicitud: body.solicitud } : {}),
      });
    }, 201),
  );
  // The clients of Claude Code that ask for tokens (SC-2026-026): what `kb clientes` does, from Sistema → Usuarios.
  router.get(
    '/oauth/clients',
    route((_req, actor) => service.listOAuthClients(actor)),
  );
  router.post(
    '/oauth/clients',
    route((req, actor) => {
      const body = oauthClientBody.parse(req.body);
      return service.registerManualOAuthClient(actor, { name: body.nombre, port: body.puerto });
    }, 201),
  );
  router.delete(
    '/oauth/clients/:id',
    route((req, actor) => service.removeOAuthClient(actor, id(req))),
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
        ...(body.datos !== undefined ? { datos: body.datos } : {}),
      });
    }),
  );
  // A reviewer away (SC-2026-052): what is new goes to the substitute until that day; the administrator or the reviewer.
  router.put(
    '/users/:user/ausencia',
    route((req, actor) => service.setAbsence(actor, String(req.params['user']), absenceBody.parse(req.body ?? {}).hasta)),
  );
  router.post(
    '/users/:user/renew',
    route((req, actor) => service.renewToken(actor, String(req.params['user']), renewBody.parse(req.body ?? {}).dias)),
  );
  router.delete(
    '/users/:user',
    route((req, actor) => service.revokeUser(actor, String(req.params['user']))),
  );
  router.get(
    '/users/:user/cuenta',
    route((req, actor) => service.accountStatus(actor, String(req.params['user']))),
  );
  router.post(
    '/users/:user/contrasena',
    route((req, actor) => service.setTemporaryPassword(actor, String(req.params['user']), address(req))),
  );
  router.post(
    '/users/:user/restablecer',
    route(
      (req, actor) => service.issueReset(actor, String(req.params['user']), { withSecondFactor: resetBody.parse(req.body ?? {}).segundo_factor === true }),
      201,
    ),
  );
  router.post(
    '/users/:user/desbloquear',
    route((req, actor) => service.unlockUser(actor, String(req.params['user']), address(req))),
  );
  router.delete(
    '/users/:user/segundo-factor',
    route((req, actor) => service.removeSecondFactor(actor, String(req.params['user']), { address: address(req), ofAnother: true })),
  );

  // ---------------------------------------------------------------- projects and modules
  router.get(
    '/projects',
    route((req, actor) => service.listProjects(actor, projectsQuery.parse(req.query))),
  );
  // The choices of a project for a selector (SC-2026-054): before `/projects/:codigo`, which would take «opciones» for a code.
  router.get(
    '/projects/opciones',
    route((req, actor) => service.projectOptions(actor, projectOptionsQuery.parse(req.query))),
  );
  router.post(
    '/projects',
    route((req, actor) => service.createProject(actor, projectBody.parse(req.body)), 201),
  );
  router.get(
    '/projects/:codigo',
    route((req, actor) => service.project(actor, { project: String(req.params['codigo']) })),
  );
  // The saved views of Entradas and the changes in batch (SC-2026-066).
  router.get(
    '/views',
    route((_req, actor) => service.listViews(actor)),
  );
  router.post(
    '/views',
    route((req, actor) => service.createView(actor, viewBody.parse(req.body)), 201),
  );
  router.patch(
    '/views/:id',
    route((req, actor) => service.updateView(actor, String(req.params['id']), viewPatchBody.parse(req.body))),
  );
  router.delete(
    '/views/:id',
    route((req, actor) => service.deleteView(actor, String(req.params['id']))),
  );
  router.post(
    '/entries/batch',
    route((req, actor) => service.batchUpdate(actor, batchBody.parse(req.body))),
  );
  // The maturity and the guided closing of a project (SC-2026-064).
  router.get(
    '/projects/:codigo/madurez',
    route((req, actor) => service.projectMaturity(actor, String(req.params['codigo']))),
  );
  router.get(
    '/projects/:codigo/cierre',
    route((req, actor) => service.closingPlan(actor, String(req.params['codigo']))),
  );
  router.post(
    '/projects/:codigo/cierre',
    route((req, actor) => service.closeProject(actor, String(req.params['codigo']), closingBody.parse(req.body).nota)),
  );
  // The route of induction (SC-2026-061): an administrator or a reviewer of the project changes it, a suggestion helps.
  router.put(
    '/projects/:codigo/ruta',
    route((req, actor) => service.setRoute(actor, String(req.params['codigo']), routeBody.parse(req.body).elementos)),
  );
  router.get(
    '/projects/:codigo/ruta/sugerencia',
    route((req, actor) => service.suggestRoute(actor, String(req.params['codigo']))),
  );
  router.get(
    '/projects/:codigo/modules',
    route((req, actor) => service.listModules(actor, { project: String(req.params['codigo']) })),
  );
  // The options of a module, with how many entries name each one (SC-2026-027).
  router.get(
    '/projects/:codigo/modules/:id/options',
    route((req, actor) => service.moduleOptions(actor, String(req.params['codigo']), id(req))),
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
        campos: {
          codigo_modulo: body.codigo,
          ...(body.repositorio ? { repositorio: body.repositorio } : {}),
          ...(body.rama_principal ? { rama_principal: body.rama_principal } : {}),
        },
        ...(body.descripcion ? { secciones: { Descripción: body.descripcion } } : {}),
      });
    }, 201),
  );

  // ---------------------------------------------------------------- what the graph builder graphs (SC-2026-002)
  router.get(
    '/graphs/config',
    route((_req, actor) => service.graphConfig(actor)),
  );
  router.put(
    '/graphs/config/proyectos/:codigo',
    route((req, actor) => service.configureProjectGraphs(actor, String(req.params['codigo']), graphProjectBody.parse(req.body))),
  );
  router.post(
    '/graphs/rebuild',
    route((req, actor) => service.requestRebuild(actor, graphRebuildBody.parse(req.body)), 201),
  );
  router.put(
    '/graphs/config/constructor',
    route((req, actor) => service.configureGraphBuilder(actor, graphBuilderBody.parse(req.body))),
  );
  // What the panel shows of them (SC-2026-006): the graphs with their state, the builder, the contracts' preview.
  router.get(
    '/graphs',
    route((_req, actor) => service.graphsOverview(actor)),
  );
  router.delete(
    '/graphs',
    route((req, actor) => service.removeGraph(actor, graphRemoveQuery.parse(req.query))),
  );
  router.get(
    '/graphs/builder',
    route((_req, actor) => service.builderOverview(actor)),
  );
  // The builder the server runs (SC-2026-010): how it is doing, and «Encender», «Detener» or «Reiniciar».
  router.get(
    '/graphs/builder/process',
    route((_req, actor) => service.builderProcess(actor)),
  );
  router.post(
    '/graphs/builder/process',
    route((req, actor) => service.builderProcessAction(actor, builderProcessBody.parse(req.body).accion)),
  );
  // Its GitLab credentials (SC-2026-011): the administrator's; no answer ever carries a token.
  router.get(
    '/graphs/credentials',
    route((_req, actor) => service.gitlabCredentials(actor)),
  );
  router.post(
    '/graphs/credentials',
    route((req, actor) => service.addGitlabCredential(actor, credentialBody.parse(req.body)), 201),
  );
  router.put(
    '/graphs/credentials/:id',
    route((req, actor) => service.replaceGitlabCredential(actor, String(req.params['id']), credentialChangeBody.parse(req.body))),
  );
  router.delete(
    '/graphs/credentials/:id',
    route((req, actor) => service.removeGitlabCredential(actor, String(req.params['id']))),
  );
  router.post(
    '/graphs/contracts/preview',
    route((req, actor) => {
      const body = contractsPreviewBody.parse(req.body);
      return service.previewContracts(actor, { project: body.project, ...(body.reglas ? { reglas: body.reglas } : {}) });
    }),
  );
  // The graphs' wizard (SC-2026-014): what it shows, what it asks the builder, and each step it saves.
  router.get(
    '/graphs/wizard/:codigo',
    route((req, actor) => service.graphWizard(actor, String(req.params['codigo']))),
  );
  router.post(
    '/graphs/wizard/:codigo/repos/test',
    route((req, actor) => service.probeWizardRepos(actor, String(req.params['codigo']), wizardProbeBody.parse(req.body))),
  );
  router.get(
    '/graphs/wizard/:codigo/branches',
    route((req, actor) => service.wizardBranches(actor, String(req.params['codigo']), wizardBranchesQuery.parse(req.query))),
  );
  router.post(
    '/graphs/wizard/:codigo/preview',
    route((req, actor) => {
      const { excluir, ...body } = wizardPreviewBody.parse(req.body);
      return service.wizardPreview(actor, String(req.params['codigo']), { ...body, ...(excluir ? { excluir } : {}) });
    }),
  );
  router.put(
    '/graphs/wizard/:codigo',
    route((req, actor) => {
      const { nuevos, repos, revision, contratos, construir, paso } = wizardSaveBody.parse(req.body);
      return service.saveGraphWizard(actor, String(req.params['codigo']), {
        paso,
        ...(nuevos ? { nuevos } : {}),
        ...(repos ? { repos } : {}),
        ...(revision ? { revision } : {}),
        ...(contratos ? { contratos } : {}),
        ...(construir ? { construir } : {}),
      });
    }),
  );
  router.get(
    '/graphs/nodes',
    route((req, actor) => {
      const { limit, ...query } = graphNodesQuery.parse(req.query);
      return service.graphNodes(actor, { ...query, ...(limit ? { limit } : {}) });
    }),
  );
  router.post(
    '/graphs/query',
    route((req, actor) => {
      const { repositorio, budget, ...body } = graphQueryBody.parse(req.body);
      return service.graphQuery(actor, { ...body, ...(repositorio ? { repositorio } : {}), ...(budget ? { budget } : {}) });
    }),
  );
  // A node with its neighbors (what graph_explain gives the agent) and who depends on it (SC-2026-065).
  router.post(
    '/graphs/explain',
    route((req, actor) => {
      const { repositorio, relation, ...body } = graphExplainBody.parse(req.body);
      return service.graphExplain(actor, { ...body, ...(repositorio ? { repositorio } : {}), ...(relation ? { relation } : {}) });
    }),
  );
  router.post(
    '/graphs/impact',
    route((req, actor) => {
      const { repositorio, budget, ...body } = graphImpactBody.parse(req.body);
      return service.graphImpact(actor, { ...body, ...(repositorio ? { repositorio } : {}), ...(budget ? { budget } : {}) });
    }),
  );
  router.post(
    '/graphs/path',
    route((req, actor) => {
      const { repositorio, ...body } = graphPathBody.parse(req.body);
      return service.graphPath(actor, { ...body, ...(repositorio ? { repositorio } : {}) });
    }),
  );

  // ---------------------------------------------------------------- documents: the file travels as the raw body
  const file = rawFile(config.limits.maxDocumentBytes);
  router.get(
    '/documents',
    route((req, actor) => service.listDocuments(actor, documentsQuery.parse(req.query))),
  );
  router.post(
    '/documents',
    file,
    route(async (req, actor) => {
      const query = documentQuery.parse(req.query);
      return service.registerDocument(actor, { ...query, bytes: fileOf(req) });
    }, 201),
  );
  router.post(
    '/documents/:id/versions',
    file,
    route(async (req, actor) => service.updateDocument(actor, { id: id(req), ...documentVersionQuery.parse(req.query), bytes: fileOf(req) })),
  );
  router.get(
    '/documents/:id/versions',
    route((req, actor) => service.listDocumentVersions(actor, { id: id(req) })),
  );
  router.get(
    '/documents/:id',
    route((req, actor) => service.get(actor, { id: id(req), limit: PANEL_READ_CHARS })),
  );
  // The preview of a PDF (SC-2026-068): inline, isolated in a sandbox, never sniffed nor cached.
  router.get('/documents/:id/vista', async (req, res) => {
    const file = await service.previewDocument(res.locals['actor'] as Actor, id(req));
    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `inline; filename*=UTF-8''${encodeURIComponent(file.archivo)}`,
      'Content-Security-Policy': 'sandbox',
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': 'no-store',
    });
    res.send(Buffer.from(file.bytes));
  });
  router.get('/documents/:id/archivo', async (req, res) => {
    const file = await service.readDocument(res.locals['actor'] as Actor, { id: id(req), ...documentFileQuery.parse(req.query) });
    res.set({
      'Content-Type': 'application/octet-stream',
      'Content-Disposition': `attachment; filename*=UTF-8''${encodeURIComponent(file.archivo)}`,
      'X-Kb-Integro': String(file.integro),
    });
    res.send(Buffer.from(file.bytes));
  });

  // The file a document lost, as the raw body: Salud puts it back only if its sum is the one registered (SC-2026-031).
  router.post(
    '/health/repairs/documents/:id/archivo',
    file,
    route((req, actor) => service.repair(actor, { tipo: 'documento_sin_archivo', id: id(req), accion: 'subir', bytes: fileOf(req) })),
  );

  // ---------------------------------------------------------------- the map of the database (SC-2026-030)
  router.get(
    '/projects/:codigo/database',
    route((req, actor) => service.databaseSummary(actor, { project: String(req.params['codigo']) })),
  );
  router.get(
    '/projects/:codigo/database/tables',
    route((req, actor) => service.listDatabaseTables(actor, { project: String(req.params['codigo']), ...databaseTablesQuery.parse(req.query) })),
  );
  // The file `kb bd extraer` wrote travels as the raw body, as a document does; `simular=1` writes nothing.
  router.post(
    '/projects/:codigo/database/import',
    file,
    route((req, actor) => {
      const { simular, reemplazar_esquema } = databaseImportQuery.parse(req.query);
      return service.importSchema(actor, {
        project: String(req.params['codigo']),
        model: fileOf(req),
        dryRun: simular === true,
        ...(reemplazar_esquema !== undefined ? { replaces: reemplazar_esquema } : {}),
      });
    }),
  );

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
  // The papelera (SC-2026-027): before `/entries/:id`, which would take «deleted» for an ID.
  router.get(
    '/entries/deleted',
    route((req, actor) => service.listDeleted(actor, deletedQuery.parse(req.query))),
  );
  router.post(
    '/entries',
    route((req, actor) => service.create(actor, createEntryInput.parse(req.body)), 201),
  );
  router.get(
    '/entries/:id',
    // The panel reads the note whole (SC-2026-028); an agent, through MCP, keeps its cut.
    route((req, actor) => service.get(actor, { id: id(req), ...sectionQuery.parse(req.query), limit: PANEL_READ_CHARS })),
  );
  router.patch(
    '/entries/:id',
    route((req, actor) => service.update(actor, { id: id(req), ...updateEntryInput.omit({ id: true }).parse(req.body) })),
  );
  // Whether the commits a change declares are on its branch (SC-2026-020).
  router.get(
    '/entries/:id/evidence',
    route((req, actor) => service.entryEvidence(actor, id(req))),
  );
  router.post(
    '/entries/:id/evidence/check',
    route((req, actor) => service.checkEntryEvidence(actor, id(req))),
  );
  // Whether a verified change reached its main branch, and the trace of an entry (SC-2026-045).
  router.get(
    '/entries/:id/integration',
    route((req, actor) => service.entryIntegration(actor, id(req))),
  );
  router.post(
    '/entries/:id/integration/check',
    route((req, actor) => service.checkEntryIntegration(actor, id(req))),
  );
  router.get(
    '/entries/:id/timeline',
    route((req, actor) => service.entryTimeline(actor, id(req))),
  );
  // The calendar of expiries (SC-2026-057).
  router.get(
    '/expiries',
    route((req, actor) => service.expiries(actor, expiriesQuery.parse(req.query))),
  );
  // «Seguimiento» (SC-2026-045): what each person has open, within the reviewer's projects.
  router.get(
    '/work',
    route((req, actor) => service.teamWork(actor, workQuery.parse(req.query))),
  );
  // The verification queue by class, the groups of the catalog and their acceptance (SC-2026-018).
  router.get(
    '/verification/queue',
    route((req, actor) => service.verificationQueue(actor, verificationQueueQuery.parse(req.query))),
  );
  // What a reviewer verified and is due for review again (SC-2026-035).
  router.get(
    '/verification/review',
    route((req, actor) => service.reviewQueue(actor, verificationReviewQuery.parse(req.query))),
  );
  // Whether the base is used and whether what it gives serves (SC-2026-034).
  router.get(
    '/indicators',
    route((req, actor) => service.indicators(actor, indicatorsQuery.parse(req.query))),
  );
  router.get(
    '/indicators/report',
    route((req, actor) => service.monthReport(actor, monthReportQuery.parse(req.query).mes)),
  );
  // The monthly reports the server saved (SC-2026-059).
  router.get(
    '/indicators/reports',
    route((_req, actor) => service.savedReports(actor)),
  );
  router.get(
    '/indicators/reports/:mes',
    route((req, actor) => service.savedReport(actor, String(req.params['mes']))),
  );
  router.get(
    '/verification/groups',
    route((req, actor) => service.verificationGroups(actor, verificationGroupsQuery.parse(req.query))),
  );
  router.post(
    '/verification/groups/accept',
    route((req, actor) => service.acceptVerificationGroup(actor, acceptGroupBody.parse(req.body))),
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
  // «Me sirvió», «Está mal», «Ya no vale» from the panel (SC-2026-053): report_entry, for every role.
  router.post(
    '/entries/:id/report',
    route((req, actor) => {
      const body = reportBody.parse(req.body ?? {});
      return service.reportEntry(actor, { id: id(req), resultado: body.resultado, ...(body.nota !== undefined ? { nota: body.nota } : {}) });
    }, 201),
  );
  // «Qué cambió desde que se verificó» (SC-2026-053).
  router.get(
    '/entries/:id/verificada',
    route((req, actor) => service.changeSinceVerified(actor, id(req))),
  );
  // «Preguntar al autor» (SC-2026-051): a notice to whoever wrote the entry.
  router.post(
    '/entries/:id/pregunta',
    route((req, actor) => service.askAuthor(actor, { id: id(req), texto: questionBody.parse(req.body ?? {}).texto }), 201),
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
    route((req, actor) => service.getProposal(actor, { id: id(req), limit: PANEL_READ_CHARS })),
  );
  router.post(
    '/proposals/:id/review',
    route((req, actor) => service.review(actor, { id: id(req), ...reviewInput.omit({ id: true }).parse(req.body) })),
  );
  router.post(
    '/proposals/:id/refresh',
    route((req, actor) => service.refreshProposal(actor, { id: id(req) })),
  );

  router.use(apiNotFound);
  return router;
}
