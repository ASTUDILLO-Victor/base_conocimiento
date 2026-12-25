// @ts-check

/**
 * The rules of projects and modules, checked in the panel before sending them, and the bodies the API
 * takes. They repeat the server's (`PROJECT_CODE`, `MODULE_CODE` and `slugify` in src/knowledge/ids.ts,
 * the schema in policy/frontmatter.schema.json, `projectBody` and `moduleBody` in
 * src/http/admin/schemas.ts): the server has the last word.
 *
 * @typedef {{
 *   codigo: string, nombre: string, descripcion: string, slug: string, tecnologias: string, repositorios: string, rama_principal: string, familia: string,
 *   responsable: string, area: string, criticidad: string, etapa: string, en_uso_desde: string,
 * }} ProjectValues
 * @typedef {Partial<Record<keyof ProjectValues, string>>} ProjectErrors
 * @typedef {{
 *   codigo: string, nombre: string, descripcion: string, slug?: string, tecnologias: string[], repositorios: string[], rama_principal?: string, familia?: string,
 *   responsable?: string, area?: string, criticidad?: string, etapa?: string, en_uso_desde?: string,
 * }} NewProjectBody
 * @typedef {{ codigo: string, titulo: string, descripcion: string, repositorio: string, rama_principal: string }} ModuleValues
 * @typedef {Partial<Record<keyof ModuleValues, string>>} ModuleErrors
 * @typedef {{ codigo: string, titulo: string, descripcion?: string, repositorio?: string, rama_principal?: string }} NewModuleBody
 */

/** A project's code; only these go into an address of the API. */
export const PROJECT_CODE = /^[A-Z0-9]{2,8}$/;
export const MODULE_CODE = /^[A-Z0-9]{2,8}$/;
/** A folder name of the vault: what `slugify` produces. */
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const FAMILY = /^[a-z0-9-]+$/;
/** A branch name as the schema takes it (`$defs.rama`): without spaces, up to 120 characters. */
const BRANCH = /^\S{1,120}$/;
const BRANCH_PROBLEM = 'La rama se escribe sin espacios, como master o development.';
const MAX_DESCRIPTION = 2000;
/** The IDX note's title is «Índice <name>», and a title has up to 120 characters (MAX_PROJECT_NAME in src/service/projects.ts). */
export const MAX_PROJECT_NAME = 113;
/** The repository addresses a new project takes (MAX_REPOSITORIES in src/service/projects.ts). */
export const MAX_REPOSITORIES = 30;
/** What a section takes when `/config` has not answered yet: `limits.maxBodyBytes` by default. */
const DEFAULT_MAX_BODY_BYTES = 200 * 1024;

/** The lines of a list, without blanks. @param {string} text */
function lines(text) {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
}

/**
 * The folder a project's name gives, as the server derives it when no slug is given.
 * @param {string} text
 */
export function slugify(text) {
  const slug = text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return slug.slice(0, 50).replace(/-+$/g, '') || 'sin-titulo';
}

/** @returns {ProjectValues} */
export function projectValues() {
  return {
    codigo: '',
    nombre: '',
    descripcion: '',
    slug: '',
    tecnologias: '',
    repositorios: '',
    rama_principal: '',
    familia: '',
    // Who answers for it (SC-2026-049).
    responsable: '',
    area: '',
    criticidad: '',
    etapa: 'activo',
    en_uso_desde: '',
  };
}

/**
 * What is wrong in the form of a new project, by field.
 * @param {ProjectValues} values
 * @returns {ProjectErrors}
 */
