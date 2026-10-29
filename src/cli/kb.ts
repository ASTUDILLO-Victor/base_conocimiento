#!/usr/bin/env node
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { AuditLog } from '../access/audit.ts';
import { isRole, type Actor } from '../access/roles.ts';
import { UserStore } from '../access/users.ts';
import { defaultConfigDir, loadConfig, type KbConfig } from '../config.ts';
import { createHttpApp, listen } from '../mcp/http.ts';
import { startStdio } from '../mcp/stdio.ts';
import { KbError } from '../service/errors.ts';
import { KnowledgeService } from '../service/knowledge-service.ts';
import { SyncScheduler } from '../service/sync-scheduler.ts';
import { initVault } from '../service/vault-init.ts';
import { LocalGit } from '../vault/git.ts';
import { VaultRepository } from '../vault/repository.ts';
import { KnowledgeIndex } from '../vault/search-index.ts';

const HELP = `kb — base de conocimiento (vault Obsidian + servidor MCP)

Uso:
  kb init --vault <carpeta> [--config <carpeta>]      crea el vault y la configuración
  kb proyecto crear --codigo ERP --nombre <nombre> --descripcion <texto>
                    [--slug <slug>] [--tecnologias a,b] [--repos url1,url2] [--familia <f>]
  kb usuarios crear <usuario> --nombre <n> --email <e> --rol <lector|contribuidor|revisor|admin>
                    [--proyectos ERP,ASM|*] [--dias 180]
  kb usuarios listar | kb usuarios revocar <usuario>
  kb modulo crear --proyecto ERP --codigo AFI --titulo <título> [--descripcion <texto>]
  kb doc registrar <archivo> --proyecto ERP [--modulo AFI|MOD-ERP-AFI] [--titulo <t>]
                   [--resumen <texto>] [--version 1] [--fecha AAAA-MM-DD]
                                                     agrega un documento (Word, Excel, PowerPoint, PDF…)
  kb doc actualizar <DOC-id> <archivo> [--version <v>] [--notas <texto>]
                                                     reemplaza un documento por una versión nueva
  kb validar                                         audita el vault (código 1 si hay problemas)
  kb serve                                           servidor MCP por HTTP(S)
  kb stdio --usuario <usuario>                       servidor MCP por stdio (desarrollo)
  kb auditoria verificar                             verifica la cadena de auditoría

Configuración: <config>/kb.config.json (por defecto ${defaultConfigDir()}, o la variable KB_CONFIG_DIR).`;

