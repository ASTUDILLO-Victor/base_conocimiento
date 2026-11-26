import { SecretBox } from '../access/crypto-box.ts';
import type { ServiceContext } from './context.ts';

const secretBoxes = new WeakMap<ServiceContext, Promise<SecretBox>>();

/**
 * The key of this server (`clave.key`), opened once per service: it seals the second-factor secrets (ADR-023) and
 * the GitLab credentials of the graph builder (SC-2026-011).
 */
export function secretsOf(ctx: ServiceContext): Promise<SecretBox> {
  let box = secretBoxes.get(ctx);
  if (!box) {
    box = SecretBox.open(ctx.deps.config.configDir);
    secretBoxes.set(ctx, box);
    box.catch(() => secretBoxes.delete(ctx));
  }
  return box;
}
