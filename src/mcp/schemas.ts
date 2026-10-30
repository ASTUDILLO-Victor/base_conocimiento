import * as z from 'zod/v4';
import { ENTRY_TYPES } from '../knowledge/types.ts';

/** The argument primitives the MCP tools and the administration API both validate. */

export const entryId = z.string().min(5).max(90).describe('ID de la entrada, p. ej. FIX-ERP-20261028-7K3Q');
export const projectCode = z.string().min(2).max(8).describe('Código del proyecto, p. ej. ERP');
export const entryTypes = z.array(z.enum(ENTRY_TYPES)).max(ENTRY_TYPES.length);
export const version = z
  .string()
  .regex(/^[0-9a-f]{64}$/)
  .describe('Campo "version" devuelto por get_entry');
export const commitSha = z.string().regex(/^[0-9a-f]{7,40}$/);
export const isoDay = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
export const fieldValue = z.union([z.string().max(2000), z.number(), z.boolean(), z.array(z.string().max(500)).max(50), z.null()]);
export const sectionContent = z.string().max(200_000);