function list(value: string | undefined): string[] {
  return (value ?? '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

function adminActor(config: KbConfig): Actor {
  return {
    user: 'administrador',
    name: config.manualAuthor.name,
    email: config.manualAuthor.email,
    role: 'admin',
    projects: 'all',
    authenticated: true,
    client: 'cli',
    agent: false,
  };
}

/** `users` is passed when the caller also needs the store (the HTTP server verifies tokens with it). */
async function openService(config: KbConfig, users?: UserStore): Promise<KnowledgeService> {
  const audit = new AuditLog(config.configDir);
  await audit.load();
  const service = new KnowledgeService({
    config,
    repo: new VaultRepository(config.vaultDir),
    git: new LocalGit(config.vaultDir),
    index: new KnowledgeIndex(),
    audit,
    users: users ?? (await openUsers(config)),
  });
  try {
    const { entries, problems } = await service.start();
    console.error(`[kb] vault cargado: ${entries} entradas${problems.length ? `, ${problems.length} con problemas` : ''}`);
  } catch (error) {
    // The service states the fact; the CLI knows which command fixes it.
    if (error instanceof KbError && error.code === 'VAULT_NOT_INITIALIZED') {
      throw new Error(`${error.message}. Ejecute "kb init --vault ${config.vaultDir}" para crearlo`);
    }
    throw error;
  }
  return service;
}

async function openUsers(config: KbConfig): Promise<UserStore> {
  const users = new UserStore(config.configDir);
  await users.load();
  return users;
}

async function main(): Promise<number> {
  const { positionals, values } = parseArgs({
    allowPositionals: true,
    options: {
      vault: { type: 'string' },
      config: { type: 'string' },
      codigo: { type: 'string' },
      nombre: { type: 'string' },
      slug: { type: 'string' },
      descripcion: { type: 'string' },
      tecnologias: { type: 'string' },
      repos: { type: 'string' },
      familia: { type: 'string' },
      email: { type: 'string' },
      rol: { type: 'string' },
      proyectos: { type: 'string' },
      dias: { type: 'string' },
      usuario: { type: 'string' },
      proyecto: { type: 'string' },
      modulo: { type: 'string' },
      titulo: { type: 'string' },
      resumen: { type: 'string' },
      version: { type: 'string' },
      fecha: { type: 'string' },
      notas: { type: 'string' },
      help: { type: 'boolean', short: 'h' },
    },
  });
  const [command, subcommand, argument, secondArgument] = positionals;
  const configDir = path.resolve(values.config ?? defaultConfigDir());

  if (!command || values.help) {
    console.log(HELP);
    return 0;
  }

  if (command === 'init') {
    if (!values.vault) throw new Error('Indicá --vault <carpeta>');
    const vaultDir = path.resolve(values.vault);
    const configFile = path.join(configDir, 'kb.config.json');
    await mkdir(configDir, { recursive: true });
    let config: Record<string, unknown> = {};
    try {
      config = JSON.parse(await readFile(configFile, 'utf8')) as Record<string, unknown>;
    } catch {
      config = {};
    }
    config['vaultDir'] = vaultDir;
    await writeFile(configFile, `${JSON.stringify(config, null, 2)}\n`, 'utf8');
    const loaded = await loadConfig(configDir);
    const commit = await initVault(vaultDir, loaded.manualAuthor);
    console.log(`Vault creado en ${vaultDir} (commit ${commit.slice(0, 8)}). Configuración: ${configFile}`);
    return 0;
  }

  const config = await loadConfig(configDir);

  if (command === 'proyecto' && subcommand === 'crear') {
    const service = await openService(config);
    const result = await service.createProject(adminActor(config), {
      codigo: values.codigo ?? '',
      nombre: values.nombre ?? '',
      slug: values.slug,
      descripcion: values.descripcion ?? '',
      tecnologias: list(values.tecnologias),
      repositorios: list(values.repos),
      familia: values.familia,
    });
    console.log(`Proyecto ${result.id} creado en ${result.ruta}`);
    return 0;
  }

  if (command === 'modulo' && subcommand === 'crear') {
    if (!values.proyecto || !values.codigo || !values.titulo) throw new Error('Faltan --proyecto, --codigo y --titulo');
    const service = await openService(config);
    const result = await service.create(adminActor(config), {
      project: values.proyecto,
      tipo: 'modulo',
      titulo: values.titulo,
      campos: { codigo_modulo: values.codigo },
      ...(values.descripcion ? { secciones: { Descripción: values.descripcion } } : {}),
      origen: 'humano',
    });
    console.log(`Módulo ${result.id} creado en ${result.ruta}`);
    return 0;
  }

  if (command === 'doc' && (subcommand === 'registrar' || subcommand === 'actualizar')) {
    const service = await openService(config);
    if (subcommand === 'registrar') {
      if (!argument || !values.proyecto) throw new Error('Uso: kb doc registrar <archivo> --proyecto <código> [--modulo <código o MOD-…>]');
      const project = values.proyecto.toUpperCase();
      const module = values.modulo && !values.modulo.toUpperCase().startsWith('MOD-') ? `MOD-${project}-${values.modulo.toUpperCase()}` : values.modulo;
      const result = await service.registerDocument(adminActor(config), {
        project,
        ...(module ? { modulo: module } : {}),
        fileName: path.basename(argument),
        bytes: await readFile(path.resolve(argument)),
        ...(values.titulo ? { titulo: values.titulo } : {}),
        ...(values.resumen ? { resumen: values.resumen } : {}),
        ...(values.version ? { version: values.version } : {}),
        ...(values.fecha ? { fecha_documento: values.fecha } : {}),
      });
      console.log(`Documento ${result.id} registrado: ${result.archivo} (commit ${result.commit.slice(0, 8)})`);
      return 0;
    }
    if (!argument || !secondArgument) throw new Error('Uso: kb doc actualizar <DOC-id> <archivo> [--version <v>] [--notas <texto>]');
    const result = await service.updateDocument(adminActor(config), {
      id: argument,
      fileName: path.basename(secondArgument),
      bytes: await readFile(path.resolve(secondArgument)),
      ...(values.version ? { version: values.version } : {}),
      ...(values.notas ? { notas: values.notas } : {}),
    });
    console.log(`Documento ${result.id} actualizado a la versión ${result.version}: ${result.archivo} (commit ${result.commit.slice(0, 8)})`);
    return 0;
  }

  if (command === 'usuarios' && ['crear', 'listar', 'revocar'].includes(subcommand ?? '')) {
    // Through the service: every change is audited and the user's USR note is kept in the vault.
    const service = await openService(config);
    if (subcommand === 'crear') {
      if (!argument) throw new Error('Indicá el usuario');
      if (!isRole(values.rol)) throw new Error('Indicá --rol lector|contribuidor|revisor|admin');
      const { token } = await service.createUser(adminActor(config), {
        user: argument,
        name: values.nombre ?? argument,
        email: values.email ?? `${argument}@localhost`,
        role: values.rol,
        projects: values.proyectos ? list(values.proyectos) : ['*'],
        validDays: Number(values.dias ?? 180),
      });
      console.log(`Usuario ${argument} creado (${values.rol}). Token (se muestra UNA sola vez):\n\n${token}\n`);
      return 0;
    }
    if (subcommand === 'listar') {
      const users = await service.listUsers(adminActor(config));
      console.table(users.map(({ user, name, role, projects, expires, active }) => ({ user, name, role, projects: projects.join(','), expires: expires.slice(0, 10), active })));
      return 0;
    }
    if (!argument) throw new Error('Indicá el usuario');
    await service.revokeUser(adminActor(config), argument);
    console.log(`Usuario ${argument} revocado`);
    return 0;
  }

  if (command === 'validar') {
    const service = await openService(config);
    const report = await service.auditVault(adminActor(config));
    console.log(JSON.stringify(report, null, 2));
    const problems =
      report.enlaces_rotos.length +
      report.ids_duplicados.length +
      report.metadatos.length +
      report.adjuntos_sin_ficha.length +
      report.documentos_sin_archivo.length +
      report.documentos_modificados.length +
      report.problemas_de_carga.length;
    return problems ? 1 : 0;
  }

  if (command === 'serve') {
    const users = await openUsers(config);
    const service = await openService(config, users);
    const server = listen(createHttpApp(service, users, config), config);
    const scheduler = new SyncScheduler(service, {
      intervalMs: config.watchIntervalSeconds * 1000,
      quietMs: config.quietSeconds * 1000,
      onError: (error) => console.error('[kb] sincronización manual:', error),
    });
    scheduler.start();
    console.error(`[kb] MCP escuchando en ${config.tls ? 'https' : 'http'}://${config.host}:${config.port}/mcp`);
    if (!config.tls && !['127.0.0.1', 'localhost', '::1'].includes(config.host)) {
      console.error('[kb] ADVERTENCIA: escuchando sin TLS fuera de localhost; usá un proxy HTTPS o configurá "tls".');
    }
    await new Promise<void>((resolve) => server.on('close', () => resolve()));
    await scheduler.stop();
    return 0;
  }

  if (command === 'stdio') {
    if (!values.usuario) throw new Error('Indicá --usuario');
    const users = await openUsers(config);
    const record = users.find(values.usuario);
    if (!record) throw new Error(`No hay un usuario activo ${values.usuario}`);
    const service = await openService(config, users);
    startStdio(service, UserStore.toActor(record, false, 'stdio', true));
    return -1;
  }

  if (command === 'auditoria' && subcommand === 'verificar') {
    const audit = new AuditLog(config.configDir);
    await audit.load();
    const result = await audit.verify();
    console.log(result.ok ? `Cadena íntegra: ${result.records} registros` : `Cadena ROTA en ${result.brokenAt}`);
    return result.ok ? 0 : 1;
  }

  console.error(HELP);
  return 2;
}

main()
  .then((code) => {
    if (code >= 0) process.exitCode = code;
  })
  .catch((error: unknown) => {
    if (error instanceof KbError) console.error(`[${error.code}] ${error.message}${error.details ? `\n${JSON.stringify(error.details, null, 2)}` : ''}`);
    else console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  });
