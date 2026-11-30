import { X509Certificate } from 'node:crypto';
import { readFileSync } from 'node:fs';
import type { KbConfig } from '../config.ts';
import { daysUntil } from '../service/health.ts';

/**
 * What the administrator should hear before it hurts: the TLS certificate about to expire, and, with the panel on the
 * network, who cannot open it from their machine.
 */

/** Days before the expiry from which the server warns; Let's Encrypt renews at 30. */
export const CERTIFICATE_NOTICE_DAYS = 30;

export interface CertificateInfo {
  subject: string;
  expiresAt: Date;
}

/** The leaf certificate of the configured chain; undefined without TLS. Read once at start: the file does not change while the server runs. */
export function readCertificate(config: KbConfig): CertificateInfo | undefined {
  if (!config.tls) return undefined;
  const certificate = new X509Certificate(readFileSync(config.tls.certFile));
  return { subject: certificate.subject, expiresAt: certificate.validToDate };
}

/** What to say about a certificate that is about to expire, or has; nothing while it has more than 30 days. */
export function certificateWarning(info: CertificateInfo | undefined, now = new Date()): string | undefined {
  if (!info) return undefined;
  const days = daysUntil(info.expiresAt, now);
  if (days >= CERTIFICATE_NOTICE_DAYS) return undefined;
  const when = info.expiresAt.toISOString().slice(0, 10);
  return days < 0
    ? `el certificado TLS venció el ${when}: los clientes lo rechazan; instale el nuevo y reinicie el servidor`
    : `el certificado TLS vence el ${when} (${days} día(s)): pida el nuevo, reemplace los archivos y reinicie el servidor`;
}

/**
 * With the panel on the network (SC-2026-017), the reviewers and administrators without a second factor: they get no
 * session from another machine until they set it up on this server. Nothing when there are none.
 */
export function secondFactorWarning(gaps: ReadonlyArray<{ usuario: string; rol: string }>): string | undefined {
  if (!gaps.length) return undefined;
  const who = gaps.map(({ usuario, rol }) => `${usuario} (${rol})`).join(', ');
  return gaps.length === 1
    ? `el panel está en la red y ${who} no tiene el segundo factor activo: no entra desde otra máquina hasta activarlo desde este servidor`
    : `el panel está en la red y ${who} no tienen el segundo factor activo: no entran desde otra máquina hasta activarlo desde este servidor`;
}
