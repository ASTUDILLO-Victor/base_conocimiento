import { codeSlug, MODULE_CODE, slugify } from '../../knowledge/ids.ts';
import type { GeneratedDependency, GeneratedEntry } from '../../knowledge/generated.ts';
import type { ModuleTable } from './module-table.ts';
import { camelWords, type CodeCatalog, type ControllerInfo, type ModuleInfo } from './scanner.ts';

export interface BuildOptions {
  projectCode: string;
  repositoryName: string;
  commit: string;
  /** Module folders to generate; each must have a confirmed row in the table. */
  selected: string[];
}

export interface BuildResult {
  entries: GeneratedEntry[];
  problems: string[];
}

const fileName = (path: string) => path.split('/').pop()!;
const className = (path: string) => fileName(path).replace(/\.php$/, '');
const code = (value: string) => `\`${value}\``;
const codeList = (values: string[]) => values.map(code).join(', ');

function capitalize(word: string): string {
  return word.charAt(0).toUpperCase() + word.slice(1);
}

/** Controller words without the module prefix: `AfiAnulacionDepreciacion` → `Anulacion Depreciacion`. */
function optionWords(controller: ControllerInfo, moduleCode: string): string[] {
  const words = camelWords(controller.name);
  const [first, ...others] = words;
  const upper = first!.toUpperCase();
  let rest = words;
  if (upper === moduleCode) rest = others;
  else if (upper.startsWith(moduleCode) && first!.length > moduleCode.length) rest = [first!.slice(moduleCode.length), ...others];
  return rest.length ? rest : words;
}

function header(options: BuildOptions): string {
  return `> Sección generada desde ${code(`${options.repositoryName}@${options.commit.slice(0, 8)}`)} con ${code('kb importar codigo')}; se reemplaza en cada importación. El resto de la ficha es de las personas.`;
}

function optionReference(controller: ControllerInfo, options: BuildOptions): string {
  const lines = [
    header(options),
    '',
    `- **Controlador**: ${code(controller.className)} en ${code(controller.path)}`,
    `- **Ruta**: ${code(`/${controller.module}/${controller.route}/<accion>`)}`,
  ];
  if (controller.actions.length) lines.push(`- **Acciones**: ${codeList(controller.actions)}`);
  if (controller.forms.length) lines.push(`- **Formularios**: ${codeList(controller.forms.map(className))}`);
  if (controller.models.length) lines.push(`- **Modelos**: ${codeList(controller.models.map(className))}`);
  if (controller.views.length) {
    const folder = controller.views[0]!.slice(0, controller.views[0]!.lastIndexOf('/') + 1);
    lines.push(`- **Vistas** (en ${code(folder)}): ${codeList(controller.views.map(fileName))}`);
  }
  if (controller.businessObjects.length) {
    lines.push('- **Servicios SOAP** (objeto de negocio y métodos que llama el controlador):');
    for (const bo of controller.businessObjects) {
      const service = bo.service ? code(bo.service) : 'sin `$_WSDL_URI`';
      lines.push(`  - ${service} (${code(bo.className)})${bo.methods.length ? `: ${codeList(bo.methods)}` : ''}`);
    }
  }
  const optionKeys = [...new Set(controller.businessObjects.filter((bo) => bo.module === controller.module).flatMap((bo) => bo.optionKeys))];
  if (optionKeys.length) lines.push(`- **Claves de opción del backend**: ${codeList(optionKeys)}`);
  if (controller.companyParameters.length) lines.push(`- **Parámetros de empresa**: ${codeList(controller.companyParameters)}`);
  if (controller.otherModules.length) lines.push(`- **Usa clases de los módulos**: ${codeList(controller.otherModules)}`);
  return lines.join('\n');
}

