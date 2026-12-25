#!/usr/bin/env node
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { AuditLog } from '../access/audit.ts';
import { SecretBox } from '../access/crypto-box.ts';
import { LOOPBACK_NETWORKS, panelOnNetwork } from '../access/networks.ts';
import { retryWhileUnavailable } from '../access/db.ts';
import { isRole, type Actor } from '../access/roles.ts';
import { accountsOf, migrateUsers, oauthOf, openUserStore } from '../access/open-users.ts';
import { UserStore, type NewUser } from '../access/users.ts';
import { PASSPHRASE_VARIABLE, passphraseFromEnvironment, shortPassphrase } from '../backup/cifrado.ts';
import { CODE_DIR, type CodeVersion, codeVersion } from '../backup/codigo.ts';
import { createBackup, DECRYPTOR_FILE, decryptorSha256, foreignNotice, NO_PASSPHRASE, SHORT_PASSPHRASE, uncheckedNotice } from '../backup/respaldo.ts';
import { DEFAULT_MIRRORS, GraphBuilder } from '../builder/builder.ts';
import { graphifyProgram } from '../builder/graphify.ts';
import { runManagedBuilder } from '../builder/managed.ts';
import { BuilderServer } from '../builder/server.ts';
import { acquireLock } from '../builder/state.ts';
import { restoreBackup } from '../backup/restaurar.ts';
import { parseSchemaModel } from '../schema-map/model.ts';
import { extractFromServer, SCHEMA_PASSWORD_VARIABLE } from '../schema-map/mysql-schema.ts';
import { defaultConfigDir, loadConfig, readConfigFile, resolveConfig, type KbConfig } from '../config.ts';
import { panelExposureIssue } from '../http/app.ts';
import { onShutdownSignal, startServer } from '../http/lifecycle.ts';
import { certificateWarning, readCertificate, secondFactorWarning } from '../http/warnings.ts';
import { startStdio } from '../mcp/stdio.ts';
import { KbError } from '../service/errors.ts';
import type { ServiceDeps } from '../service/context.ts';
import { KnowledgeService } from '../service/knowledge-service.ts';
import { GRAPHS_MCP_PATH } from '../service/oauth.ts';
import { cliOperator, firstAdmin, identitySources, needsFirstAdmin } from './identity.ts';
import { describeError } from './texts.ts';
import { initVault } from '../service/vault-init.ts';
import { LocalGit } from '../vault/git.ts';
import { VaultRepository } from '../vault/repository.ts';
import { KnowledgeIndex } from '../vault/search-index.ts';
import { connectSupervisor, secretEnv } from '../supervisor/link.ts';
import type { SupervisorLink } from '../supervisor/protocol.ts';
import { DpapiSecretStore, SECRETS_FILE } from '../supervisor/secrets.ts';
import { ServerSupervisor } from '../supervisor/supervisor.ts';

