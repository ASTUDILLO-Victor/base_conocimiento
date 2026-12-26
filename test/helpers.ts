import { mkdtemp, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { AuditLog } from '../src/access/audit.ts';
import { UserStore } from '../src/access/users.ts';
import type { Actor, Role } from '../src/access/roles.ts';
import { DEFAULT_AREAS, type KbConfig, verificationDefaults } from '../src/config.ts';
import { GRAPH_CONFIG_FILE, GraphConfigFile } from '../src/graph/config.ts';
import { KnowledgeService, type ServiceDeps } from '../src/service/knowledge-service.ts';
import type { GitPort } from '../src/service/ports.ts';
import { initVault } from '../src/service/vault-init.ts';
import { LocalGit } from '../src/vault/git.ts';
import { VaultRepository } from '../src/vault/repository.ts';
import { KnowledgeIndex } from '../src/vault/search-index.ts';

export function actor(user: string, role: Role, projects: string[] | 'all' = 'all', agent = false): Actor {
  return {
    user,
    name: user,
    email: `${user}@test.local`,
    role,
    projects: projects === 'all' ? 'all' : new Set(projects),
    authenticated: true,
    agent,
  };
}

export const ADMIN = actor('admin', 'admin');

export async function createFixture() {
  const root = await mkdtemp(path.join(os.tmpdir(), 'kb-test-'));
  const config: KbConfig = {
    vaultDir: path.join(root, 'vault'),
    configDir: path.join(root, 'config'),
    host: '127.0.0.1',
    port: 0,
    allowedHosts: ['127.0.0.1', 'localhost'],
    manualAuthor: { name: 'Administrador KB', email: 'admin-kb@test.local' },
    limits: {
      maxBodyBytes: 200 * 1024,
      maxOperations: 50,
      requestsPerMinute: 1000,
      requestsPerMinutePerIp: 1000,
      maxRequestBytes: 1024 * 1024,
      maxDiffBytes: 50 * 1024,
      maxDocumentBytes: 1024 * 1024,
    },
    watchIntervalSeconds: 10,
    quietSeconds: 20,
    admin: { enabled: false, host: '127.0.0.1', port: 0 },
    auth: {},
    graphs: { maxGraphBytes: 1024 * 1024, prepareMemoryMb: 512, maxLoaded: 2, unloadAfterMinutes: 30, shrinkTolerance: 0.2, staleAfterDays: 7 },
    backup: { dir: path.join(root, 'respaldos'), keep: 30 },
    areas: [...DEFAULT_AREAS],
    avisos: {},
    colas: { plazos: { alta: 2, media: 5, baja: 10 } },
    workflow: { maxWaitingQa: 3, integrationGraceDays: 2 },
    access: { reviewDays: 90 },
    alerts: { downloadsPerHour: 20, readsPerDay: 300, hours: { desde: '07:00', hasta: '20:00', dias: ['lun', 'mar', 'mie', 'jue', 'vie'] } },
    metas: [],
    informeMensual: { activo: true, hora: '07:00' },
    dbMap: { staleDays: 90 },
    integraciones: { prefijosFix: ['fix/', 'bugfix/', 'hotfix/'], prefijosFuncionalidad: ['feature/'] },
    // Without delicate changes: the other tests approve a deletion once; the two approvals (SC-2026-063) are tested in
    // delicate-proposals.test.ts, which loads the list of the defaults.
    propuestas: { delicadas: [] },
    // Without checklists: the other tests verify with a note alone; the checklist (SC-2026-062) is tested in
    // verification-priority.test.ts, which loads the lists of the defaults.
    verificacion: { ...verificationDefaults(), listas: { fix: [], funcionalidad: [], opcionNueva: [], conocimiento: [], decision: [], arquitectura: [] } },
  };
  await initVault({ repo: new VaultRepository(config.vaultDir), git: new LocalGit(config.vaultDir) }, config.manualAuthor);
  const audit = new AuditLog(config.configDir);
  await audit.load();
  const users = new UserStore(config.configDir);
  await users.load();
  const git = new LocalGit(config.vaultDir);
  const service = new KnowledgeService({
    config,
    repo: new VaultRepository(config.vaultDir),
    git,
    index: new KnowledgeIndex(),
    audit,
    users,
  });
  await service.start();
  await service.createProject(ADMIN, {
    codigo: 'ERP',
    nombre: 'muranov2_erp',
    slug: 'muranov2-erp',
    descripcion: 'ERP Murano V2 en PHP con Zend Framework 1',
    tecnologias: ['PHP 5.5', 'Zend Framework 1', 'MySQL'],
    repositorios: ['https://gitlab.viamatica.com/murano1/murano-v2/erp/muranov2_erp.git'],
  });
  const cleanup = async () => {
    await rm(root, { recursive: true, force: true, maxRetries: 3 }).catch(() => undefined);
  };
  return { root, config, service, git, audit, users, cleanup };
}

export type Fixture = Awaited<ReturnType<typeof createFixture>>;

/**
 * The values of the builder the installation fixes (SC-2026-015: no request changes them), written in
 * `grafos/config.json` as the installer writes them; `undefined` takes one away.
 */
export async function installBuilder(fx: Fixture, values: { espejos?: string | undefined; graphify?: string | undefined }): Promise<void> {
  const file = new GraphConfigFile(path.join(fx.config.configDir, 'grafos', GRAPH_CONFIG_FILE));
  await file.update((current) => {
    const builder = { ...current.constructor, ...values };
    for (const key of ['espejos', 'graphify'] as const) if (builder[key] === undefined) delete builder[key];
    return { next: { ...current, constructor: builder }, result: undefined };
  });
}

/** A second service over the fixture's vault and audit log; `overrides` swaps adapters or the clock. */
export async function openService(fx: Fixture, overrides: Partial<ServiceDeps> = {}): Promise<KnowledgeService> {
  const service = new KnowledgeService({
    config: fx.config,
    repo: new VaultRepository(fx.config.vaultDir),
    git: new LocalGit(fx.config.vaultDir),
    index: new KnowledgeIndex(),
    audit: fx.audit,
    users: fx.users,
    ...overrides,
  });
  await service.start();
  return service;
}

/** A git port over the real one whose next commit can be made to fail, as a full disk or a hook would. */
export function unreliableGit(real: GitPort): GitPort & { failNextCommit: boolean } {
  const port = {
    failNextCommit: false,
    check: () => real.check(),
    isRepository: () => real.isRepository(),
    head: () => real.head(),
    changedPaths: () => real.changedPaths(),
    log: (options: Parameters<GitPort['log']>[0]) => real.log(options),
    show: (commit: string, file: string) => real.show(commit, file),
    showBytes: (commit: string, file: string) => real.showBytes(commit, file),
    deletedPaths: (options: Parameters<GitPort['deletedPaths']>[0]) => real.deletedPaths(options),
    diff: (from: string, to: string, file: string, maxBytes: number) => real.diff(from, to, file, maxBytes),
    isCommit: (ref: string) => real.isCommit(ref),
    release: (now?: number) => real.release(now),
    lastTimeout: () => real.lastTimeout(),
    commitPaths: async (...args: Parameters<GitPort['commitPaths']>) => {
      if (!port.failNextCommit) return real.commitPaths(...args);
      port.failNextCommit = false;
      throw Object.assign(new Error('git commit'), { stderr: 'fatal: sin espacio en disco (simulado)' });
    },
  };
  return port;
}
