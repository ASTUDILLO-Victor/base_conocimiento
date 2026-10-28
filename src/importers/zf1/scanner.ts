/**
 * Reads the structure of a Zend Framework 1 application with modules (`application/modules/<module>/
 * {controllers,forms,models,views}`) and the conventions of Murano V2: business objects (`models/bo`)
 * that call SOAP services through `$_WSDL_URI`, option keys under `ws_negocio.opcion.*` and company
 * parameters read with `SegEmpresaParametroBO->obtenerPorId('', '<parametro>')`.
 *
 * It only extracts facts that can be checked in the code; it never infers behaviour.
 */

export interface SourceSnapshot {
  /** Every tracked file of the commit, repository-relative with forward slashes. */
  paths: string[];
  read(paths: string[]): Promise<Map<string, string>>;
}

export interface BusinessObjectUse {
  path: string;
  className: string;
  module: string;
  /** SOAP service from `$_WSDL_URI`, without `?wsdl`. */
  service?: string;
  /** Methods of the business object that the controller calls. */
  methods: string[];
  /** `ws_negocio.opcion.<modulo>.<clave>` keys the business object reads. */
  optionKeys: string[];
}

export interface ControllerInfo {
  module: string;
  /** Controller name without the `Controller` suffix, e.g. `AfiDepreciacion`. */
  name: string;
  path: string;
  className: string;
  /** URL segment the application uses, e.g. `afidepreciacion` (see `routeCandidates`). */
  route: string;
  description?: string;
  subpackage?: string;
  actions: string[];
  forms: string[];
  models: string[];
  businessObjects: BusinessObjectUse[];
  views: string[];
  companyParameters: string[];
  /** Other module folders this controller loads classes from. */
  otherModules: string[];
}

export interface ExcludedFile {
  path: string;
  reason: string;
}

export interface ModuleInfo {
  folder: string;
  path: string;
  controllers: ControllerInfo[];
  excludedControllers: ExcludedFile[];
  /** Exclusion proposed for the whole folder (dated copy, no controllers…); the module table decides. */
  suggestedExclusion?: string;
}

export interface CodeCatalog {
  modulesRoot: string;
  modules: ModuleInfo[];
}