export function validateProject(values) {
  /** @type {ProjectErrors} */
  const errors = {};
  if (!PROJECT_CODE.test(values.codigo.trim().toUpperCase())) errors.codigo = 'Use de 2 a 8 letras sin tilde o números, como ERP.';
  const name = values.nombre.trim();
  if (name.length < 3 || name.length > MAX_PROJECT_NAME) errors.nombre = `Escriba entre 3 y ${MAX_PROJECT_NAME} caracteres.`;
  const description = values.descripcion.trim();
  if (description.length < 10 || description.length > MAX_DESCRIPTION) errors.descripcion = `Escriba entre 10 y ${MAX_DESCRIPTION} caracteres.`;
  const slug = values.slug.trim();
  if (slug && (!SLUG.test(slug) || slug.length > 60)) errors.slug = 'Use minúsculas sin tilde, números y guiones, hasta 60 caracteres.';
  const family = values.familia.trim();
  if (family && (!FAMILY.test(family) || family.length > 60)) errors.familia = 'Use minúsculas sin tilde, números y guiones, hasta 60 caracteres.';
  const technologies = lines(values.tecnologias);
  if (technologies.length > 30 || technologies.some((item) => item.length > 60)) errors.tecnologias = 'Hasta 30, una por línea, de hasta 60 caracteres.';
  const repositories = lines(values.repositorios);
  if (repositories.length > MAX_REPOSITORIES || repositories.some((item) => item.length > 300 || /\s/.test(item))) {
    errors.repositorios = `Hasta ${MAX_REPOSITORIES} direcciones, una por línea y sin espacios.`;
  }
  const branch = values.rama_principal.trim();
  if (branch && !BRANCH.test(branch)) errors.rama_principal = BRANCH_PROBLEM;
  return errors;
}

/** The body of `POST /projects`. @param {ProjectValues} values @returns {NewProjectBody} */
export function toNewProject(values) {
  const slug = values.slug.trim();
  const family = values.familia.trim();
  const branch = values.rama_principal.trim();
  return {
    codigo: values.codigo.trim().toUpperCase(),
    nombre: values.nombre.trim(),
    descripcion: values.descripcion.trim(),
    ...(slug ? { slug } : {}),
    tecnologias: lines(values.tecnologias),
    repositorios: lines(values.repositorios),
    ...(branch ? { rama_principal: branch } : {}),
    ...(family ? { familia: family } : {}),
    // Who answers for it (SC-2026-049): only what was chosen; an active project is the one by default.
    ...Object.fromEntries(
      /** @type {const} */ (['responsable', 'area', 'criticidad', 'etapa', 'en_uso_desde']).flatMap((field) =>
        values[field] && !(field === 'etapa' && values[field] === 'activo') ? [[field, values[field]]] : [],
      ),
    ),
  };
}

/** @returns {ModuleValues} */
export function moduleValues() {
  return { codigo: '', titulo: '', descripcion: '', repositorio: '', rama_principal: '' };
}

/**
 * What is wrong in the form of a new module, by field. The description is a section: the server counts it
 * in bytes, up to `maxBodyBytes`. The repository, if one is chosen, is one of the project's.
 * @param {ModuleValues} values
 * @param {number} [maxBodyBytes]
 * @param {string[]} [repositories] The project's.
 * @returns {ModuleErrors}
 */
export function validateModule(values, maxBodyBytes = DEFAULT_MAX_BODY_BYTES, repositories = []) {
  /** @type {ModuleErrors} */
  const errors = {};
  if (!MODULE_CODE.test(values.codigo.trim().toUpperCase())) errors.codigo = 'Use de 2 a 8 letras sin tilde o números, como CXC.';
  const title = values.titulo.trim();
  if (title.length < 3 || title.length > 120) errors.titulo = 'Escriba entre 3 y 120 caracteres.';
  if (new TextEncoder().encode(values.descripcion.trim()).length > maxBodyBytes) {
    errors.descripcion = `La descripción supera los ${Math.floor(maxBodyBytes / 1024)} KB que admite una sección: acórtela.`;
  }
  if (values.repositorio && !repositories.includes(values.repositorio)) errors.repositorio = 'Elija uno de los repositorios del proyecto.';
  const branch = values.rama_principal.trim();
  if (branch && !BRANCH.test(branch)) errors.rama_principal = BRANCH_PROBLEM;
  return errors;
}

/** The body of `POST /projects/:codigo/modules`. @param {ModuleValues} values @returns {NewModuleBody} */
export function toNewModule(values) {
  const description = values.descripcion.trim();
  const branch = values.rama_principal.trim();
  return {
    codigo: values.codigo.trim().toUpperCase(),
    titulo: values.titulo.trim(),
    ...(description ? { descripcion: description } : {}),
    ...(values.repositorio ? { repositorio: values.repositorio } : {}),
    ...(branch ? { rama_principal: branch } : {}),
  };
}

