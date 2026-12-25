import type { Actor } from '../access/roles.ts';
import { PROJECT_CODE, slugify } from '../knowledge/ids.ts';
import { serializeNote, type ParsedNote } from '../knowledge/note.ts';
import { buildBody } from '../knowledge/templates.ts';
import { type Entry, type Frontmatter, VERIFIABLE_TYPES } from '../knowledge/types.ts';
import { projectIndexBody } from '../knowledge/views.ts';
import { fileNameFor, folderFor, projectSlugOf } from '../knowledge/layout.ts';
import { checkArea, personLink } from './card-fields.ts';
import { assertValid, baseFrontmatter, projectOrThrow, requireRole, writeAndCommit, type ServiceContext } from './context.ts';
import { KbError } from './errors.ts';
import { assertRepositoriesFree, checkRepoUrl } from './repositories.ts';
import { byId, moduleSummary, paginate, repositoriesOf, summary } from './summaries.ts';
import { trackOperation } from './tracking.ts';

export interface ProjectInput {
  codigo: string;
  nombre: string;
  slug?: string;
  descripcion: string;
  tecnologias: string[];
  repositorios: string[];
  /** The branch the project integrates into (master, development…), where a resolved change's commits should end up. */
  rama_principal?: string;
  familia?: string;
  secciones?: Record<string, string>;
  /**
   * Who answers for it (SC-2026-049): the person responsible (a user, kept in `responsables`), the area that uses it
   * (one of the configuration's), its criticality, its stage (`estado_proyecto`, active by default) and since when it is
   * in use.
   */
  responsable?: string;
  area?: string;
  criticidad?: string;
  etapa?: string;
  en_uso_desde?: string;
}

/** A folder under `Proyectos/` as `slugify` writes it: it also goes into the filters of the Bases views. */
const PROJECT_FOLDER = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const INDEX_TITLE = 'Índice ';
/** The longest project name: the IDX note's title is «Índice <name>», and a title has up to 120 characters. */
export const MAX_PROJECT_NAME = 120 - INDEX_TITLE.length;
/** The most repository addresses a new project takes from the panel: a multi-repo project such as Murano V3 has a dozen. */
export const MAX_REPOSITORIES = 30;

/** A problem with one value of the request, named as the field the API takes (`details.problemas`). */
function fieldProblem(code: 'INVALID_ARGUMENT' | 'POSSIBLE_DUPLICATE', message: string, campo: string, mensaje: string): KbError {
  return new KbError(code, message, { problemas: [{ campo, mensaje }] });
}

/**
 * Registers a project: its PRY note and its IDX note with the Bases views, in one commit. Administrator
 * only. Its folder must be its own: two projects in one folder would mix their notes, views and history.
 */
