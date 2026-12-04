/**
 * What the administrator should hear before it hurts: the TLS certificate about to expire (its rules live in
 * `service/certificate.ts`, which Inicio uses too), and, with the panel on the network, who cannot open it from
 * their machine.
 */

export { CERTIFICATE_NOTICE_DAYS, type CertificateInfo, certificateWarning, readCertificate } from '../service/certificate.ts';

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