const CONTROLLER_PATH = /^(.*\/application\/modules|application\/modules)\/([^/]+)\/controllers\/([^/]+)$/;
const CONTROLLER_FILE = /^([A-Za-z][A-Za-z0-9]*)Controller\.php$/;
const DATED_FOLDER = /^(.+?)[_-](\d{4}-\d{2}-\d{2}|\d{8})$/;
const COPY_WORDS = new Set(['copia', 'copy', 'old', 'bak', 'backup', 'respaldo', 'temp', 'tmp']);
// A declaration starts its line; the word "class" also shows up in comments before it.
const CLASS_DECLARATION = /^[ \t]*(?:abstract[ \t]+|final[ \t]+)?class[ \t]+(\w+)/m;
const DOCBLOCK = /\/\*\*([\s\S]*?)\*\//g;
const ACTION = /public\s+function\s+(\w+)Action\s*\(/g;
const REQUIRE = /\b(?:require|include)(?:_once)?\s*\(?\s*['"]([^'"]+\.php)['"]/g;
const COMPANY_PARAMETER = /obtenerPorId\(\s*(?:''|"")\s*,\s*['"]([A-Za-z0-9_]+)['"]/g;
const INSTANCE = /(\$this->\w+|\$\w+)\s*=\s*new\s+(\w+)\s*\(/g;
const MEMBER_CALL = /(\$this->\w+|\$\w+)\s*->\s*(\w+)\s*\(/g;
const STATIC_CALL = /\b([A-Za-z_]\w*)::(\w+)\s*\(/g;
const FUNCTION = /function\s+(\w+)\s*\(/g;
const WSDL = /\$_WSDL_URI\s*=\s*["']([^"'?]+)/;
const OPTION_KEY = /ws_negocio\s*->\s*opcion\s*->\s*(\w+)\s*->\s*(\w+)/g;

/** Splits `AfiAnulacionDepreciacion` into `['Afi', 'Anulacion', 'Depreciacion']`. */
export function camelWords(name: string): string[] {
  return name.match(/[A-Z]+(?![a-z])|[A-Z]?[a-z]+|\d+/g) ?? [name];
}

/**
 * URL segments Zend accepts for a controller: `afidepreciacion` and `afi-depreciacion`. The one the
 * application uses is the one its view scripts live under; Murano uses the first.
 */
export function routeCandidates(name: string): [string, string] {
  return [name.toLowerCase(), name.replace(/(?<=[a-z0-9])([A-Z])/g, '-$1').toLowerCase()];
}

function unique(values: Iterable<string>): string[] {
  return [...new Set(values)];
}

function matchesOf(pattern: RegExp, text: string, group = 1): string[] {
  return unique([...text.matchAll(pattern)].map((match) => match[group]!));
}

function controllerExclusion(fileName: string): string | undefined {
  const match = CONTROLLER_FILE.exec(fileName);
  if (!match) return 'nombre de archivo que Zend no enruta';
  const words = camelWords(match[1]!);
  if (words.some((word) => /^\d{6,8}$/.test(word))) return 'copia fechada';
  if (words.some((word) => COPY_WORDS.has(word.toLowerCase()))) return 'copia o archivo temporal';
  return undefined;
}

/** Docblock right before the class declaration: description lines and `@subpackage`. */
function classDocblock(source: string): { description?: string; subpackage?: string } {
  const classAt = source.search(CLASS_DECLARATION);
  if (classAt < 0) return {};
  const blocks = [...source.slice(0, classAt).matchAll(DOCBLOCK)];
  const block = blocks.at(-1)?.[1];
  if (!block) return {};
  const lines = block.split('\n').map((line) => line.replace(/^\s*\*?\s?/, '').trim());
  const description = lines
    .filter((line) => line && !line.startsWith('@'))
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();
  const subpackage = /@subpackage\s+(.+)/.exec(block)?.[1]?.trim();
  return {
    ...(description ? { description: description.length > 600 ? `${description.slice(0, 597)}...` : description } : {}),
    ...(subpackage ? { subpackage } : {}),
  };
}

/**
 * Methods called on each class, following `$x = new Clase()` / `$this->_x = new Clase()` and then
 * `$x->metodo()`, plus static calls. Keys are lowercase: PHP class and method names ignore case.
 */
function callsByClass(source: string): Map<string, Set<string>> {
  const add = (map: Map<string, Set<string>>, key: string, value: string) => map.set(key, (map.get(key) ?? new Set()).add(value));
  const classesOf = new Map<string, Set<string>>();
  for (const [, variable, cls] of source.matchAll(INSTANCE)) add(classesOf, variable!, cls!.toLowerCase());
  const calls = new Map<string, Set<string>>();
  for (const [, variable, method] of source.matchAll(MEMBER_CALL)) {
    for (const cls of classesOf.get(variable!) ?? []) add(calls, cls, method!.toLowerCase());
  }
  for (const [, cls, method] of source.matchAll(STATIC_CALL)) add(calls, cls!.toLowerCase(), method!.toLowerCase());
  return calls;
}

/** Source of each method, from its `function` keyword to the next one; the class header goes under ''. */
function methodSources(source: string): Map<string, string> {
  const declarations = [...source.matchAll(FUNCTION)];
  const methods = new Map<string, string>([['', source.slice(0, declarations[0]?.index ?? source.length)]]);
  declarations.forEach((declaration, index) => {
    const end = declarations[index + 1]?.index ?? source.length;
    methods.set(declaration[1]!, source.slice(declaration.index, end));
  });
  return methods;
}

function businessObjectUse(path: string, module: string, source: string, controllerCalls: Map<string, Set<string>>): BusinessObjectUse {
  const className = path.split('/').pop()!.replace(/\.php$/, '');
  const methods = methodSources(source);
  const onThisClass = controllerCalls.get(className.toLowerCase()) ?? new Set<string>();
  const called = [...methods.keys()].filter((method) => method && onThisClass.has(method.toLowerCase()) && !method.startsWith('__'));
  // Option keys count only where the controller's calls reach: the methods it calls, the constructor and the class header.
  const reached = ['', '__construct', className, ...called].map((method) => methods.get(method) ?? '').join('\n');
  const service = WSDL.exec(source)?.[1]?.trim();
  return {
    path,
    className,
    module,
    ...(service ? { service } : {}),
    methods: called.sort(),
    optionKeys: unique([...reached.matchAll(OPTION_KEY)].map((match) => `ws_negocio.opcion.${match[1]}.${match[2]}`)).sort(),
  };
}

/** Folder that holds the modules; a repository with several Zend applications needs `wanted`. */
export function findModulesRoot(paths: string[], wanted?: string): string {
  const roots = new Set<string>();
  for (const file of paths) {
    const match = CONTROLLER_PATH.exec(file);
    if (match) roots.add(match[1]!);
  }
  if (roots.size === 0) throw new Error('El repositorio no tiene la estructura application/modules/<modulo>/controllers de Zend Framework 1');
  const found = [...roots].sort();
  if (wanted !== undefined) {
    const normalized = wanted.replace(/\\/g, '/').replace(/^\/+|\/+$/g, '');
    if (!roots.has(normalized)) throw new Error(`La carpeta de módulos ${normalized} no existe; hay: ${found.join(', ')}`);
    return normalized;
  }
  if (roots.size > 1) throw new Error(`Hay más de una carpeta de módulos (${found.join(', ')}): indicar cuál con --raiz`);
  return found[0]!;
}

export async function scanZf1(snapshot: SourceSnapshot, wantedRoot?: string): Promise<CodeCatalog> {
  const modulesRoot = findModulesRoot(snapshot.paths, wantedRoot);
  const tracked = new Set(snapshot.paths);
  const byModule = new Map<string, string[]>();
  for (const file of snapshot.paths) {
    if (!file.startsWith(`${modulesRoot}/`)) continue;
    const [folder, ...rest] = file.slice(modulesRoot.length + 1).split('/');
    if (!folder || rest.length === 0) continue;
    byModule.set(folder, [...(byModule.get(folder) ?? []), file]);
  }

  const controllerFiles: string[] = [];
  const excluded = new Map<string, ExcludedFile[]>();
  for (const [folder, files] of byModule) {
    for (const file of files) {
      const match = CONTROLLER_PATH.exec(file);
      if (!match || match[2] !== folder || !file.endsWith('.php')) continue;
      const reason = controllerExclusion(match[3]!);
      if (reason) excluded.set(folder, [...(excluded.get(folder) ?? []), { path: file, reason }]);
      else controllerFiles.push(file);
    }
  }
  const controllerSources = await snapshot.read(controllerFiles);

  // Business objects are read once, whatever the number of controllers that load them.
  const resolveRequire = (required: string): string | undefined => {
    const normalized = required.replace(/\\/g, '/').replace(/^(\.\/)+/, '');
    const candidate = `${modulesRoot}/${normalized}`;
    return tracked.has(candidate) ? candidate : undefined;
  };
  const requiresOf = new Map<string, string[]>();
  for (const [file, source] of controllerSources) {
    requiresOf.set(file, unique(matchesOf(REQUIRE, source).map(resolveRequire).filter((value): value is string => !!value)));
  }
  const boFiles = unique([...requiresOf.values()].flat().filter((file) => file.includes('/models/bo/')));
  const boSources = await snapshot.read(boFiles);

  const modules: ModuleInfo[] = [];
  for (const folder of [...byModule.keys()].sort()) {
    const modulePath = `${modulesRoot}/${folder}`;
    const controllers: ControllerInfo[] = [];
    for (const file of controllerFiles.filter((candidate) => candidate.startsWith(`${modulePath}/controllers/`)).sort()) {
      const source = controllerSources.get(file);
      if (source === undefined) continue;
      const className = CLASS_DECLARATION.exec(source)?.[1];
      if (!className || !className.endsWith('Controller')) {
        excluded.set(folder, [...(excluded.get(folder) ?? []), { path: file, reason: 'no declara una clase controlador' }]);
        continue;
      }
      const name = file.split('/').pop()!.replace(/Controller\.php$/, '');
      const moduleFiles = byModule.get(folder) ?? [];
      const candidates = routeCandidates(name);
      const route = candidates.find((candidate) => moduleFiles.some((other) => other.startsWith(`${modulePath}/views/scripts/${candidate}/`))) ?? candidates[0];
      const requires = requiresOf.get(file) ?? [];
      const moduleOf = (required: string) => required.slice(modulesRoot.length + 1).split('/')[0]!;
      const calls = callsByClass(source);
      const viewFolder = `${modulePath}/views/scripts/${route}/`;
      controllers.push({
        module: folder,
        name,
        path: file,
        className,
        route,
        ...classDocblock(source),
        actions: matchesOf(ACTION, source),
        forms: requires.filter((required) => moduleOf(required) === folder && required.includes('/forms/')),
        models: requires.filter((required) => moduleOf(required) === folder && required.includes('/models/') && !required.includes('/models/bo/')),
        businessObjects: requires
          .filter((required) => required.includes('/models/bo/') && boSources.has(required))
          .map((required) => businessObjectUse(required, moduleOf(required), boSources.get(required)!, calls)),
        views: moduleFiles.filter((candidate) => candidate.startsWith(viewFolder)).sort(),
        companyParameters: matchesOf(COMPANY_PARAMETER, source),
        otherModules: unique(requires.map(moduleOf).filter((other) => other !== folder)).sort(),
      });
    }
    const dated = DATED_FOLDER.exec(folder);
    const suggestedExclusion = dated
      ? `copia fechada del módulo ${dated[1]}`
      : folder === 'default'
        ? 'módulo por defecto de Zend Framework'
        : controllers.length === 0
          ? 'sin controladores'
          : undefined;
    modules.push({
      folder,
      path: modulePath,
      controllers,
      excludedControllers: (excluded.get(folder) ?? []).sort((a, b) => a.path.localeCompare(b.path)),
      ...(suggestedExclusion ? { suggestedExclusion } : {}),
    });
  }
  return { modulesRoot, modules };
}