export function createProject(ctx: ServiceContext, actor: Actor, input: ProjectInput) {
  return trackOperation(ctx, actor, 'crear_proyecto', 'write', async () => {
    requireRole(actor, 'admin');
    const code = input.codigo.toUpperCase();
    if (!PROJECT_CODE.test(code)) throw new KbError('INVALID_ARGUMENT', 'El código debe tener 2-8 letras mayúsculas o números');
    if (ctx.deps.index.projectEntry(code)) {
      throw fieldProblem('POSSIBLE_DUPLICATE', `El proyecto ${code} ya existe`, 'codigo', 'Ya hay un proyecto con ese código.');
    }
    if (input.nombre.trim().length > MAX_PROJECT_NAME) {
      const message = `El nombre tiene hasta ${MAX_PROJECT_NAME} caracteres: el índice del proyecto lo lleva en su título`;
      throw fieldProblem('INVALID_ARGUMENT', message, 'nombre', `Escriba hasta ${MAX_PROJECT_NAME} caracteres.`);
    }
    const slug = input.slug ?? slugify(input.nombre);
    if (!PROJECT_FOLDER.test(slug) || slug.length > 60) {
      const message = `La carpeta "${slug}" no es válida: use minúsculas, números y guiones`;
      throw fieldProblem('INVALID_ARGUMENT', message, 'slug', 'Use minúsculas sin tilde, números y guiones, hasta 60 caracteres.');
    }
    const projects = ctx.deps.index.list({ types: ['proyecto'] });
    const owner = projects.find((project) => projectSlugOf(project).toLowerCase() === slug);
    if (owner) {
      const message = `La carpeta Proyectos/${slug} ya es del proyecto ${owner.projectCode}`;
      throw fieldProblem('POSSIBLE_DUPLICATE', message, 'slug', `Esa carpeta ya es de ${owner.projectCode}: elija otra.`);
    }
    // The one form of a repository's address (SC-2026-015); a repository belongs to one project: by it an agent finds
    // its project, and its knowledge goes there (ADR-016).
    const repositorios = input.repositorios.map(checkRepoUrl);
    assertRepositoriesFree(ctx, actor, repositorios);
    const id = `PRY-${code}`;
    const frontmatter: Frontmatter = {
      ...baseFrontmatter(ctx, actor, 'proyecto', id, input.nombre, undefined, 'humano'),
      codigo: code,
      ...(input.familia ? { familia: input.familia } : {}),
      descripcion: input.descripcion,
      tecnologias: input.tecnologias,
      repositorios,
      ...(input.rama_principal ? { rama_principal: input.rama_principal } : {}),
      estado_proyecto: input.etapa || 'activo',
      responsables: input.responsable ? [personLink(ctx, input.responsable)] : [],
      // The schema of the vault checks the criticality and the date: a value outside its list is refused with the list.
      ...(input.area ? { area: checkArea(ctx, input.area) } : {}),
      ...(input.criticidad ? { criticidad: input.criticidad } : {}),
      ...(input.en_uso_desde ? { en_uso_desde: input.en_uso_desde } : {}),
    };
    const projectNote: ParsedNote = { frontmatter, body: buildBody('proyecto', input.nombre, input.secciones) };
    const projectPath = `${folderFor({ type: 'proyecto', projectSlug: slug })}/${fileNameFor('proyecto', id, input.nombre)}`;
    assertValid(ctx, projectPath, projectNote);
    const indexId = `IDX-${code}`;
    const indexNote: ParsedNote = {
      frontmatter: { ...baseFrontmatter(ctx, actor, 'indice', indexId, `${INDEX_TITLE}${input.nombre}`, code, 'humano') },
      body: projectIndexBody(input.nombre, slug),
    };
    const indexPath = `${folderFor({ type: 'indice', projectSlug: slug })}/${fileNameFor('indice', indexId, '')}`;
    assertValid(ctx, indexPath, indexNote);
    const files = [
      { path: projectPath, raw: serializeNote(projectNote.frontmatter, projectNote.body) },
      { path: indexPath, raw: serializeNote(indexNote.frontmatter, indexNote.body) },
    ];
    const commit = await ctx.mutex.run(() => writeAndCommit(ctx, actor, files, `kb(proyecto): ${id} ${input.nombre}`, 'crear-proyecto'));
    return { value: { id, ruta: projectPath, indice: indexPath, commit }, ids: [id, indexId], commit };
  });
}

/** The tabs of Proyectos: every project, those with entries to verify, and those up to date. */
export const PROJECT_TABS = ['todos', 'pendientes', 'al-dia'] as const;
export type ProjectTab = (typeof PROJECT_TABS)[number];

export interface ProjectQuery {
  /** Words of the code or the name, without regard to case or accents. */
  q?: string | undefined;
  tab?: ProjectTab | undefined;
  familia?: string | undefined;
  area?: string | undefined;
  criticidad?: string | undefined;
  limit: number;
  cursor?: string | undefined;
}

/** A text as it is compared: without accents nor case. */
function comparable(text: string): string {
  return text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();
}