function moduleReference(module: ModuleInfo, generated: number, options: BuildOptions): string {
  const lines = [header(options), '', `- **Carpeta**: ${code(module.path)}`, `- **Opciones generadas**: ${generated} (una por controlador)`];
  if (module.excludedControllers.length) {
    lines.push('- **Controladores excluidos**:');
    for (const excluded of module.excludedControllers) lines.push(`  - ${code(fileName(excluded.path))}: ${excluded.reason}`);
  }
  const services = [
    ...new Set(module.controllers.flatMap((controller) => controller.businessObjects.filter((bo) => bo.module === module.folder && bo.service).map((bo) => bo.service!))),
  ].sort();
  if (services.length) lines.push(`- **Servicios SOAP del módulo** (${services.length}): ${codeList(services)}`);
  return lines.join('\n');
}

export function buildEntries(catalog: CodeCatalog, table: ModuleTable, options: BuildOptions): BuildResult {
  const problems: string[] = [];
  const entries: GeneratedEntry[] = [];
  const source = (path: string) => `repo:${options.repositoryName}@${options.commit}:${path}`;
  const moduleIdOf = (folder: string): string | undefined => {
    const row = table.modulos[folder];
    return row && !row.revisar && MODULE_CODE.test(row.codigo) ? `MOD-${options.projectCode}-${row.codigo}` : undefined;
  };

  for (const folder of options.selected) {
    const module = catalog.modules.find((candidate) => candidate.folder === folder);
    const row = table.modulos[folder];
    const moduleId = moduleIdOf(folder);
    if (!module || !row || !moduleId) {
      problems.push(`${folder}: sin fila confirmada en la tabla de módulos`);
      continue;
    }
    const excludedByTable = new Set(Object.keys(table.excluir_controladores));
    const controllers = module.controllers.filter((controller) => !excludedByTable.has(controller.path));
    const moduleInfo: ModuleInfo = {
      ...module,
      excludedControllers: [
        ...module.excludedControllers,
        ...module.controllers.filter((controller) => excludedByTable.has(controller.path)).map((controller) => ({ path: controller.path, reason: table.excluir_controladores[controller.path]! })),
      ],
    };

    entries.push({
      type: 'modulo',
      id: moduleId,
      title: row.titulo.trim(),
      aliases: [folder],
      moduleFolder: slugify(row.titulo),
      fields: { codigo_modulo: row.codigo, rutas_codigo: [module.path] },
      sources: [source(module.path)],
      initialSections: {},
      generatedSection: moduleReference(moduleInfo, controllers.length, options),
    });

    const seen = new Map<string, string>();
    for (const controller of controllers) {
      const words = optionWords(controller, row.codigo);
      const id = `OPC-${options.projectCode}-${row.codigo}-${codeSlug(words.join(' '))}`;
      if (seen.has(id)) {
        problems.push(`${controller.path}: genera el mismo ID que ${seen.get(id)} (${id})`);
        continue;
      }
      seen.set(id, controller.path);
      const sameModule = (path: string) => path.startsWith(`${module.path}/`);
      const viewFolder = `${module.path}/views/scripts/${controller.route}/`;
      const integrations = [...new Set(controller.businessObjects.filter((bo) => bo.service).map((bo) => `soap:${bo.service}`))].sort();
      const dependencies: GeneratedDependency[] = controller.otherModules.map((other) => ({ id: moduleIdOf(other) ?? `modulo:${other}`, fallback: `modulo:${other}` }));
      entries.push({
        type: 'opcion',
        id,
        title: words.map(capitalize).join(' '),
        aliases: [`${controller.name}Controller`, controller.route],
        moduleId,
        fields: {
          artefactos: [
            controller.path,
            ...controller.forms,
            ...controller.models,
            ...controller.businessObjects.map((bo) => bo.path).filter(sameModule),
            ...(controller.views.length ? [viewFolder] : []),
          ],
          ...(integrations.length ? { integraciones: integrations } : {}),
        },
        ...(dependencies.length ? { dependencies } : {}),
        sources: [source(controller.path)],
        initialSections: controller.description ? { 'Descripción funcional': `Según el comentario del controlador: ${controller.description}` } : {},
        generatedSection: optionReference(controller, options),
      });
    }
  }
  return { entries, problems };
}
