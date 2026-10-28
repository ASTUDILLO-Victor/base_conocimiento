import { readFileSync } from 'node:fs';
import { Ajv2020, type ErrorObject, type ValidateFunction } from 'ajv/dist/2020.js';
import { isValidId, typeFromId } from './ids.ts';
import { scanSecrets } from './secrets.ts';
import type { Frontmatter } from './types.ts';

export interface ValidationIssue {
  field: string;
  message: string;
}

const SCHEMA_URL = new URL('../../policy/frontmatter.schema.json', import.meta.url);
const CONFLICT_MARKER = /^(<{7}|={7}|>{7})( |$)/m;

let compiled: ValidateFunction | undefined;

function schemaValidator(): ValidateFunction {
  if (!compiled) {
    const ajv = new Ajv2020({ allErrors: true, strict: false, validateFormats: false });
    compiled = ajv.compile(JSON.parse(readFileSync(SCHEMA_URL, 'utf8')));
  }
  return compiled;
}

function describe(error: ErrorObject): ValidationIssue {
  const field = error.instancePath.replace(/^\//, '').replaceAll('/', '.') || String(error.params['missingProperty'] ?? '(raíz)');
  if (error.keyword === 'required') return { field, message: 'campo obligatorio ausente' };
  if (error.keyword === 'enum') return { field, message: `valor no permitido; opciones: ${(error.params['allowedValues'] as unknown[]).join(', ')}` };
  if (error.keyword === 'pattern') return { field, message: `formato inválido (${String(error.params['pattern'])})` };
  if (error.keyword === 'minItems') return { field, message: `requiere al menos ${String(error.params['limit'])} elemento(s)` };
  return { field, message: error.message ?? error.keyword };
}

export function validateFrontmatter(frontmatter: Frontmatter): ValidationIssue[] {
  const validate = schemaValidator();
  if (validate(frontmatter)) return [];
  const issues = (validate.errors ?? [])
    // `if` failures only explain why a `then` branch applied; the branch's own errors are reported.
    .filter((error) => error.keyword !== 'if')
    .map(describe);
  const unique = new Map(issues.map((issue) => [`${issue.field}|${issue.message}`, issue]));
  return [...unique.values()];
}

export interface NoteCheckInput {
  path: string;
  frontmatter: Frontmatter;
  body: string;
  maxBodyBytes: number;
}

/** Schema plus the rules a JSON Schema cannot express: file naming, conflict markers, size and secrets. */
export function validateNote({ path, frontmatter, body, maxBodyBytes }: NoteCheckInput): ValidationIssue[] {
  const issues = validateFrontmatter(frontmatter);
  const id = frontmatter['id'];
  if (typeof id === 'string') {
    if (!isValidId(id)) issues.push({ field: 'id', message: 'formato de ID inválido' });
    if (typeFromId(id) !== frontmatter['tipo']) issues.push({ field: 'id', message: 'el prefijo del ID no corresponde al tipo' });
    const fileName = path.split('/').pop() ?? '';
    if (!fileName.startsWith(id)) issues.push({ field: 'id', message: 'el nombre del archivo debe empezar con el ID' });
  }
  if (CONFLICT_MARKER.test(body)) issues.push({ field: 'cuerpo', message: 'contiene marcadores de conflicto de merge' });
  if (Buffer.byteLength(body, 'utf8') > maxBodyBytes) issues.push({ field: 'cuerpo', message: `supera ${maxBodyBytes} bytes` });
  for (const finding of scanSecrets(`${JSON.stringify(frontmatter)}\n${body}`)) {
    issues.push({ field: 'contenido', message: `posible secreto (${finding.pattern})` });
  }
  return issues;
}
