import { BlockList, isIP } from 'node:net';

/**
 * The networks the panel answers (SC-2026-017): `admin.allowedNetworks`, in CIDR notation; without it, this machine
 * only. A request from any other address is refused before its token is looked at.
 */

/** This machine, the networks of the panel when the configuration names none. */
export const LOOPBACK_NETWORKS: readonly string[] = ['127.0.0.0/8', '::1/128'];

/** `10.0.0.0/8` as its address, prefix and family; nothing when it is not a network in CIDR notation. */
export function cidrParts(text: string): { address: string; prefix: number; family: 'ipv4' | 'ipv6' } | undefined {
  const match = /^([^/\s]+)\/(\d{1,3})$/.exec(text.trim());
  if (!match) return undefined;
  const address = match[1]!;
  const prefix = Number(match[2]);
  const version = isIP(address);
  if (version === 4 && prefix <= 32) return { address, prefix, family: 'ipv4' };
  if (version === 6 && prefix <= 128) return { address, prefix, family: 'ipv6' };
  return undefined;
}

/** An address as it is compared: an IPv4 written as IPv6 by a dual-stack listener (`::ffff:10.1.2.3`) is that IPv4. */
function plainAddress(address: string): string {
  return /^::ffff:(\d{1,3}(?:\.\d{1,3}){3})$/i.exec(address)?.[1] ?? address;
}

/** Whether an address is in one of the networks: built once, asked on every request. */
export function networkCheck(networks: readonly string[]): (address: string | undefined) => boolean {
  const list = new BlockList();
  for (const network of networks) {
    const parts = cidrParts(network);
    if (parts) list.addSubnet(parts.address, parts.prefix, parts.family);
  }
  return (address) => {
    if (!address) return false;
    const plain = plainAddress(address);
    const version = isIP(plain);
    return version !== 0 && list.check(plain, version === 4 ? 'ipv4' : 'ipv6');
  };
}

/** Whether an address is this machine's own: with the panel on the network, a role without its second factor signs in only there. */
export const isLoopback = networkCheck(LOOPBACK_NETWORKS);

/** Whether the panel answers beyond this machine: on, with a host that is not loopback. */
export function panelOnNetwork(admin: { enabled: boolean; host: string }): boolean {
  return admin.enabled && !['127.0.0.1', 'localhost', '::1'].includes(admin.host);
}