/**
 * How much each project holds, in one pass over the vault (SC-2026-054): its modules, its documents and what of it waits
 * for a verdict. Asking the index three times per project would read the whole vault three times per project.
 */
function projectCounts(ctx: ServiceContext): Map<string, { modulos: number; documentos: number; pendientes: number }> {
  const counts = new Map<string, { modulos: number; documentos: number; pendientes: number }>();
  const { index } = ctx.deps;
  // What waits for a verdict, as `get_project` and the queue count it.
  const waiting = { types: [...VERIFIABLE_TYPES], verification: 'pendiente', activeOnly: true };
  for (const entry of index.all()) {
    const code = entry.projectCode;
    if (!code) continue;
    let count = counts.get(code);
    if (!count) {
      count = { modulos: 0, documentos: 0, pendientes: 0 };
      counts.set(code, count);
    }
    if (entry.type === 'modulo') count.modulos++;
    else if (entry.type === 'documento') count.documentos++;
    if (index.matches(entry, waiting)) count.pendientes++;
  }
  return counts;
}

/**
 * The projects the actor can see, by code, a page at a time (SC-2026-054): with the words of `q` in their code or name,
 * of the tab, family, area and criticality chosen. Each project of the page carries how much it holds; the whole
 * carries the totals, how many projects each tab holds and the families, so Proyectos shows them without every project.
 */
export function listProjects(ctx: ServiceContext, actor: Actor, query: ProjectQuery = { limit: 50 }) {
  return trackOperation(ctx, actor, 'listar_proyectos', 'read', async () => {
    const { index } = ctx.deps;
    const visible = index.list({ types: ['proyecto'], projects: actor.projects }).sort(byId);
    const counts = projectCounts(ctx);
    const zero = { modulos: 0, documentos: 0, pendientes: 0 };
    const countOf = (project: Entry) => counts.get(project.projectCode ?? '') ?? zero;
    const words = comparable(query.q?.trim() ?? '')
      .split(/\s+/)
      .filter(Boolean);
    const inTab = (project: Entry, tab: ProjectTab | undefined) =>
      tab === 'pendientes' ? countOf(project).pendientes > 0 : tab === 'al-dia' ? countOf(project).pendientes === 0 : true;
    // Every filter but the tab: what the tabs count.
    const filtered = visible.filter((project) => {
      const text = comparable(`${project.projectCode ?? ''} ${project.title} ${String(project.frontmatter['familia'] ?? '')}`);
      return (
        words.every((word) => text.includes(word)) &&
        (!query.familia || project.frontmatter['familia'] === query.familia) &&
        (!query.area || project.frontmatter['area'] === query.area) &&
        (!query.criticidad || project.frontmatter['criticidad'] === query.criticidad)
      );
    });
    const shown = filtered.filter((project) => inTab(project, query.tab));
    const { page, next_cursor } = paginate(shown, query.cursor, query.limit);
    const totals = visible.reduce(
      (sum, project) => {
        const count = countOf(project);
        return {
          proyectos: sum.proyectos + 1,
          modulos: sum.modulos + count.modulos,
          documentos: sum.documentos + count.documentos,
          pendientes: sum.pendientes + count.pendientes,
        };
      },
      { proyectos: 0, modulos: 0, documentos: 0, pendientes: 0 },
    );
    return {
      value: {
        total: shown.length,
        proyectos: page.map((project) => {
          const count = countOf(project);
          return {
            ...summary(project),
            codigo: project.projectCode!,
            familia: project.frontmatter['familia'],
            // SC-2026-049: what the list filters by.
            ...(typeof project.frontmatter['area'] === 'string' ? { area: project.frontmatter['area'] } : {}),
            ...(typeof project.frontmatter['criticidad'] === 'string' ? { criticidad: project.frontmatter['criticidad'] } : {}),
            repositorios: repositoriesOf(project),
            modulos: count.modulos,
            documentos: count.documentos,
            pendientes_de_verificacion: count.pendientes,
          };
        }),
        ...(next_cursor ? { next_cursor } : {}),
        totales: totals,
        pestanas: Object.fromEntries(PROJECT_TABS.map((tab) => [tab, filtered.filter((project) => inTab(project, tab)).length])) as Record<ProjectTab, number>,
        familias: [
          ...new Set(visible.flatMap((project) => (typeof project.frontmatter['familia'] === 'string' ? [project.frontmatter['familia']] : []))),
        ].sort(),
      },
    };
  });
}

