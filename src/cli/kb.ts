#!/usr/bin/env node
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { AuditLog } from '../access/audit.ts';
import { isRole, type Actor } from '../access/roles.ts';
import { UserStore } from '../access/users.ts';
import { defaultConfigDir, loadConfig, type KbConfig } from '../config.ts';
import { importZf1Code, type CodeImportResult } from '../importers/zf1/import-code.ts';
import { createHttpApp, listen } from '../mcp/http.ts';
import { startStdio } from '../mcp/stdio.ts';
import { KbError } from '../service/errors.ts';
import { KnowledgeService } from '../service/knowledge-service.ts';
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
  kb importar codigo --proyecto ERP --repo <carpeta> [--modulos a,b] [--tabla <archivo>]
                     [--raiz <carpeta de módulos>] [--salida <carpeta>] [--aplicar]
                                                     genera fichas de módulos y opciones desde un repo
                                                     Zend Framework 1 (sin --aplicar solo simula)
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
  };
}

async function openService(config: KbConfig): Promise<KnowledgeService> {
  const audit = new AuditLog(config.configDir);
  await audit.load();
  const service = new KnowledgeService({
    config,
    repo: new VaultRepository(config.vaultDir),
    git: new LocalGit(config.vaultDir),
    index: new KnowledgeIndex(),
    audit,
  });
  const { entries, problems } = await service.start();
  console.error(`[kb] vault cargado: ${entries} entradas${problems.length ? `, ${problems.length} con problemas` : ''}`);
  return service;
}

