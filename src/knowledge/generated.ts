import { replaceSection, type ParsedNote } from './note.ts';
import type { Frontmatter } from './types.ts';

/**
 * Notes generated from a code repository. The generator owns a fixed set of frontmatter fields and
 * one body section; everything else belongs to people and survives a regeneration untouched.
 */
export const GENERATED_SECTION = 'Referencia de código';

export type GeneratedType = 'modulo' | 'opcion';

export const GENERATED_FIELDS: Record<GeneratedType, readonly string[]> = {
  modulo: ['codigo_modulo', 'rutas_codigo'],
  opcion: ['artefactos', 'dependencias', 'integraciones'],
};

export interface GeneratedDependency {
  /** Entry the dependency points to, linked when it exists. */
  id: string;
  /** Plain text used while the target entry does not exist yet. */
  fallback: string;
}

export interface GeneratedEntry {
  type: GeneratedType;
  id: string;
  /** Used only when the note is created; afterwards the title belongs to people. */
  title: string;
  aliases: string[];
  /** Options: the module they belong to. */
  moduleId?: string;
  /** Modules: folder name for a new note. */
  moduleFolder?: string;
  fields: Record<string, string | string[]>;
  dependencies?: GeneratedDependency[];
  /** `repo:<nombre>@<commit>:<ruta>` references; replace earlier references to the same repository. */
  sources: string[];
  /** Sections written only when the note is created. */
  initialSections: Record<string, string>;
  /** Content of the generated section, replaced on every run. */
  generatedSection: string;
}

/** `repo:<nombre>@` prefix shared by every source the generator writes for a repository. */
export function repositorySourcePrefix(repositoryName: string): string {
  return `repo:${repositoryName}@`;
}

function mergedSources(current: unknown, generated: string[], repositoryName: string): string[] {
  const prefix = repositorySourcePrefix(repositoryName);
  const kept = Array.isArray(current) ? current.filter((value): value is string => typeof value === 'string' && !value.startsWith(prefix)) : [];
  return [...new Set([...kept, ...generated])];
}

/** Applies a regeneration to an existing note: generated fields, sources, aliases and the generated section. */
export function mergeGenerated(existing: ParsedNote, entry: GeneratedEntry, generatedFields: Frontmatter, repositoryName: string): ParsedNote {
  const frontmatter: Frontmatter = structuredClone(existing.frontmatter);
  for (const field of GENERATED_FIELDS[entry.type]) {
    if (generatedFields[field] === undefined) delete frontmatter[field];
    else frontmatter[field] = generatedFields[field];
  }
  const aliases = Array.isArray(frontmatter['aliases']) ? (frontmatter['aliases'] as unknown[]).filter((value): value is string => typeof value === 'string') : [];
  frontmatter['aliases'] = [...new Set([...aliases, ...entry.aliases])];
  frontmatter['fuentes'] = mergedSources(frontmatter['fuentes'], entry.sources, repositoryName);
  return { frontmatter, body: replaceSection(existing.body, GENERATED_SECTION, entry.generatedSection) };
}