const HELP = `kb — base de conocimiento (vault Obsidian + servidor MCP)

Uso:
  kb init --vault <carpeta> [--config <carpeta>]      crea el vault y la configuración
  kb proyecto crear --codigo ERP --nombre <nombre> --descripcion <texto>
                    [--slug <slug>] [--tecnologias a,b] [--repos url1,url2] [--familia <f>]
                    [--rama <rama principal>]
  kb usuarios crear <usuario> --nombre <n> --email <e> --rol <lector|contribuidor|revisor|admin>
                    --proyectos <ERP,ASM|*> [--dias 180]   vigencia del token: de 1 a 365 días
                    [--servicio]                     cuenta de un script o de CI, no de una persona: solo
                                                     token, sin contraseña; rol hasta contribuidor (con
                                                     "auth.database")
  kb usuarios renovar <usuario> [--dias 180]          token nuevo; el anterior deja de funcionar
  kb usuarios listar | kb usuarios revocar <usuario> [--a <usuario> | --sin-responsable]
  kb usuarios migrar                                  pasa usuarios.json, con sus tokens, a la base de
                                                     "auth.database" (contraseña en KB_DB_PASSWORD)
  kb usuarios contrasena <usuario>                    contraseña temporal para el panel, que el usuario
                                                     cambia al entrar; también desbloquea la cuenta
  kb usuarios restablecer <usuario> [--con-2fa]       enlace de un solo uso, por 24 horas, para que el
                                                     usuario elija su contraseña (necesita "publicUrl");
                                                     --con-2fa también le quita el segundo factor
  kb usuarios desbloquear <usuario>                   abre una cuenta bloqueada por intentos fallidos
  kb usuarios quitar-2fa <usuario>                    quita el segundo factor (teléfono perdido); también
                                                     el propio, sin código: la salida del administrador
  kb clientes listar                                  los clientes OAuth (Claude Code) que piden tokens
  kb clientes registrar --nombre <n> --puerto <p>     cliente a mano para un Claude Code que no se registra
                                                     solo; muestra el "claude mcp add" que lo usa
  kb clientes quitar <client_id>                      quita el cliente y corta ya todos sus tokens
  kb modulo crear --proyecto ERP --codigo AFI --titulo <título> [--descripcion <texto>]
                  [--repositorio <url, una de las del proyecto>] [--rama <rama principal>]
  kb doc registrar <archivo> --proyecto ERP [--modulo AFI|MOD-ERP-AFI] [--titulo <t>]
                   [--resumen <texto>] [--version 1] [--fecha AAAA-MM-DD]
                                                     agrega un documento (Word, Excel, PowerPoint, PDF…)
  kb doc actualizar <DOC-id> <archivo> [--version <v>] [--notas <texto>]
                                                     reemplaza un documento por una versión nueva
  kb bd extraer --host <servidor> --usuario-bd <usuario> --esquema <base> --salida <archivo.json>
                [--puerto 3306] [--tls]              lee la estructura de una base MySQL de desarrollo
                                                     (tablas, columnas, claves e índices; nunca filas) con
                                                     un usuario de solo lectura; su contraseña va en la
                                                     variable KB_BD_PASSWORD
  kb bd importar <modelo.json> --proyecto MV3 [--dry-run] [--reemplazar-esquema <anterior>]
                                                     convierte ese archivo en las notas de las tablas del
                                                     proyecto, en un commit; --dry-run solo dice qué haría;
                                                     --reemplazar-esquema pasa el mapa a una copia más nueva
                                                     de la misma base que tiene otro nombre
  kb grafo subir <graph.json> --proyecto MV3 --repositorio <url> --rama <rama>
                 [--commit <sha>] [--fecha-commit <fecha ISO>] [--graphify <versión>] [--forzar]
                                                     guarda el grafo de código que hizo graphify de ese
                                                     repositorio y rama; --forzar acepta uno con muchos
                                                     menos nodos que el actual
  kb grafo listar [--proyecto MV3]                   los grafos guardados, con su commit y su tamaño
  kb grafo borrar --proyecto MV3 --repositorio <url o nombre> --rama <rama>
  kb constructor [--una-vez] [--servidor <url>] [--espejos <carpeta>]
                                                     construye los grafos desde GitLab con graphify y los
                                                     sube, cada minuto, con la cuenta de servicio de KB_TOKEN
                                                     (KB_URL: el servidor; los espejos, en --espejos,
                                                     KB_ESPEJOS o la carpeta kb-grafos/espejos de C:);
                                                     --una-vez hace un ciclo y termina; con «Encender» en
                                                     Sistema → Grafos del panel, kb serve lo corre solo
  kb reparar identidad --de <nombre> --a <usuario>   acredita a un usuario lo firmado con un nombre
                                                     que nunca fue usuario registrado
  kb validar                                         audita el vault (código 1 si hay problemas)
  kb serve                                           servidor MCP por HTTP(S)
  kb supervisor                                      arranca kb serve, lo vuelve a arrancar si se cae y
                                                     guarda sus secretos; lo lanza la tarea «KB supervisor»
                                                     (scripts\\instalar-servidor.ps1), no es de uso diario
  kb stdio --usuario <usuario>                       servidor MCP por stdio (desarrollo)
  kb auditoria verificar                             verifica la cadena de auditoría
  kb version                                         de qué commit corre este servidor y si su carpeta
                                                     tiene cambios sin confirmar
  kb respaldo <carpeta> [--conservar <n>] [--fuentes <carpeta>]
                                                     copia el vault y el código del servidor (un bundle git
                                                     de cada uno), la configuración y la auditoría a una
                                                     carpeta con fecha; --conservar deja solo los <n>
                                                     respaldos más nuevos; --fuentes toma el código de otra
                                                     carpeta (la de desarrollo, con todas sus ramas);
                                                     siempre cifrado: sin KB_RESPALDO_CLAVE no escribe nada
  kb restaurar <respaldo> --vault <carpeta nueva> [--config <carpeta nueva>] [--fuentes <carpeta nueva>]
               [--con-instalacion] [--sin-firma]
                                                     reconstruye el vault (y la configuración, y con
                                                     --fuentes el código) desde una carpeta kb-respaldo-…
                                                     o un archivo .bundle, en carpetas vacías, comprueba la
                                                     firma del manifiesto y compara el resultado con él;
                                                     --con-instalacion conserva las claves de la instalación
                                                     de origen (una mudanza); --sin-firma acepta un respaldo
                                                     anterior a la firma

Identidad: proyecto, modulo, doc, bd importar, grafo, usuarios, clientes, reparar y validar se ejecutan como un administrador activo,
tomado de --usuario <usuario>, de la variable KB_USER o de la cuenta del sistema operativo, en ese
orden. Mientras no haya ningún administrador, "kb usuarios crear <usuario> --rol admin" crea el primero.

Configuración: <config>/kb.config.json (por defecto ${defaultConfigDir()}, o la variable KB_CONFIG_DIR).`;

