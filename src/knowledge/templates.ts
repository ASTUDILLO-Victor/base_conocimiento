import { normalizeTitle, PLACEHOLDER } from './note.ts';
import type { EntryType } from './types.ts';

export const SECTIONS: Record<EntryType, readonly string[]> = {
  proyecto: ['Objetivo', 'Arquitectura general', 'Módulos', 'Documentación', 'Cambios recientes'],
  indice: [],
  modulo: ['Descripción', 'Opciones', 'Cambios que lo afectan', 'Documentos'],
  opcion: [
    'Descripción funcional',
    'Objetivo',
    'Comportamiento esperado',
    'Reglas de negocio',
    'Procesos relacionados',
    'Errores conocidos y soluciones',
  ],
  arquitectura: ['Descripción'],
  decision: ['Contexto', 'Decisión', 'Consecuencias', 'Evidencia', 'Alternativas'],
  conocimiento: ['Descripción', 'Evidencia'],
  fix: [
    'Problema',
    'Síntomas y reproducción',
    'Causa raíz',
    'Solución aplicada',
    'Archivos afectados',
    'Pruebas',
    'Lecciones',
  ],
  funcionalidad: [
    'Necesidad',
    'Descripción funcional',
    'Diseño e implementación',
    'Reglas de negocio',
    'Pruebas y validaciones',
  ],
  'opcion-nueva': ['Propósito', 'Dependencias', 'Archivos relacionados'],
  documento: ['Resumen', 'Notas de versión'],
  usuario: [],
  propuesta: ['Motivo', 'Cambio propuesto', 'Resolución'],
};

/** Builds a body with the type's sections in order; unknown provided sections are appended. */
export function buildBody(type: EntryType, title: string, provided: Record<string, string> = {}): string {
  const pending = new Map(Object.entries(provided).map(([name, text]) => [normalizeTitle(name), { name, text }]));
  const parts = [`# ${title.trim()}`];
  for (const section of SECTIONS[type]) {
    const key = normalizeTitle(section);
    const content = pending.get(key)?.text.trim();
    pending.delete(key);
    parts.push(`## ${section}`, content || PLACEHOLDER);
  }
  for (const { name, text } of pending.values()) parts.push(`## ${name.trim()}`, text.trim() || PLACEHOLDER);
  return parts.join('\n\n') + '\n';
}

export function unknownSections(type: EntryType, provided: Record<string, string>): string[] {
  const known = new Set(SECTIONS[type].map(normalizeTitle));
  return Object.keys(provided).filter((name) => !known.has(normalizeTitle(name)));
}
