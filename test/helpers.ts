import { mkdtemp, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { AuditLog } from '../src/access/audit.ts';
import type { Actor, Role } from '../src/access/roles.ts';
import type { KbConfig } from '../src/config.ts';
import { KnowledgeService } from '../src/service/knowledge-service.ts';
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
    watchIntervalSeconds: 30,
  };
  await initVault(config.vaultDir, config.manualAuthor);
  const audit = new AuditLog(config.configDir);
  await audit.load();
  const git = new LocalGit(config.vaultDir);
  const service = new KnowledgeService({
    config,
    repo: new VaultRepository(config.vaultDir),
    git,
    index: new KnowledgeIndex(),
    audit,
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
  return { root, config, service, git, audit, cleanup };
}

export type Fixture = Awaited<ReturnType<typeof createFixture>>;