/**
 * The choices of a project for a selector (SC-2026-054): code and name of those the actor can see whose code or name has
 * the words of `q`, the first `limit`, and how many there are. With `codigos`, those of them the actor sees, so a
 * selector shows the projects chosen even when they are not among the first.
 */
export function projectOptions(ctx: ServiceContext, actor: Actor, query: { q?: string | undefined; codigos?: string[] | undefined; limit: number }) {
  return trackOperation(ctx, actor, 'opciones_de_proyecto', 'read', async () => {
    const visible = ctx.deps.index.list({ types: ['proyecto'], projects: actor.projects }).sort(byId);
    if (query.codigos) {
      const codes = new Set(query.codigos);
      const found = visible.filter((project) => codes.has(project.projectCode ?? ''));
      return { value: { total: found.length, opciones: found.map((project) => ({ codigo: project.projectCode!, nombre: project.title })) } };
    }
    const words = comparable(query.q?.trim() ?? '')
      .split(/\s+/)
      .filter(Boolean);
    const matching = visible.filter((project) => {
      const text = comparable(`${project.projectCode ?? ''} ${project.title}`);
      return words.every((word) => text.includes(word));
    });
    return {
      value: { total: matching.length, opciones: matching.slice(0, query.limit).map((project) => ({ codigo: project.projectCode!, nombre: project.title })) },
    };
  });
}

/** The modules of a project, by ID, with how many options each one documents. */
export function listModules(ctx: ServiceContext, actor: Actor, input: { project: string }) {
  return trackOperation(ctx, actor, 'listar_modulos', 'read', async () => {
    const { index } = ctx.deps;
    const code = projectOrThrow(ctx, actor, input.project).projectCode!;
    const modules = index.list({ project: code, types: ['modulo'] }).sort(byId);
    return {
      value: modules.map((module) => ({
        ...moduleSummary(module),
        opciones: index.list({ project: code, types: ['opcion'], moduleId: module.id }).length,
      })),
    };
  });
}

/** Notes that link an option without naming it as knowledge: the generated index and the proposals about it. */
const NOT_NAMING = new Set(['indice', 'propuesta', 'solicitud']);

/**
 * The options of a module (SC-2026-027), the list Obsidian shows as a view: each one with its state, its verdict and how
 * many entries name it.
 */
export function moduleOptions(ctx: ServiceContext, actor: Actor, project: string, moduleId: string) {
  return trackOperation(ctx, actor, 'listar_opciones', 'read', async () => {
    const { index } = ctx.deps;
    const code = projectOrThrow(ctx, actor, project).projectCode!;
    const module = index.get(moduleId);
    if (module?.type !== 'modulo' || module.projectCode !== code) throw new KbError('NOT_FOUND', `El proyecto ${code} no tiene el módulo ${moduleId}`);
    const options = index.list({ project: code, types: ['opcion'], moduleId: module.id }).sort(byId);
    return {
      value: {
        results: options.map((option) => ({
          id: option.id,
          titulo: option.title,
          estado: typeof option.frontmatter['estado'] === 'string' ? option.frontmatter['estado'] : null,
          verificacion: typeof option.frontmatter['verificacion'] === 'string' ? option.frontmatter['verificacion'] : null,
          nombrada_por: index.incoming(option.id).filter((source) => {
            const type = index.get(source)?.type;
            return type !== undefined && !NOT_NAMING.has(type);
          }).length,
        })),
      },
    };
  });
}