/**
 * @typedef {import('./types.js').ProjectSummary} ProjectSummary
 * @typedef {'todos' | 'pendientes' | 'al-dia'} ProjectTab
 * @typedef {{ proyectos: number, modulos: number, documentos: number, pendientes: number }} ProjectTotals
 */

/** The tabs of the list of projects: all of them, those with entries to verify and those up to date. */
export const PROJECT_TABS = /** @type {const} */ ([
  { key: 'todos', label: 'Todos' },
  { key: 'pendientes', label: 'Con pendientes' },
  { key: 'al-dia', label: 'Al día' },
]);

/** How many of its entries wait for a reviewer. @param {ProjectSummary} project */
export function pendingOf(project) {
  return project.pendientes_de_verificacion ?? 0;
}

/**
 * The figures of the projects together: how many there are and what they hold.
 * @param {ProjectSummary[]} projects
 * @returns {ProjectTotals}
 */
export function projectTotals(projects) {
  return {
    proyectos: projects.length,
    modulos: projects.reduce((sum, project) => sum + (project.modulos ?? 0), 0),
    documentos: projects.reduce((sum, project) => sum + (project.documentos ?? 0), 0),
    pendientes: projects.reduce((sum, project) => sum + pendingOf(project), 0),
  };
}

/** Whether a project belongs in a tab. @param {ProjectSummary} project @param {ProjectTab} tab */
function inTab(project, tab) {
  if (tab === 'pendientes') return pendingOf(project) > 0;
  if (tab === 'al-dia') return pendingOf(project) === 0;
  return true;
}

/** The tabs with how many projects each one holds, whatever the filter. @param {ProjectSummary[]} projects */
export function projectTabs(projects) {
  return PROJECT_TABS.map((tab) => ({ ...tab, count: projects.filter((project) => inTab(project, tab.key)).length }));
}

/**
 * A repository by its path, without the server or `.git`: `https://gitlab.test/erp/muranov2_erp.git` is
 * `erp/muranov2_erp`, and so is `git@gitlab.test:erp/muranov2_erp.git`.
 * @param {string} address
 */
export function repositoryLabel(address) {
  const path = address
    .replace(/^[a-z][a-z0-9+.-]*:\/\/[^/]+\//i, '')
    .replace(/^[^@/\s]+@[^:/\s]+:/, '')
    .replace(/\.git$/i, '')
    .replace(/\/+$/, '');
  return path || address;
}

/** The families the projects declare, once each and in order: what the entries can be filtered by. @param {ProjectSummary[]} projects */
export function projectFamilies(projects) {
  return [...new Set(projects.flatMap((project) => (project.familia ? [project.familia] : [])))].sort();
}

/** What goes under a project's name in the list: its code and its first repository. @param {ProjectSummary} project */
export function projectLine(project) {
  const [first, ...others] = project.repositorios ?? [];
  if (!first) return project.codigo;
  return `${project.codigo} · ${repositoryLabel(first)}${others.length ? ` y ${others.length} más` : ''}`;
}

/** A text to compare without case or accents: «facturacion» finds «Facturación». @param {string} text */
function comparable(text) {
  return text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();
}

/**
 * The projects of a tab, of the family, the area and the criticality chosen (any when none is), whose name, code or
 * family holds the text of the filter. The area and the criticality are SC-2026-049's.
 * @param {ProjectSummary[]} projects
 * @param {{ tab: ProjectTab, text: string, familia?: string, area?: string, criticidad?: string }} filter
 */
export function filterProjects(projects, { tab, text, familia = '', area = '', criticidad = '' }) {
  const wanted = comparable(text.trim());
  return projects.filter(
    (project) =>
      inTab(project, tab) &&
      (!familia || project.familia === familia) &&
      (!area || project.area === area) &&
      (!criticidad || project.criticidad === criticidad) &&
      (!wanted || comparable(`${project.titulo} ${project.codigo} ${project.familia ?? ''}`).includes(wanted)),
  );
}
