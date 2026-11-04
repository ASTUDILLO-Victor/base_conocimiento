import { X509Certificate } from 'node:crypto';
import { readFileSync } from 'node:fs';
import type { KbConfig } from '../config.ts';

/** What the administrator should hear before it hurts: the TLS certificate about to expire. */

const DAY_MS = 86_400_000;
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

/** Whole days from `now` to `date`; negative once it has passed. */
export function daysUntil(date: Date, now: Date): number {
  return Math.floor((date.getTime() - now.getTime()) / DAY_MS);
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