function printImportSummary(result: CodeImportResult, reportFile: string, output: string | undefined): void {
  const { repositorio, tabla, plan } = result;
  const modified = repositorio.modificados_sin_commit.length;
  console.log(`Repositorio: ${repositorio.nombre} @ ${repositorio.commit.slice(0, 8)}${modified ? ` (${modified} archivo(s) modificados sin commit; se leyó el commit)` : ''}`);
  console.log(`Tabla de módulos: ${tabla.archivo}${tabla.creada ? ' (creada: revisar códigos y títulos)' : ''}`);
  if (tabla.filas_nuevas.length && !tabla.creada) console.log(`  Filas nuevas para revisar: ${tabla.filas_nuevas.join(', ')}`);
  for (const problem of tabla.problemas) console.log(`  Problema: ${problem}`);
  console.log(`Módulos: ${result.modulos.join(', ') || '(ninguno)'}`);
  console.log(
    `Fichas: ${plan.creadas.length} nuevas, ${plan.actualizadas.length} actualizadas, ${plan.sin_cambios.length} sin cambios, ${plan.problemas.length} con problemas`,
  );
  console.log(`Excluidos: ${Object.keys(result.excluidos.modulos).length} módulo(s), ${result.excluidos.controladores.length} controlador(es) de los módulos elegidos`);
  for (const problem of result.problemas_de_generacion) console.log(`  Problema: ${problem}`);
  for (const item of plan.problemas.slice(0, 20)) console.log(`  ${item.id}: ${item.problemas.join('; ')}`);
  if (plan.sin_codigo.length) console.log(`Fichas generadas antes que ya no están en el código: ${plan.sin_codigo.join(', ')}`);
  for (const block of result.bloqueos) console.log(`No se aplicó: ${block}`);
  if (plan.aplicado) console.log(plan.commit ? `Aplicado en el commit ${plan.commit.slice(0, 8)}` : 'Aplicado: no había nada que cambiar');
  else console.log(`Simulación: no se escribió nada en el vault.${output ? ` Fichas de muestra en ${output}` : ''}`);
  console.log(`Detalle: ${reportFile}`);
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
      repo: { type: 'string' },
      modulos: { type: 'string' },
      tabla: { type: 'string' },
      salida: { type: 'string' },
      raiz: { type: 'string' },
      aplicar: { type: 'boolean' },
      help: { type: 'boolean', short: 'h' },
    },
  });
  const [command, subcommand, argument] = positionals;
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

  if (command === 'usuarios') {
    const users = await openUsers(config);
    if (subcommand === 'crear') {
      if (!argument) throw new Error('Indicá el usuario');
      if (!isRole(values.rol)) throw new Error('Indicá --rol lector|contribuidor|revisor|admin');
      const token = await users.create({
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
      console.table(users.list().map(({ user, name, role, projects, expires, active }) => ({ user, name, role, projects: projects.join(','), expires: expires.slice(0, 10), active })));
      return 0;
    }
    if (subcommand === 'revocar') {
      if (!argument) throw new Error('Indicá el usuario');
      console.log((await users.revoke(argument)) ? `Usuario ${argument} revocado` : `No hay un usuario activo ${argument}`);
      return 0;
    }
  }

  if (command === 'importar' && subcommand === 'codigo') {
    if (!values.proyecto) throw new Error('Falta --proyecto <código>');
    if (!values.repo) throw new Error('Falta --repo <carpeta del repositorio de código>');
    const project = values.proyecto.toUpperCase();
    const importDir = path.join(config.configDir, 'importar');
    const output = values.salida ? path.resolve(values.salida) : undefined;
    const fromVault = output ? path.relative(config.vaultDir, output) : '..';
    if (!fromVault.startsWith('..') && !path.isAbsolute(fromVault)) throw new Error('--salida debe quedar fuera del vault');
    const service = await openService(config);
    const result = await importZf1Code({
      service,
      actor: adminActor(config),
      project,
      repoDir: path.resolve(values.repo),
      tableFile: path.resolve(values.tabla ?? path.join(importDir, `${project}.modulos.json`)),
      modulesRoot: values.raiz,
      modules: values.modulos ? list(values.modulos) : undefined,
      apply: values.aplicar ?? false,
      includeContent: !!output,
    });
    const { archivos, ...plan } = result.plan;
    const reportFile = path.join(importDir, `${project}.reporte.json`);
    await mkdir(importDir, { recursive: true });
    await writeFile(reportFile, `${JSON.stringify({ ...result, plan }, null, 2)}\n`, 'utf8');
    if (output && archivos) {
      for (const file of archivos) {
        const target = path.join(output, ...file.ruta.split('/'));
        await mkdir(path.dirname(target), { recursive: true });
        await writeFile(target, file.contenido, 'utf8');
      }
    }
    printImportSummary(result, reportFile, output);
    return result.bloqueos.length || plan.problemas.length || result.tabla.problemas.length ? 1 : 0;
  }

  if (command === 'validar') {
    const service = await openService(config);
    const report = await service.auditVault(adminActor(config));
    console.log(JSON.stringify(report, null, 2));
    const problems = report.enlaces_rotos.length + report.ids_duplicados.length + report.metadatos.length + report.problemas_de_carga.length;
    return problems ? 1 : 0;
  }

  if (command === 'serve') {
    const service = await openService(config);
    const users = await openUsers(config);
    const server = listen(createHttpApp(service, users, config), config);
    const timer = setInterval(() => {
      service.syncManualChanges().catch((error: unknown) => console.error('[kb] sincronización manual:', error));
    }, config.watchIntervalSeconds * 1000);
    timer.unref();
    console.error(`[kb] MCP escuchando en ${config.tls ? 'https' : 'http'}://${config.host}:${config.port}/mcp`);
    if (!config.tls && !['127.0.0.1', 'localhost', '::1'].includes(config.host)) {
      console.error('[kb] ADVERTENCIA: escuchando sin TLS fuera de localhost; usá un proxy HTTPS o configurá "tls".');
    }
    await new Promise<void>((resolve) => server.on('close', () => resolve()));
    return 0;
  }

  if (command === 'stdio') {
    if (!values.usuario) throw new Error('Indicá --usuario');
    const users = await openUsers(config);
    const record = users.find(values.usuario);
    if (!record) throw new Error(`No hay un usuario activo ${values.usuario}`);
    const service = await openService(config);
    startStdio(service, UserStore.toActor(record, false, 'stdio'));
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
