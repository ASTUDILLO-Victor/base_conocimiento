import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { after, before, test } from 'node:test';
import { promisify } from 'node:util';
import { GitSourceRepo } from '../src/importers/source-repo.ts';
import { importZf1Code } from '../src/importers/zf1/import-code.ts';
import { proposeTable, readTable, writeTable } from '../src/importers/zf1/module-table.ts';
import { camelWords, findModulesRoot, routeCandidates, scanZf1 } from '../src/importers/zf1/scanner.ts';
import { actor, ADMIN, createFixture, type Fixture } from './helpers.ts';

const run = promisify(execFile);
const ROOT = 'murano/application/modules';
const REMOTE = 'https://gitlab.viamatica.com/murano1/murano-v2/erp/muranov2_erp.git';

/** Minimal Zend Framework 1 tree with the Murano conventions the importer reads. */
const FILES: Record<string, string> = {
  [`${ROOT}/activosfijos/controllers/AfiDepreciacionController.php`]: `<?php
#2016-05-03 autor listadoAction 8063 comentario de cambio
/**
 * Permite la depreciación de los activos fijos de la empresa
 *
 * @author Alguien
 * @subpackage Activos Fijos
 */
require_once('activosfijos/models/bo/AfiDepreciacionBO.php');
require_once('activosfijos/forms/AfiDepreciacionListadoForm.php');
require_once ('seguridad/models/bo/SegEmpresaParametroBO.php');
require_once('activosfijos/models/NoVersionado.php');
// Esta class usa los objetos de negocio de abajo
class activosfijos_AfiDepreciacionController extends Zend_Controller_Action {
  public function listadoAction() {
    $parametros = new SegEmpresaParametroBO();
    $grupo = $parametros->obtenerPorId('', 'param_depreciacion_grupo');
  }
  public function gridAction() {
    $bo = new AfiDepreciacionBO();
    $sinRastrear->grabar(1);
    return $bo->jqGridListado(1, 2);
  }
}
`,
  [`${ROOT}/activosfijos/controllers/AfiMarcaController.php`]: `<?php
class activosfijos_AfiMarcaController extends Zend_Controller_Action {
  public function indexAction() {}
}
`,
  [`${ROOT}/activosfijos/controllers/AfiMarca20150101Controller.php`]: `<?php
class activosfijos_AfiMarca20150101Controller extends Zend_Controller_Action {}
`,
  [`${ROOT}/activosfijos/models/bo/AfiDepreciacionBO.php`]: `<?php
class AfiDepreciacionBO {
  private $_WSDL_URI="activosfijos/AfiDepreciacion?wsdl";
  public function jqGridListado($a, $b) {
    $opcion = (string)Zend_Registry::get("config")->ws_negocio->opcion->activosfijos->depreciacion_activo;
    $client = new Zend_Soap_Client('x');
    return $client->jqGridListado($a, $b);
  }
  public function grabar($datos) {
    $opcion = (string)Zend_Registry::get("config")->ws_negocio->opcion->activosfijos->dar_baja;
    return 1;
  }
}
`,
  [`${ROOT}/activosfijos/forms/AfiDepreciacionListadoForm.php`]: `<?php class AfiDepreciacionListadoForm {}\n`,
  [`${ROOT}/activosfijos/views/scripts/afidepreciacion/listado.phtml`]: `<div></div>\n`,
  [`${ROOT}/seguridad/controllers/SegUsuarioController.php`]: `<?php
/**
 * Usuarios del sistema
 * @subpackage Seguridad
 */
class seguridad_SegUsuarioController extends Zend_Controller_Action { public function indexAction() {} }
`,
  [`${ROOT}/seguridad/models/bo/SegEmpresaParametroBO.php`]: `<?php
class SegEmpresaParametroBO {
  private $_WSDL_URI="seguridad/SegEmpresaParametro?wsdl";
  public function obtenerPorId($empresa, $parametro) { return 1; }
}
`,
  [`${ROOT}/comercial_2023-11-20/controllers/ComClienteController.php`]: `<?php
class comercial_ComClienteController extends Zend_Controller_Action {}
`,
};

