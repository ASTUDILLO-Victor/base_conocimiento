import { createPrivateKey, X509Certificate } from 'node:crypto';
import { readFileSync } from 'node:fs';
import type { KbConfig } from '../config.ts';
import { KbError } from './errors.ts';

/**
 * The server's TLS certificate (SC-2026-024): what the console, the probe and Inicio say before it expires, and the
 * checks of a new one the administrator hands in from the panel. The private key never travels: a new certificate
 * must match the one installed.
 */

/** Days before the expiry from which the server warns; Let's Encrypt renews at 30. */
export const CERTIFICATE_NOTICE_DAYS = 30;
/** Days before the expiry from which Inicio shows it as a problem, not as a warning. */
export const CERTIFICATE_URGENT_DAYS = 7;
/** Largest certificate file accepted: a chain of a few certificates is a few kilobytes. */
export const MAX_CERTIFICATE_BYTES = 64 * 1024;

const DAY_MS = 86_400_000;

export interface CertificateInfo {
  subject: string;
  expiresAt: Date;
}

/** Whole days from `now` to the expiry; negative once it expired. */
function daysLeft(info: CertificateInfo, now: Date): number {
  return Math.floor((info.expiresAt.getTime() - now.getTime()) / DAY_MS);
}

function day(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/** The leaf certificate of the configured chain; undefined without TLS. Read once at start: the file does not change while the server runs. */
export function readCertificate(config: KbConfig): CertificateInfo | undefined {
  if (!config.tls) return undefined;
  const certificate = new X509Certificate(readFileSync(config.tls.certFile));
  return { subject: certificate.subject, expiresAt: certificate.validToDate };
}

/** What the console says about a certificate that is about to expire, or has; nothing while it has more than 30 days. */
export function certificateWarning(info: CertificateInfo | undefined, now = new Date()): string | undefined {
  if (!info) return undefined;
  const days = daysLeft(info, now);
  if (days >= CERTIFICATE_NOTICE_DAYS) return undefined;
  return days < 0
    ? `el certificado TLS venció el ${day(info.expiresAt)}: los clientes lo rechazan; instale el nuevo y reinicie el servidor`
    : `el certificado TLS vence el ${day(info.expiresAt)} (${days} día(s)): pida el nuevo, reemplace los archivos y reinicie el servidor`;
}

/**
 * What Inicio says about the certificate: a warning from 30 days before the expiry, and a problem from 7 days before
 * and once it expired; nothing while it has more, or without TLS.
 */
export function certificateNotice(info: CertificateInfo | undefined, now: Date): { nivel: 'aviso' | 'problema'; texto: string } | undefined {
  if (!info) return undefined;
  const days = daysLeft(info, now);
  if (days >= CERTIFICATE_NOTICE_DAYS) return undefined;
  const where = 'cámbielo en Sistema → Servidor → Configuración y reinicie';
  if (days < 0) return { nivel: 'problema', texto: `el certificado TLS venció el ${day(info.expiresAt)}: los clientes lo rechazan; ${where}` };
  return {
    nivel: days < CERTIFICATE_URGENT_DAYS ? 'problema' : 'aviso',
    texto: `el certificado TLS vence el ${day(info.expiresAt)} (${days} día(s)): pida el nuevo a TI y ${where}`,
  };
}

const running = new WeakMap<KbConfig, CertificateInfo | null>();

/**
 * The certificate the server runs with: the one `tls.certFile` named when it started. That key applies on restarting
 * and a new certificate goes to a new file, so the one read once stays true while the server runs. Undefined
 * without TLS or when the file cannot be read (the server could not have started with it).
 */
export function runningCertificate(config: KbConfig): CertificateInfo | undefined {
  if (!running.has(config)) {
    let info: CertificateInfo | null = null;
    try {
      info = readCertificate(config) ?? null;
    } catch {
      info = null;
    }
    running.set(config, info);
  }
  return running.get(config) ?? undefined;
}

function refused(message: string): KbError {
  return new KbError('INVALID_ARGUMENT', message, { problemas: [{ campo: 'certificado', mensaje: message }] });
}

/**
 * Checks a new certificate before keeping it: a PEM certificate (its first one is the server's, the rest its chain),
 * without any private key, that matches the private key installed (`keyPem`) and is valid now.
 */
export function checkCertificate(pem: string, keyPem: Buffer | string, now: Date): CertificateInfo {
  if (/PRIVATE KEY-----/.test(pem)) {
    throw refused('El archivo trae una clave privada: envíe solo el certificado; la clave privada no sale de la máquina del servidor');
  }
  if (!pem.includes('-----BEGIN CERTIFICATE-----')) throw refused('No es un certificado en PEM: debe empezar con -----BEGIN CERTIFICATE-----');
  let certificate: X509Certificate;
  try {
    certificate = new X509Certificate(pem);
  } catch (error) {
    throw refused(`No es un certificado válido: ${(error as Error).message}`);
  }
  if (!certificate.checkPrivateKey(createPrivateKey(keyPem))) {
    throw refused('El certificado no corresponde a la clave privada instalada: pida a TI el emitido para esa clave');
  }
  if (certificate.validToDate.getTime() <= now.getTime()) throw refused(`El certificado ya venció (el ${day(certificate.validToDate)})`);
  if (certificate.validFromDate.getTime() > now.getTime()) throw refused(`El certificado todavía no vale: rige desde el ${day(certificate.validFromDate)}`);
  return { subject: certificate.subject, expiresAt: certificate.validToDate };
}
