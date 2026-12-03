import type { Actor } from '../access/roles.ts';
import { KbError, type Suggestion } from '../service/errors.ts';
import { tokenNotice } from '../service/health.ts';
import type { KnowledgeService } from '../service/knowledge-service.ts';
import { HINTS } from './texts.ts';

/** The answer every MCP tool gives, on both servers (`kb` and `kb-grafos`): the same envelope, with or without an error. */

type ToolResult = {
  content: Array<{ type: 'text'; text: string }>;
  structuredContent: Record<string, unknown>;
  isError?: boolean;
};

export const READ = { readOnlyHint: true, openWorldHint: false } as const;

function toResult(payload: Record<string, unknown>, isError = false): ToolResult {
  return {
    content: [{ type: 'text', text: JSON.stringify(payload, null, 2) }],
    structuredContent: payload,
    ...(isError ? { isError: true } : {}),
  };
}

/** A result that points at what to do next (`sugerencia`) gets the hint in the words of the tools, as an error does. */
function withHint(data: unknown): unknown {
  if (!data || typeof data !== 'object' || !('sugerencia' in data)) return data;
  const hint = HINTS[(data as { sugerencia: Suggestion }).sugerencia];
  return hint ? { ...data, pista: hint } : data;
}

/** The use of a tool, for the kit's follow-up (SC-2026-033): noting it never fails the tool. */
async function kitUse(service: KnowledgeService, actor: Actor): Promise<{ aviso_kit?: string }> {
  try {
    return await service.kitUse(actor);
  } catch (error) {
    console.error('[kb-mcp] actividad del kit:', error);
    return {};
  }
}

/**
 * Every answer, with or without an error, says the caller's role (the skills of the kit adapt to it) and how
 * many days their token has left (and warns near the end), and, once a day, that there is a newer kit.
 */
export async function execute(service: KnowledgeService, actor: Actor, task: () => Promise<unknown>): Promise<ToolResult> {
  // Before the cut of the personal tokens, its notice replaces that of the token's own expiry (ADR-023).
  const caller = { rol: actor.role, ...tokenNotice(actor.expires, service.now()), ...service.personalTokenNotice(actor), ...(await kitUse(service, actor)) };
  try {
    const data = withHint(await task());
    return toResult({ ok: true, served_commit: service.servedCommit(), ...caller, data });
  } catch (error) {
    if (error instanceof KbError) {
      // The service states the fact; the hint names the tools to use next.
      const hint = error.suggestion ? HINTS[error.suggestion] : undefined;
      const suggestion = error.suggestion ? { sugerencia: error.suggestion, ...(hint ? { pista: hint } : {}) } : {};
      return toResult({ ok: false, ...caller, error: { code: error.code, message: error.message, details: error.details ?? null, ...suggestion } }, true);
    }
    console.error('[kb-mcp] error interno:', error);
    return toResult({ ok: false, ...caller, error: { code: 'INTERNAL', message: 'Error interno del servidor' } }, true);
  }
}
