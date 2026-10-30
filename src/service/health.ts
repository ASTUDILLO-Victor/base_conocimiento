import { createHash } from 'node:crypto';
import type { Actor } from '../access/roles.ts';
import { documentFilePath } from '../knowledge/documents.ts';
import type { Entry } from '../knowledge/types.ts';
import type { LoadProblem } from '../vault/repository.ts';
import { issuesFor, requireRole, type ServiceContext } from './context.ts';
import { trackOperation } from './tracking.ts';

/** What the server is serving right now. */
export interface VaultStatus {
  /** Commit the index was built from. */
  served_commit: string;
  entradas: number;
  /** Notes that could not be loaded (no id, unknown type, malformed frontmatter). */
  problemas_de_carga: LoadProblem[];
  /** When the last check for manual edits finished (ISO 8601); absent until the first one. */
  ultima_sincronizacion?: string;
}

/** What the administrator sees of the vault: the served state, the pending work and the server itself. */
export interface VaultReport extends VaultStatus {
  pendientes_de_verificacion: number;
  propuestas_pendientes: number;
  /** Files edited on the server and not committed yet (they wait for the quiet period). */
  cambios_sin_commit: number;
  vault_dir: string;
  /** When this server loaded the vault (ISO 8601). */
  iniciado?: string;
}

function pendingVerification(entries: Entry[]): number {
  return entries.filter((entry) => entry.frontmatter['verificacion'] === 'pendiente').length;
}

function pendingProposals(entries: Entry[]): string[] {
  return entries.filter((entry) => entry.type === 'propuesta' && entry.frontmatter['estado_propuesta'] === 'pendiente').map((entry) => entry.id);
}

/** Reads only the in-memory state, so a health probe can call it on every request. */
export function status(ctx: ServiceContext): VaultStatus {
  return {
    served_commit: ctx.state.head,
    entradas: ctx.deps.index.size(),
    problemas_de_carga: ctx.state.problems.map((problem) => ({ ...problem })),
    ...(ctx.state.lastSync ? { ultima_sincronizacion: ctx.state.lastSync } : {}),
  };
}

/** The served state plus the pending work, for the administrator. */
export function vaultStatus(ctx: ServiceContext, actor: Actor) {
  return trackOperation(ctx, actor, 'estado_del_vault', 'read', async () => {
    requireRole(actor, 'admin');
    const entries = ctx.deps.index.all();
    const report: VaultReport = {
      ...status(ctx),
      pendientes_de_verificacion: pendingVerification(entries),
      propuestas_pendientes: pendingProposals(entries).length,
      cambios_sin_commit: (await ctx.deps.git.changedPaths()).length,
      vault_dir: ctx.deps.config.vaultDir,
      ...(ctx.state.startedAt ? { iniciado: ctx.state.startedAt } : {}),
    };
    return { value: report };
  });
}

/** Full consistency report of the vault: links, ids, metadata, attachments and pending work. Administrator only. */
export function auditVault(ctx: ServiceContext, actor: Actor) {
  return trackOperation(ctx, actor, 'audit_vault', 'read', async () => {
    requireRole(actor, 'admin');
    const entries = ctx.deps.index.all();
    const byContent = new Map<string, string[]>();
    for (const entry of entries) {
      const key = createHash('sha256').update(entry.body.replace(/\s+/g, ' ').trim().toLowerCase()).digest('hex');
      byContent.set(key, [...(byContent.get(key) ?? []), entry.id]);
    }
    const metadata = entries.map((entry) => ({ id: entry.id, problemas: issuesFor(ctx, entry.path, entry) })).filter((item) => item.problemas.length);

    // Each attachment must have its DOC note and still match the hash recorded when it was registered.
    const documents = entries.filter((entry) => entry.type === 'documento');
    const registered = new Set(documents.map(documentFilePath));
    const missing: string[] = [];
    const modified: string[] = [];
    for (const document of documents) {
      const bytes = await ctx.deps.repo.readBytes(documentFilePath(document));
      if (!bytes) missing.push(document.id);
      else if (createHash('sha256').update(bytes).digest('hex') !== document.frontmatter['sha256']) modified.push(document.id);
    }
    return {
      value: {
        entradas: entries.length,
        enlaces_rotos: entries.map((entry) => ({ id: entry.id, enlaces: ctx.deps.index.brokenLinks(entry.id) })).filter((item) => item.enlaces.length),
        ids_duplicados: ctx.deps.index.duplicates(),
        contenido_duplicado: [...byContent.values()].filter((ids) => ids.length > 1),
        metadatos: metadata,
        adjuntos_sin_ficha: (await ctx.deps.repo.attachmentFiles()).filter((file) => !registered.has(file)),
        documentos_sin_archivo: missing,
        documentos_modificados: modified,
        problemas_de_carga: ctx.state.problems,
        pendientes_de_verificacion: pendingVerification(entries),
        propuestas_pendientes: pendingProposals(entries),
      },
    };
  });
}
