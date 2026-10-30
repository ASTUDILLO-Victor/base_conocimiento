// @ts-check

/**
 * The rules of projects and modules, checked in the panel before sending them, and the bodies the API
 * takes. They repeat the server's (`PROJECT_CODE`, `MODULE_CODE` and `slugify` in src/knowledge/ids.ts,
 * the schema in policy/frontmatter.schema.json, `projectBody` and `moduleBody` in
 * src/http/admin/schemas.ts): the server has the last word.
 *
 * @typedef {{ codigo: string, nombre: string, descripcion: string, slug: string, tecnologias: string, repositorios: string, familia: string }} ProjectValues
 * @typedef {Partial<Record<keyof ProjectValues, string>>} ProjectErrors
 * @typedef {{ codigo: string, nombre: string, descripcion: string, slug?: string, tecnologias: string[], repositorios: string[], familia?: string }} NewProjectBody
 * @typedef {{ codigo: string, titulo: string, descripcion: string }} ModuleValues
 * @typedef {Partial<Record<keyof ModuleValues, string>>} ModuleErrors
 * @typedef {{ codigo: string, titulo: string, descripcion?: string }} NewModuleBody
 */

/** A project's code; only these go into an address of the API. */
export const PROJECT_CODE = /^[A-Z0-9]{2,8}$/;
export const MODULE_CODE = /^[A-Z0-9]{2,8}$/;
/** A folder name of the vault: what `slugify` produces. */
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const FAMILY = /^[a-z0-9-]+$/;
const MAX_DESCRIPTION = 2000;
/** The IDX note's title is «Índice <name>», and a title has up to 120 characters (MAX_PROJECT_NAME in src/service/projects.ts). */
export const MAX_PROJECT_NAME = 113;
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
  return { codigo: '', nombre: '', descripcion: '', slug: '', tecnologias: '', repositorios: '', familia: '' };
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
  if (repositories.length > 10 || repositories.some((item) => item.length > 300 || /\s/.test(item))) {
    errors.repositorios = 'Hasta 10 direcciones, una por línea y sin espacios.';
  }
  return errors;
}

/** The body of `POST /projects`. @param {ProjectValues} values @returns {NewProjectBody} */
export function toNewProject(values) {
  const slug = values.slug.trim();
  const family = values.familia.trim();
  return {
    codigo: values.codigo.trim().toUpperCase(),
    nombre: values.nombre.trim(),
    descripcion: values.descripcion.trim(),
    ...(slug ? { slug } : {}),
    tecnologias: lines(values.tecnologias),
    repositorios: lines(values.repositorios),
    ...(family ? { familia: family } : {}),
  };
}

/** @returns {ModuleValues} */
export function moduleValues() {
  return { codigo: '', titulo: '', descripcion: '' };
}

/**
 * What is wrong in the form of a new module, by field. The description is a section: the server counts it
 * in bytes, up to `maxBodyBytes`.
 * @param {ModuleValues} values
 * @param {number} [maxBodyBytes]
 * @returns {ModuleErrors}
 */
export function validateModule(values, maxBodyBytes = DEFAULT_MAX_BODY_BYTES) {
  /** @type {ModuleErrors} */
  const errors = {};
  if (!MODULE_CODE.test(values.codigo.trim().toUpperCase())) errors.codigo = 'Use de 2 a 8 letras sin tilde o números, como CXC.';
  const title = values.titulo.trim();
  if (title.length < 3 || title.length > 120) errors.titulo = 'Escriba entre 3 y 120 caracteres.';
  if (new TextEncoder().encode(values.descripcion.trim()).length > maxBodyBytes) {
    errors.descripcion = `La descripción supera los ${Math.floor(maxBodyBytes / 1024)} KB que admite una sección: acórtela.`;
  }
  return errors;
}

/** The body of `POST /projects/:codigo/modules`. @param {ModuleValues} values @returns {NewModuleBody} */
export function toNewModule(values) {
  const description = values.descripcion.trim();
  return { codigo: values.codigo.trim().toUpperCase(), titulo: values.titulo.trim(), ...(description ? { descripcion: description } : {}) };
}