let fx: Fixture;
let codeRepo: string;
let tableFile: string;
let commit: string;

async function git(cwd: string, ...args: string[]): Promise<string> {
  return (await run('git', args, { cwd, windowsHide: true })).stdout.trim();
}

before(async () => {
  fx = await createFixture();
  codeRepo = path.join(fx.root, 'codigo');
  tableFile = path.join(fx.config.configDir, 'importar', 'ERP.modulos.json');
  for (const [file, content] of Object.entries(FILES)) {
    const target = path.join(codeRepo, ...file.split('/'));
    await mkdir(path.dirname(target), { recursive: true });
    // Legacy PHP files are Windows-1252, not UTF-8.
    await writeFile(target, Buffer.from(content, 'latin1'));
  }
  await git(codeRepo, 'init', '--initial-branch=main', '--quiet');
  await git(codeRepo, 'config', 'core.autocrlf', 'false');
  await git(codeRepo, 'remote', 'add', 'origin', REMOTE);
  await git(codeRepo, 'add', '--all');
  await git(codeRepo, '-c', 'user.name=dev', '-c', 'user.email=dev@test.local', 'commit', '--quiet', '-m', 'código inicial');
  commit = await git(codeRepo, 'rev-parse', 'HEAD');
});

after(async () => {
  await fx.cleanup();
});

function importer(options: { modules?: string[]; apply: boolean }) {
  return importZf1Code({ service: fx.service, actor: ADMIN, project: 'ERP', repoDir: codeRepo, tableFile, ...options });
}

test('las palabras y la ruta de un controlador siguen la convención de Zend', () => {
  assert.deepEqual(camelWords('AfiAnulacionDepreciacion'), ['Afi', 'Anulacion', 'Depreciacion']);
  assert.deepEqual(camelWords('SegArea20150715'), ['Seg', 'Area', '20150715']);
  assert.deepEqual(routeCandidates('AfiDepreciacion'), ['afidepreciacion', 'afi-depreciacion']);
});

test('con dos aplicaciones Zend en el repo hay que elegir la carpeta de módulos', () => {
  const paths = ['murano/application/modules/caja/controllers/CajCierreController.php', 'murano_ws/application/modules/caja/controllers/CajCierreController.php'];
  assert.throws(() => findModulesRoot(paths), /indicar cuál con --raiz/);
  assert.equal(findModulesRoot(paths, 'murano/application/modules/'), 'murano/application/modules');
  assert.throws(() => findModulesRoot(paths, 'otro/application/modules'), /no existe/);
});

test('el repositorio fuente se lee desde el commit y decodifica Windows-1252', async () => {
  const source = new GitSourceRepo(codeRepo);
  const file = `${ROOT}/activosfijos/controllers/AfiMarcaController.php`;
  await writeFile(path.join(codeRepo, ...file.split('/')), '<?php // cambio local sin commit\n');
  try {
    const read = await source.readFiles(commit, [file, `${ROOT}/activosfijos/controllers/AfiDepreciacionController.php`, 'no/existe.php']);
    assert.match(read.get(file)!, /class activosfijos_AfiMarcaController/);
    assert.match(read.get(`${ROOT}/activosfijos/controllers/AfiDepreciacionController.php`)!, /depreciación/);
    assert.equal(read.has('no/existe.php'), false);
    assert.deepEqual(await source.modifiedFiles(), [file]);
  } finally {
    await git(codeRepo, 'checkout', '--', file);
  }
});