function list(value: string | undefined): string[] {
  return (value ?? '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

/**
 * `users` is passed when the caller also needs the store (the HTTP server verifies tokens with it).
 * `sync: false` for a one-shot command: the edits made in Obsidian are the server's to commit, once
 * they settle; a command only reports that they are there.
 */
async function openService(
  config: KbConfig,
  users?: UserStore,
  options: { sync?: boolean; code?: CodeVersion; supervisor?: SupervisorLink; backups?: ServiceDeps['backups'] } = {},
): Promise<KnowledgeService> {
  const audit = new AuditLog(config.configDir);
  await audit.load();
  const store = users ?? (await openUsers(config));
  const { code, supervisor, backups, ...start } = options;
  const service = new KnowledgeService({
    config,
    repo: new VaultRepository(config.vaultDir),
    git: new LocalGit(config.vaultDir),
    index: new KnowledgeIndex(),
    audit,
    users: store,
    accounts: accountsOf(store),
    oauth: oauthOf(store),
    ...(code ? { code } : {}),
    ...(supervisor ? { supervisor } : {}),
    ...(backups ? { backups } : {}),
  });
  const { entries, problems, vaultProblem, temporariesRemoved } = await service.start(start);
  console.error(`[kb] vault cargado: ${entries} entradas${problems.length ? `, ${problems.length} con problemas` : ''}`);
  if (temporariesRemoved) console.error(`[kb] ${temporariesRemoved} archivo(s) temporal(es) de escrituras cortadas eliminados`);
  // The same facts /healthz and the panel show, for whoever started the process.
  const { problemas, avisos } = service.status();
  for (const aviso of avisos) console.error(`[kb] AVISO: ${aviso}`);
  for (const problem of problemas) console.error(`[kb] PROBLEMA: ${problem}`);
  if (options.sync === false && !vaultProblem) {
    const pending = await service.pendingManualChanges();
    if (pending.paths.length)
      console.error(`[kb] ${pending.paths.length} archivo(s) editados a mano sin confirmar; el servidor los confirma cuando dejan de cambiar`);
  }
  return service;
}

/** The stores this command opened: closed when it ends, or a connection to the database would keep the process alive. */
const openedStores: UserStore[] = [];

/** The users in `usuarios.json`, or in the database of `auth.database` (ADR-023). */
async function openUsers(config: KbConfig, env: NodeJS.ProcessEnv = process.env): Promise<UserStore> {
  const users = await openUserStore(config, env);
  openedStores.push(users);
  return users;
}

async function closeStores(): Promise<void> {
  await Promise.all(openedStores.splice(0).map((users) => users.close().catch(() => undefined)));
}

/** The service and the administrator running the command, who is identified before the vault is touched. */
async function openAsOperator(config: KbConfig, option: string | undefined): Promise<{ service: KnowledgeService; operator: Actor }> {
  const users = await openUsers(config);
  const operator = cliOperator(users, identitySources(option));
  return { service: await openService(config, users, { sync: false }), operator };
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
      rama: { type: 'string' },
      repositorio: { type: 'string' },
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
      de: { type: 'string' },
      a: { type: 'string' },
      conservar: { type: 'string' },
      fuentes: { type: 'string' },
      'sin-firma': { type: 'boolean' },
      'sin-responsable': { type: 'boolean' },
      'con-instalacion': { type: 'boolean' },
      puerto: { type: 'string' },
      host: { type: 'string' },
      'usuario-bd': { type: 'string' },
      esquema: { type: 'string' },
      'reemplazar-esquema': { type: 'string' },
      salida: { type: 'string' },
      tls: { type: 'boolean' },
      'con-2fa': { type: 'boolean' },
      servicio: { type: 'boolean' },
      'dry-run': { type: 'boolean' },
      commit: { type: 'string' },
      'fecha-commit': { type: 'string' },
      graphify: { type: 'string' },
      forzar: { type: 'boolean' },
      'una-vez': { type: 'boolean' },
      gestionado: { type: 'boolean' },
      servidor: { type: 'string' },
      espejos: { type: 'string' },
      help: { type: 'boolean', short: 'h' },
    },
  });
  const [command, subcommand, argument, secondArgument] = positionals;
  const configDir = path.resolve(values.config ?? defaultConfigDir());

  if (!command || values.help) {
    console.log(HELP);
    return 0;
  }

  if (command === 'supervisor') {
    // What the task «KB supervisor» starts with the machine (SC-2026-023). Before reading the configuration: a
    // `kb.config.json` that does not load is what it has to bring back, not a reason to end.
    const supervisor = new ServerSupervisor({ configDir, secrets: new DpapiSecretStore(path.join(configDir, SECRETS_FILE)) });
    await supervisor.start();
    console.error(
      `[kb] supervisor: servidor en el proceso ${supervisor.pid ?? '(esperando otro intento)'}; registro en ${path.join(configDir, 'servidor.log')}`,
    );
    await new Promise<void>((resolve) => {
      onShutdownSignal(
        async (signal) => {
          console.error(`[kb] supervisor: deteniendo el servidor (${signal})…`);
          await supervisor.stop();
          resolve();
        },
        { exit: (code) => process.exit(code), graceMs: 30_000 },
      );
    });
    return 0;
  }

  if (command === 'constructor') {
    // Started by `kb serve` (SC-2026-010): it talks with the server through the channel of the fork, with no token.
    if (values.gestionado) return runManagedBuilder(path.resolve(values.espejos ?? process.env['KB_ESPEJOS'] ?? DEFAULT_MIRRORS), graphifyProgram());
    // A client of the server, like any other: it needs no configuration folder, only the server and its token.
    const server = values.servidor?.trim() || process.env['KB_URL']?.trim();
    const token = process.env['KB_TOKEN']?.trim();
    if (!server) throw new Error('Defina KB_URL (o --servidor) con la dirección del servidor, por ejemplo https://kb-murano.viamatica.com:8787');
    if (!token) throw new Error('Defina KB_TOKEN con el token de la cuenta de servicio del constructor');
    const root = path.resolve(values.espejos ?? process.env['KB_ESPEJOS'] ?? DEFAULT_MIRRORS);
    await mkdir(root, { recursive: true });
    const release = await acquireLock(root);
    const log = (line: string) => console.log(`${new Date().toISOString()} ${line}`);
    const builder = new GraphBuilder({ server: new BuilderServer(server, token), root, graphify: graphifyProgram(), log });
    try {
      if (values['una-vez']) {
        const plan = await new BuilderServer(server, token).plan();
        const jobs = await builder.cycle(plan);
        const failed = jobs.filter((job) => job.resultado === 'error').length;
        log(`${jobs.length} repositorio(s), ${failed} con error`);
        return failed ? 1 : 0;
      }
      log(`constructor en ${root}, contra ${server}; Ctrl+C lo detiene`);
      const stop = new AbortController();
      process.once('SIGINT', () => stop.abort());
      process.once('SIGTERM', () => stop.abort());
      await builder.loop(stop.signal);
      return 0;
    } finally {
      await release();
    }
  }

  if (command === 'init') {
    if (!values.vault) throw new Error('Indique --vault <carpeta>');
    const vaultDir = path.resolve(values.vault);
    const configFile = path.join(configDir, 'kb.config.json');
    const fileConfig = { ...(await readConfigFile(configDir)), vaultDir };
    const commit = await initVault({ repo: new VaultRepository(vaultDir), git: new LocalGit(vaultDir) }, resolveConfig(fileConfig, configDir).manualAuthor);
    // Only a vault that exists replaces the one the configuration points to.
    await mkdir(configDir, { recursive: true });
    await writeFile(configFile, `${JSON.stringify(fileConfig, null, 2)}\n`, 'utf8');
    console.log(`Vault creado en ${vaultDir} (commit ${commit.slice(0, 8)}). Configuración: ${configFile}`);
    return 0;
  }

  if (command === 'version') {
    // Before the configuration is read: it tells what code this is, wherever its server keeps the vault.
    const code = await codeVersion();
    if (code.problema !== undefined) {
      console.log(`kb-mcp ${code.kb_mcp} en ${code.carpeta}: sin commit que mostrar (${code.problema})`);
      return 0;
    }
    const pending = code.sin_confirmar
      ? `${code.sin_confirmar} archivo(s) sin confirmar: lo que corre no es exactamente ese commit`
      : 'sin cambios sin confirmar';
    console.log(
      `kb-mcp ${code.kb_mcp}, commit ${code.commit} (${code.rama ? `rama ${code.rama}` : 'sin rama'}, ${code.commits} commits) en ${code.carpeta}; ${pending}`,
    );
    return 0;
  }

  if (command === 'restaurar') {
    // Before the configuration is read: a restore builds a copy somewhere else and never touches the server's own.
    if (!subcommand || !values.vault)
      throw new Error(
        'Uso: kb restaurar <carpeta kb-respaldo-… o archivo .bundle> --vault <carpeta nueva> [--config <carpeta nueva>] [--fuentes <carpeta nueva>] [--con-instalacion] [--sin-firma]',
      );
    const result = await restoreBackup({
      source: subcommand,
      vaultDir: values.vault,
      ...(values.config ? { configDir: values.config } : {}),
      ...(values.fuentes ? { codeDir: values.fuentes } : {}),
      passphrase: passphraseFromEnvironment(),
      acceptUnsigned: values['sin-firma'] === true,
      keepInstallation: values['con-instalacion'] === true,
    });
    if (values['sin-firma'] && result.manifest?.version === 1) {
      console.error(
        '[kb] AVISO: respaldo sin firma (anterior a SC-2026-025): nada prueba que no lo hayan cambiado; se restauró porque se pidió con --sin-firma',
      );
    }
    if (result.comparaciones.length) {
      const short = (value: string) => (/^[0-9a-f]{40,64}$/.test(value) ? `${value.slice(0, 12)}…` : value);
      console.table(
        result.comparaciones.map(({ campo, esperado, encontrado, coincide }) => ({
          campo,
          esperado: short(esperado),
          encontrado: short(encontrado),
          coincide: coincide ? 'sí' : 'NO',
        })),
      );
    }
    const entries = Object.values(result.entradas).reduce((total, count) => total + count, 0);
    const where = `${result.commits} commits (${result.commit.slice(0, 8)}), ${entries} entradas en ${result.vaultDir}${result.configDir ? `; configuración en ${result.configDir}` : ''}${result.codeDir ? `; código en ${result.codeDir}` : ''}`;
    if (!result.ok) {
      const failed = result.comparaciones.filter((comparison) => !comparison.coincide).map((comparison) => comparison.campo);
      console.log(`Restauración con DIFERENCIAS en ${failed.join(', ')}: ${where}. Revise el respaldo antes de usar la copia.`);
      return 1;
    }
    console.log(`Restauración completa${result.manifest ? '' : ' (sin manifiesto: sin comparaciones)'}: ${where}`);
    if (result.configDir) {
      console.log(
        `Después: "kb validar --config ${result.configDir}" y, para probar el servidor sobre la copia en otro puerto, "kb serve --config ${result.configDir}" con la variable KB_PORT (por ejemplo 18787).`,
      );
    }
    if (result.instalacionOmitida) {
      console.log(
        `Las claves de la instalación del servidor de origen (${result.instalacionOmitida.join(', ')}) no se copiaron: son de aquella máquina. Póngalas para esta en ${path.join(result.configDir ?? '', 'kb.config.json')}, o repita con --con-instalacion si es la misma instalación (una mudanza).`,
      );
    }
    if (result.usersSetAside) {
      console.log(
        `Los usuarios viven en la base de "auth.database"; su copia del respaldo quedó en ${result.usersSetAside}. Solo si la base se perdió: el DBA la vuelve a crear con docs/sql/kb_usuarios-v2.sql, se renombra esa copia a usuarios.json y se corre "kb usuarios migrar --config ${result.configDir}".`,
      );
    }
    return 0;
  }

  if (command === 'bd' && subcommand === 'extraer') {
    // Before the configuration is read: it runs on any computer that reaches the development database, kb server or not.
    const { host, esquema: schema, salida: output } = values;
    const user = values['usuario-bd'];
    const port = Number(values.puerto ?? 3306);
    if (!host || !user || !schema || !output || !Number.isInteger(port) || port < 1 || port > 65535) {
      throw new Error(
        `Uso: kb bd extraer --host <servidor> --usuario-bd <usuario> --esquema <base> --salida <archivo.json> [--puerto 3306] [--tls]; la contraseña en la variable ${SCHEMA_PASSWORD_VARIABLE}`,
      );
    }
    const model = await extractFromServer({ host, port, user, schema, tls: values.tls ?? false, password: process.env[SCHEMA_PASSWORD_VARIABLE] });
    const file = path.resolve(output);
    await writeFile(
      file,
      `${JSON.stringify(model, null, 2)}
`,
      'utf8',
    );
    const views = model.tablas.filter((table) => table.clase === 'vista').length;
    const keys = model.tablas.reduce((total, table) => total + table.claves_foraneas.length, 0);
    console.log(`${model.esquema} (MySQL ${model.version_motor}): ${model.tablas.length - views} tablas, ${views} vistas, ${keys} claves foráneas → ${file}`);
    if (model.rutinas) console.log(`${model.rutinas} procedimiento(s) o función(es): no entran en el mapa.`);
    console.log(`Revise el archivo y después impórtelo en el servidor de la kb: kb bd importar "${file}" --proyecto <código> --dry-run, y sin --dry-run.`);
    return 0;
  }

  const config = await loadConfig(configDir);

  if (command === 'proyecto' && subcommand === 'crear') {
    const { service, operator } = await openAsOperator(config, values.usuario);
    const result = await service.createProject(operator, {
      codigo: values.codigo ?? '',
      nombre: values.nombre ?? '',
      slug: values.slug,
      descripcion: values.descripcion ?? '',
      tecnologias: list(values.tecnologias),
      repositorios: list(values.repos),
      rama_principal: values.rama,
      familia: values.familia,
    });
    console.log(`Proyecto ${result.id} creado en ${result.ruta}`);
    return 0;
  }

  if (command === 'modulo' && subcommand === 'crear') {
    if (!values.proyecto || !values.codigo || !values.titulo) throw new Error('Faltan --proyecto, --codigo y --titulo');
    const { service, operator } = await openAsOperator(config, values.usuario);
    const result = await service.create(operator, {
      project: values.proyecto,
      tipo: 'modulo',
      titulo: values.titulo,
      campos: {
        codigo_modulo: values.codigo,
        ...(values.repositorio ? { repositorio: values.repositorio } : {}),
        ...(values.rama ? { rama_principal: values.rama } : {}),
      },
      ...(values.descripcion ? { secciones: { Descripción: values.descripcion } } : {}),
      origen: 'humano',
    });
    console.log(`Módulo ${result.id} creado en ${result.ruta}`);
    return 0;
  }

  if (command === 'doc' && (subcommand === 'registrar' || subcommand === 'actualizar')) {
    const { service, operator } = await openAsOperator(config, values.usuario);
    if (subcommand === 'registrar') {
      if (!argument || !values.proyecto) throw new Error('Uso: kb doc registrar <archivo> --proyecto <código> [--modulo <código o MOD-…>]');
      const project = values.proyecto.toUpperCase();
      const module = values.modulo && !values.modulo.toUpperCase().startsWith('MOD-') ? `MOD-${project}-${values.modulo.toUpperCase()}` : values.modulo;
      const result = await service.registerDocument(operator, {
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
    const result = await service.updateDocument(operator, {
      id: argument,
      fileName: path.basename(secondArgument),
      bytes: await readFile(path.resolve(secondArgument)),
      ...(values.version ? { version: values.version } : {}),
      ...(values.notas ? { notas: values.notas } : {}),
    });
    console.log(`Documento ${result.id} actualizado a la versión ${result.version}: ${result.archivo} (commit ${result.commit.slice(0, 8)})`);
    return 0;
  }

  if (command === 'bd' && subcommand === 'importar') {
    if (!argument || !values.proyecto) throw new Error('Uso: kb bd importar <modelo.json> --proyecto <código> [--dry-run] [--reemplazar-esquema <anterior>]');
    // The model is checked before the vault is opened: a wrong file stops here and touches nothing.
    const file = path.resolve(argument);
    let raw: unknown;
    try {
      raw = JSON.parse(await readFile(file, 'utf8'));
    } catch (error) {
      throw new Error(`${file} no se puede leer como JSON: ${(error as Error).message}`);
    }
    const model = parseSchemaModel(raw, file);
    const dryRun = values['dry-run'] ?? false;
    const { service, operator } = await openAsOperator(config, values.usuario);
    const replaces = values['reemplazar-esquema'];
    const result = await service.importSchema(operator, { project: values.proyecto, model, dryRun, ...(replaces !== undefined ? { replaces } : {}) });
    const some = (ids: string[]) => `${ids.slice(0, 20).join(', ')}${ids.length > 20 ? ` y ${ids.length - 20} más` : ''}`;
    console.log(`${result.proyecto} ← ${result.esquema} (extraído el ${result.extraido_en}): ${result.tablas} tablas y vistas`);
    if (result.reemplaza) console.log(`  el mapa pasa del esquema ${result.reemplaza} al ${result.esquema}: sus tablas se reescriben con el esquema nuevo`);
    console.log(
      `  nuevas ${result.nuevas.length}, cambiadas ${result.cambiadas.length}, obsoletas ${result.obsoletas.length}, sin cambios ${result.sin_cambios}`,
    );
    if (result.nuevas.length) console.log(`  nuevas: ${some(result.nuevas)}`);
    if (result.cambiadas.length) console.log(`  cambiadas: ${some(result.cambiadas)}`);
    if (result.obsoletas.length) console.log(`  obsoletas (la base ya no las tiene; quedan como obsoletas, no se borran): ${some(result.obsoletas)}`);
    if (result.comentarios_omitidos.length) {
      const where = result.comentarios_omitidos.map((omitted) => (omitted.columna ? `${omitted.tabla}.${omitted.columna}` : omitted.tabla));
      console.log(`  comentarios omitidos porque parecían secretos: ${some(where)}`);
    }
    if (result.rutinas) console.log(`  ${result.rutinas} procedimiento(s) o función(es): no entran en el mapa.`);
    if (dryRun) console.log('Simulación: no se escribió nada. Sin --dry-run, importa.');
    else console.log(result.commit ? `Importado en el commit ${result.commit.slice(0, 8)}.` : 'Nada cambió: no hizo falta un commit.');
    return 0;
  }

  if (command === 'grafo' && (subcommand === 'subir' || subcommand === 'listar' || subcommand === 'borrar')) {
    const describeGraph = (graph: { repo: string; rama: string; commit: string; nodos: number; aristas: number }) =>
      `${graph.repo} (${graph.rama}) commit ${graph.commit.slice(0, 12)}: ${graph.nodos} nodos, ${graph.aristas} aristas`;
    if (subcommand === 'subir') {
      if (!argument || !values.proyecto || !values.repositorio || !values.rama) {
        throw new Error('Uso: kb grafo subir <graph.json> --proyecto <código> --repositorio <url> --rama <rama> [--commit <sha>] [--forzar]');
      }
      const { service, operator } = await openAsOperator(config, values.usuario);
      const result = await service.uploadGraph(operator, {
        project: values.proyecto,
        repositorio: values.repositorio,
        rama: values.rama,
        file: path.resolve(argument),
        ...(values.commit ? { commit: values.commit } : {}),
        ...(values['fecha-commit'] ? { fecha_commit: values['fecha-commit'] } : {}),
        ...(values.graphify ? { graphify: values.graphify } : {}),
        forzar: values.forzar ?? false,
      });
      if (!result.cambio) {
        console.log(`${result.proyecto} ${describeGraph(result)}: es el mismo archivo que ya estaba; nada cambió.`);
        return 0;
      }
      console.log(`${result.proyecto} ${describeGraph(result)}: guardado.`);
      if ('nodos_antes' in result && result.nodos_antes !== undefined) console.log(`  antes tenía ${result.nodos_antes} nodos.`);
      if (result.omitidos) console.log(`  ${result.omitidos} nodo(s) con un texto que parecía un secreto: se guardaron sin ese texto.`);
      if (result.colgantes) console.log(`  ${result.colgantes} arista(s) hacia nodos que no están en el grafo: se descartaron.`);
      return 0;
    }
    const { service, operator } = await openAsOperator(config, values.usuario);
    if (subcommand === 'listar') {
      const { grafos } = await service.listGraphs(operator, values.proyecto ? { project: values.proyecto } : {});
      if (!grafos.length) console.log('No hay grafos guardados.');
      for (const graph of grafos) console.log(`${graph.proyecto} ${describeGraph(graph)}; subido el ${graph.subido_en} por ${graph.subido_por}`);
      return 0;
    }
    if (!values.proyecto || !values.repositorio || !values.rama) {
      throw new Error('Uso: kb grafo borrar --proyecto <código> --repositorio <url o nombre> --rama <rama>');
    }
    const removed = await service.removeGraph(operator, { project: values.proyecto, repositorio: values.repositorio, rama: values.rama });
    console.log(`${removed.proyecto} ${describeGraph(removed)}: borrado.`);
    return 0;
  }

  if (command === 'usuarios' && subcommand === 'migrar') {
    // The administrator is one of usuarios.json: the database has nobody yet.
    const source = new UserStore(config.configDir);
    await source.load();
    const operator = cliOperator(source, identitySources(values.usuario));
    const result = await migrateUsers(config);
    const audit = new AuditLog(config.configDir);
    await audit.load();
    await audit.record({
      user: operator.user,
      role: operator.role,
      authenticated: operator.authenticated,
      client: 'cli',
      tool: 'migrar_usuarios',
      ids: result.migrated.map((user) => `USR-${user}`),
      result: 'ok',
    });
    console.log(
      `Usuarios pasados a la base: ${result.migrated.join(', ') || 'ninguno'}${result.unchanged.length ? `; ya estaban: ${result.unchanged.join(', ')}` : ''}. usuarios.json quedó como ${result.renamedTo}; los tokens siguen valiendo.`,
    );
    return 0;
  }

  if (
    command === 'usuarios' &&
    ['crear', 'listar', 'revocar', 'renovar', 'contrasena', 'restablecer', 'desbloquear', 'quitar-2fa'].includes(subcommand ?? '')
  ) {
    // Through the service: every change is audited and the user's USR note is kept in the vault.
    const users = await openUsers(config);
    if (subcommand === 'crear') {
      if (!argument) throw new Error('Indique el usuario');
      if (!isRole(values.rol)) throw new Error('Indique --rol lector|contribuidor|revisor|admin');
      const input: NewUser = {
        user: argument,
        name: values.nombre ?? argument,
        email: values.email ?? `${argument}@localhost`,
        role: values.rol,
        projects: list(values.proyectos),
        validDays: Number(values.dias ?? 180),
        ...(values.servicio ? { service: true } : {}),
      };
      // Nobody can vouch for the first administrator yet: it registers itself.
      const operator = needsFirstAdmin(users) ? firstAdmin(input) : cliOperator(users, identitySources(values.usuario));
      const service = await openService(config, users, { sync: false });
      const { token } = await service.createUser(operator, input);
      if (input.service) {
        console.log(
          `Cuenta de servicio ${argument} creada (${values.rol}). Token (se muestra UNA sola vez; guárdelo en los secretos del script o de la integración continua, nunca en un repositorio):\n\n${token}\n`,
        );
        return 0;
      }
      console.log(`Usuario ${argument} creado (${values.rol}). Token (se muestra UNA sola vez):\n\n${token}\n`);
      return 0;
    }
    const operator = cliOperator(users, identitySources(values.usuario));
    const service = await openService(config, users, { sync: false });
    if (subcommand === 'listar') {
      const listed = await service.listUsers(operator);
      console.table(
        listed.map(({ user, name, role, projects, expires, active, service: isService }) => ({
          user,
          name,
          role,
          tipo: isService ? 'servicio' : 'persona',
          projects: projects.join(','),
          expires: expires.slice(0, 10),
          active,
        })),
      );
      return 0;
    }
    if (!argument) throw new Error('Indique el usuario');
    if (subcommand === 'renovar') {
      const { token } = await service.renewToken(operator, argument, Number(values.dias ?? 180));
      console.log(`Token nuevo de ${argument} (se muestra UNA sola vez; el anterior ya no funciona):\n\n${token}\n`);
      return 0;
    }
    if (subcommand === 'contrasena') {
      const { contrasena } = await service.setTemporaryPassword(operator, argument, 'cli');
      console.log(
        `Contraseña temporal de ${argument} (se muestra UNA sola vez; la cambia al entrar al panel, y sus sesiones abiertas se cerraron):\n\n${contrasena}\n`,
      );
      return 0;
    }
    if (subcommand === 'restablecer') {
      const withSecondFactor = values['con-2fa'] === true;
      const { enlace, vence } = await service.issueReset(operator, argument, { withSecondFactor });
      console.log(
        `Enlace para que ${argument} elija una contraseña nueva (se muestra UNA sola vez; sirve una vez, hasta ${vence}${
          withSecondFactor ? ', y también le quita el segundo factor' : ''
        }). Entréguelo por un canal privado, después de confirmar quién lo pide:\n\n${enlace}\n`,
      );
      return 0;
    }
    if (subcommand === 'desbloquear') {
      await service.unlockUser(operator, argument, 'cli');
      console.log(`Cuenta de ${argument} desbloqueada: puede volver a iniciar sesión`);
      return 0;
    }
    if (subcommand === 'quitar-2fa') {
      await service.removeSecondFactor(operator, argument, { address: 'cli' });
      console.log(`Se quitó el segundo factor de ${argument}; si su rol lo exige, configura uno nuevo al iniciar sesión`);
      return 0;
    }
    // What the person has in charge goes to --a, or to nobody with --sin-responsable (SC-2026-055).
    const to = values['sin-responsable'] ? null : values.a;
    const destinos = to === undefined ? undefined : { cambios: to, proyectos_y_modulos: to, asignaciones: to };
    await service.revokeUser(operator, argument, destinos);
    console.log(`Usuario ${argument} revocado; su ficha USR-${argument} queda archivada`);
    return 0;
  }

  if (command === 'clientes' && ['listar', 'registrar', 'quitar'].includes(subcommand ?? '')) {
    // Claude Code's OAuth clients (ADR-023): only with the accounts in the database and "publicUrl".
    const { service, operator } = await openAsOperator(config, values.usuario);
    if (subcommand === 'listar') {
      const listed = await service.listOAuthClients(operator);
      if (!listed.length) {
        console.log('No hay clientes registrados: Claude Code se registra solo la primera vez que un usuario se conecta');
        return 0;
      }
      console.table(
        listed.map((client) => ({
          client_id: client.client_id,
          nombre: client.nombre,
          origen: client.origen,
          registrado: client.registrado.slice(0, 16).replace('T', ' '),
          ultimo_uso: client.ultimo_uso?.slice(0, 16).replace('T', ' ') ?? '-',
        })),
      );
      return 0;
    }
    if (subcommand === 'registrar') {
      if (!values.nombre || !values.puerto) throw new Error('Uso: kb clientes registrar --nombre <nombre> --puerto <puerto de vuelta>');
      const client = await service.registerManualOAuthClient(operator, { name: values.nombre, port: Number(values.puerto) });
      console.log(
        `Cliente ${client.client_id} registrado (${client.nombre}; vuelve a ${client.vuelta}). En el equipo del usuario, en una terminal:

${client.comando}

y después, dentro de Claude Code: /mcp → kb → Authenticate`,
      );
      return 0;
    }
    if (!argument) throw new Error('Uso: kb clientes quitar <client_id>');
    await service.removeOAuthClient(operator, argument);
    console.log(`Cliente ${argument} quitado: sus tokens dejaron de funcionar y quien lo usaba tiene que volver a conectarse`);
    return 0;
  }

  if (command === 'reparar' && subcommand === 'identidad') {
    if (!values.de || !values.a) throw new Error('Uso: kb reparar identidad --de <nombre> --a <usuario>');
    const { service, operator } = await openAsOperator(config, values.usuario);
    const { ids, commit } = await service.repairIdentity(operator, values.de, values.a);
    console.log(
      `Lo firmado como USR-${values.de} queda a nombre de USR-${values.a} (commit ${commit.slice(0, 8)}). Entradas corregidas: ${ids.join(', ') || 'ninguna'}`,
    );
    return 0;
  }

  if (command === 'validar') {
    const { service, operator } = await openAsOperator(config, values.usuario);
    const report = await service.auditVault(operator);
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
    // Before opening the vault: a server that will not start must not commit pending edits either.
    const exposure = panelExposureIssue(config);
    if (exposure) throw new Error(exposure);
    // Started by its supervisor (SC-2026-023): the secrets come through the channel, only to this process's memory.
    const supervised = await connectSupervisor();
    const env = supervised ? { ...process.env, ...secretEnv(supervised.secrets) } : process.env;
    // A server started with its machine, or by a service manager, may come up before the network to the
    // accounts database: it waits for it a while instead of ending at once.
    const users = await retryWhileUnavailable(() => openUsers(config, env));
    // What code this is, as its folder stands now: the panel and `kb version` say the same for as long as it runs.
    const code = await codeVersion();
    // The backup the server makes itself (SC-2026-025): its passphrase only in memory, from the supervisor or, started
    // by hand, from KB_RESPALDO_CLAVE; the environment with the password of the accounts' database, for their export.
    const backups = { passphrase: supervised ? supervised.secrets.respaldo : passphraseFromEnvironment(), env, codeDir: CODE_DIR };
    // The server's key, made now if this is its first start: the audit chain is signed with a key derived from it (SC-2026-032).
    await SecretBox.open(config.configDir);
    const service = await openService(config, users, { code, ...(supervised ? { supervisor: supervised.link } : {}), backups });
    await service.noteStart();
    console.error(
      code.problema === undefined
        ? `[kb] código: kb-mcp ${code.kb_mcp}, commit ${code.commit?.slice(0, 8)} (${code.rama ? `rama ${code.rama}` : 'sin rama'}) en ${code.carpeta}`
        : `[kb] código: kb-mcp ${code.kb_mcp} en ${code.carpeta}, sin commit que mostrar (${code.problema})`,
    );
    if (code.sin_confirmar) {
      console.error(`[kb] AVISO: la carpeta del código tiene ${code.sin_confirmar} archivo(s) sin confirmar: lo que corre no es exactamente ese commit`);
    }
    await service.discardUnfinishedGraphUploads();
    const running = await startServer(service, users, config, {
      // The first failure and then one in ten: the scheduler already backs off, and the console must stay readable.
      onSyncError: (error, failures) => {
        if (failures === 1 || failures % 10 === 0) console.error(`[kb] sincronización manual (fallo ${failures}):`, error);
      },
    });
    const everywhere = ['0.0.0.0', '::'].includes(config.host) ? ` (todas las interfaces; nombres aceptados: ${config.allowedHosts.join(', ')})` : '';
    console.error(`[kb] MCP escuchando en ${running.mcpUrl}${everywhere}`);
    console.error(`[kb] Grafos de código (MCP kb-grafos) en ${running.graphsUrl}`);
    if (!config.tls && !['127.0.0.1', 'localhost', '::1'].includes(config.host)) {
      console.error('[kb] ADVERTENCIA: escuchando sin TLS fuera de localhost; use un proxy HTTPS o configure "tls".');
    }
    if (running.panelUrl) console.error(`[kb] Panel de administración en ${running.panelUrl}`);
    if (panelOnNetwork(config.admin)) {
      // On the network (SC-2026-017): from where it opens, and who cannot open it from their machine yet.
      console.error(`[kb] El panel responde a las redes ${(config.admin.allowedNetworks ?? LOOPBACK_NETWORKS).join(', ')} ("admin.allowedNetworks")`);
      const gaps = secondFactorWarning(await service.secondFactorGaps());
      if (gaps) console.error(`[kb] AVISO: ${gaps}`);
    }
    if (running.builder) {
      const { estado, pid, mensaje, espejos } = running.builder;
      console.error(
        estado === 'encendido'
          ? `[kb] Constructor de grafos encendido (proceso ${pid}, espejos en ${espejos}); se detiene en Sistema → Grafos del panel`
          : `[kb] AVISO: el constructor de grafos no arrancó: ${mensaje ?? estado}`,
      );
    }
    if (service.oauthEnabled()) {
      console.error(`[kb] Claude Code entra con OAuth: claude mcp add --transport http kb ${service.oauthResource()}`);
      console.error(`[kb] y a los grafos: claude mcp add --transport http kb-grafos ${service.oauthResource(GRAPHS_MCP_PATH)}`);
    }
    const until = config.auth.personalTokensUntil;
    if (until) console.error(`[kb] Los tokens personales de las personas sirven hasta el ${until}; los de las cuentas de servicio siguen.`);
    const certificate = certificateWarning(readCertificate(config));
    if (certificate) console.error(`[kb] AVISO: ${certificate}`);
    console.error(
      supervised
        ? '[kb] Lo supervisa «kb supervisor»: se reinicia desde Sistema → Servidor del panel, y vuelve a arrancar solo si se cae.'
        : '[kb] Ctrl+C apaga el servidor en orden: termina la escritura en curso y cierra las conexiones.',
    );
    // The process ends with the first signal, or when its supervisor says so: the operation in flight finishes, then the listeners go.
    await new Promise<void>((resolve) => {
      let stopping = false;
      const stop = async (why: string) => {
        if (stopping) return;
        stopping = true;
        console.error(`[kb] apagando (${why})…`);
        await running.stop();
        console.error('[kb] apagado');
        supervised?.close();
        resolve();
      };
      onShutdownSignal((signal) => stop(signal), { exit: (code) => process.exit(code) });
      supervised?.onStop(() => {
        const deadline = setTimeout(() => process.exit(1), 15_000);
        deadline.unref();
        stop('lo pidió el supervisor').then(
          () => clearTimeout(deadline),
          () => process.exit(1),
        );
      });
      // Listening, with the builder started: the supervisor counts this configuration as one that starts.
      supervised?.ready();
    });
    return 0;
  }

  if (command === 'stdio') {
    if (!values.usuario) throw new Error('Indique --usuario');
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
    // A cut line is the trace of a write the server could not finish, not of a tampering: the chain goes on around it.
    const skipped = result.saltadas.length ? `; ${result.saltadas.length} línea(s) ilegible(s) en ${result.saltadas.join(', ')}` : '';
    // Since when the key rules and against how many anchors it was compared (SC-2026-032).
    const keyed = `${result.con_clave_desde ? `; con clave desde ${result.con_clave_desde}` : '; sin clave'}; ${result.anclas} ancla(s)`;
    console.log(
      result.ok
        ? `Cadena íntegra: ${result.records} registros${keyed}${skipped}`
        : `Cadena ROTA en ${result.brokenAt}: ${result.motivo ?? 'un registro alterado o borrado'}${keyed}${skipped}`,
    );
    return result.ok ? 0 : 1;
  }

  if (command === 'respaldo') {
    if (!subcommand) throw new Error('Uso: kb respaldo <carpeta> [--conservar <n>] [--fuentes <carpeta del código>]');
    const keep = values.conservar === undefined ? undefined : Number(values.conservar);
    const passphrase = passphraseFromEnvironment();
    // Always encrypted (SC-2026-025): without the passphrase nothing is written.
    if (passphrase === undefined) {
      console.error(`${NO_PASSPHRASE}. Defina la variable ${PASSPHRASE_VARIABLE} en esta ventana, sin mostrarla, y repita.`);
      return 2;
    }
    // Nor with a short one (SC-2026-040): the backups made with it still restore.
    if (shortPassphrase(passphrase)) {
      console.error(`${SHORT_PASSPHRASE}.`);
      return 2;
    }
    // The code this server runs travels with its vault, unless another folder (the one it is developed in) is named.
    const codeDir = values.fuentes ? path.resolve(values.fuentes) : CODE_DIR;
    const { folder, manifest, bytes, removed, foreign, unchecked } = await createBackup({ config, destination: subcommand, keep, passphrase, codeDir });
    if (manifest.pendientes_sin_confirmar) {
      console.error(`[kb] ${manifest.pendientes_sin_confirmar} archivo(s) editados a mano sin confirmar: el respaldo lleva solo lo confirmado`);
    }
    if (manifest.codigo?.sin_confirmar) {
      console.error(`[kb] AVISO: ${manifest.codigo.sin_confirmar} archivo(s) del código sin confirmar: el respaldo lleva solo sus commits`);
    }
    for (const skipped of manifest.auditoria.saltadas) console.error(`[kb] AVISO: auditoría ${skipped} es una línea cortada o ilegible`);
    for (const problem of manifest.problemas) console.error(`[kb] PROBLEMA: ${problem}`);
    if (removed.length) console.error(`[kb] respaldos anteriores eliminados: ${removed.join(', ')}`);
    for (const notice of [foreignNotice(foreign), uncheckedNotice(unchecked)]) if (notice) console.error(`[kb] AVISO: ${notice}`);
    const entries = Object.values(manifest.entradas).reduce((total, count) => total + count, 0);
    const size = `${(bytes / 1_048_576).toFixed(1).replace('.', ',')} MB`;
    const code = manifest.codigo ? `código ${manifest.codigo.commits} commits (${manifest.codigo.commit.slice(0, 8)})` : 'sin el código';
    console.log(
      `Respaldo en ${folder}: ${manifest.commits} commits (${manifest.commit.slice(0, 8)}), ${entries} entradas, auditoría ${manifest.auditoria.registros} registros (cabeza ${manifest.auditoria.cabeza.slice(0, 8)}), ${code}, ${size}${manifest.cifrado ? ', cifrado' : ''}`,
    );
    // Kept apart from the backups, it tells a good descifrar.mjs from one replaced in their folder (SC-2026-040).
    console.log(`Huella de ${DECRYPTOR_FILE} (sha256): ${await decryptorSha256()}`);
    return 0;
  }

  console.error(HELP);
  return 2;
}

main()
  .then(async (code) => {
    // A negative code is a server that keeps running (stdio): its connection to the database stays open.
    if (code >= 0) {
      process.exitCode = code;
      await closeStores();
    }
  })
  .catch(async (error: unknown) => {
    if (error instanceof KbError) console.error(describeError(error));
    else console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
    await closeStores();
  });