test('el escáner extrae solo hechos verificables del código', async () => {
  const source = new GitSourceRepo(codeRepo);
  const catalog = await scanZf1({ paths: await source.listFiles(commit), read: (paths) => source.readFiles(commit, paths) });
  assert.equal(catalog.modulesRoot, ROOT);
  const fixedAssets = catalog.modules.find((module) => module.folder === 'activosfijos')!;
  assert.deepEqual(fixedAssets.controllers.map((controller) => controller.name), ['AfiDepreciacion', 'AfiMarca']);
  assert.deepEqual(fixedAssets.excludedControllers, [{ path: `${ROOT}/activosfijos/controllers/AfiMarca20150101Controller.php`, reason: 'copia fechada' }]);

  const depreciation = fixedAssets.controllers[0]!;
  assert.equal(depreciation.description, 'Permite la depreciación de los activos fijos de la empresa');
  assert.equal(depreciation.subpackage, 'Activos Fijos');
  assert.equal(depreciation.route, 'afidepreciacion', 'la ruta es la de la carpeta de vistas que existe');
  assert.deepEqual(depreciation.actions, ['listado', 'grid']);
  assert.deepEqual(depreciation.forms, [`${ROOT}/activosfijos/forms/AfiDepreciacionListadoForm.php`]);
  assert.deepEqual(depreciation.models, [], 'un require a un archivo no versionado se descarta');
  assert.deepEqual(depreciation.views, [`${ROOT}/activosfijos/views/scripts/afidepreciacion/listado.phtml`]);
  assert.deepEqual(depreciation.companyParameters, ['param_depreciacion_grupo']);
  assert.deepEqual(depreciation.otherModules, ['seguridad']);
  const [own, shared] = depreciation.businessObjects;
  assert.deepEqual(own, {
    path: `${ROOT}/activosfijos/models/bo/AfiDepreciacionBO.php`,
    className: 'AfiDepreciacionBO',
    module: 'activosfijos',
    service: 'activosfijos/AfiDepreciacion',
    methods: ['jqGridListado'],
    optionKeys: ['ws_negocio.opcion.activosfijos.depreciacion_activo'],
  });
  assert.deepEqual(shared?.methods, ['obtenerPorId']);

  const copy = catalog.modules.find((module) => module.folder === 'comercial_2023-11-20')!;
  assert.match(copy.suggestedExclusion ?? '', /copia fechada del módulo comercial/);

  const { table, added } = proposeTable(catalog, 'ERP');
  assert.deepEqual(table.modulos['activosfijos'], { codigo: 'AFI', titulo: 'Activos Fijos' });
  assert.deepEqual(table.modulos['seguridad'], { codigo: 'SEG', titulo: 'Seguridad' });
  assert.ok(table.excluir_modulos['comercial_2023-11-20']);
  assert.equal(added.length, 3);
});

test('la primera corrida crea la tabla y no aplica aunque se pida', async () => {
  const head = await fx.git.head();
  const result = await importer({ apply: true });
  assert.equal(result.tabla.creada, true);
  assert.deepEqual(result.bloqueos, ['la tabla de módulos se acaba de crear: hay que revisarla antes de aplicar']);
  assert.equal(result.plan.aplicado, false);
  assert.deepEqual(result.plan.creadas.sort(), ['MOD-ERP-AFI', 'MOD-ERP-SEG', 'OPC-ERP-AFI-DEPRECIACION', 'OPC-ERP-AFI-MARCA', 'OPC-ERP-SEG-USUARIO']);
  assert.equal(await fx.git.head(), head, 'una simulación no escribe en el vault');
  assert.ok(await readTable(tableFile));
});

test('aplicar un módulo crea sus fichas con procedencia y deja como texto los módulos aún no importados', async () => {
  const result = await importer({ modules: ['activosfijos'], apply: true });
  assert.deepEqual(result.bloqueos, []);
  assert.equal(result.plan.aplicado, true);
  assert.deepEqual(result.plan.creadas.sort(), ['MOD-ERP-AFI', 'OPC-ERP-AFI-DEPRECIACION', 'OPC-ERP-AFI-MARCA']);

  const option = await fx.service.get(ADMIN, { id: 'OPC-ERP-AFI-DEPRECIACION' });
  assert.equal(option.ruta, 'Proyectos/muranov2-erp/Modulos/activos-fijos/Opciones/OPC-ERP-AFI-DEPRECIACION.md');
  assert.equal(option.frontmatter['origen'], 'codigo');
  assert.equal(option.frontmatter['verificacion'], 'pendiente');
  assert.equal(option.frontmatter['modulo'], '[[MOD-ERP-AFI|Activos Fijos]]');
  assert.deepEqual(option.frontmatter['aliases'], ['Depreciacion', 'AfiDepreciacionController', 'afidepreciacion']);
  assert.deepEqual(option.frontmatter['dependencias'], ['modulo:seguridad']);
  assert.deepEqual(option.frontmatter['integraciones'], ['soap:activosfijos/AfiDepreciacion', 'soap:seguridad/SegEmpresaParametro']);
  assert.deepEqual(option.frontmatter['fuentes'], [`repo:muranov2_erp@${commit}:${ROOT}/activosfijos/controllers/AfiDepreciacionController.php`]);
  assert.match(String(option.body), /## Descripción funcional\n\nSegún el comentario del controlador: Permite la depreciación/);
  assert.match(String(option.body), /## Referencia de código\n\n> Sección generada/);
  assert.match(String(option.body), /`activosfijos\/AfiDepreciacion` \(`AfiDepreciacionBO`\): `jqGridListado`/);

  const module = await fx.service.get(ADMIN, { id: 'MOD-ERP-AFI' });
  assert.equal(module.frontmatter['codigo_modulo'], 'AFI');
  assert.match(String(module.body), /file\.inFolder\("Proyectos\/muranov2-erp\/Modulos\/activos-fijos\/Opciones"\)/);
  assert.match(String(module.body), /`AfiMarca20150101Controller\.php`: copia fechada/);

  const history = await fx.service.history(ADMIN, { id: 'OPC-ERP-AFI-DEPRECIACION', limit: 1 });
  assert.equal(history.commits[0]?.operation, 'importar-codigo');
  const audit = await fx.service.auditVault(ADMIN);
  assert.deepEqual(audit.enlaces_rotos, []);
  assert.deepEqual(audit.metadatos, []);
});

test('regenerar conserva lo que escriben las personas y no hace commits vacíos', async () => {
  const option = await fx.service.get(ADMIN, { id: 'OPC-ERP-AFI-DEPRECIACION' });
  await fx.service.update(actor('dev1', 'contribuidor'), {
    id: option.id,
    expected_version: option.version,
    operaciones: [{ op: 'replace_section', seccion: 'Reglas de negocio', contenido: 'Solo deprecia activos con fecha de compra anterior al corte.' }],
  });

  const full = await importer({ apply: true });
  assert.equal(full.plan.aplicado, true);
  assert.deepEqual(full.plan.creadas.sort(), ['MOD-ERP-SEG', 'OPC-ERP-SEG-USUARIO']);
  assert.deepEqual(full.plan.actualizadas, ['OPC-ERP-AFI-DEPRECIACION']);
  const updated = await fx.service.get(ADMIN, { id: 'OPC-ERP-AFI-DEPRECIACION' });
  assert.deepEqual(updated.frontmatter['dependencias'], ['[[MOD-ERP-SEG|Seguridad]]']);
  assert.match(String(updated.body), /Solo deprecia activos con fecha de compra anterior al corte\./);
  assert.equal(updated.frontmatter['creado_por'], '[[USR-admin]]');

  const head = await fx.git.head();
  const again = await importer({ apply: true });
  assert.equal(again.plan.aplicado, true);
  assert.equal(again.plan.commit, undefined);
  assert.equal(again.plan.sin_cambios.length, 5);
  assert.equal(await fx.git.head(), head);
});

test('no se aplica si cambia el código de un módulo ya importado ni si el repo no es del proyecto', async () => {
  const table = (await readTable(tableFile))!;
  table.modulos['activosfijos']!.codigo = 'ACT';
  await writeTable(tableFile, table);
  await assert.rejects(importer({ modules: ['activosfijos'], apply: true }), (error: { code?: string; details?: { problemas: Array<{ problemas: string[] }> } }) => {
    assert.equal(error.code, 'VALIDATION_FAILED');
    assert.match(JSON.stringify(error.details), /ya está documentada en MOD-ERP-AFI/);
    return true;
  });
  table.modulos['activosfijos']!.codigo = 'AFI';
  await writeTable(tableFile, table);

  await git(codeRepo, 'remote', 'set-url', 'origin', 'https://gitlab.viamatica.com/otro/repo.git');
  try {
    await assert.rejects(importer({ apply: false }), { code: 'INVALID_ARGUMENT' });
  } finally {
    await git(codeRepo, 'remote', 'set-url', 'origin', REMOTE);
  }
});
