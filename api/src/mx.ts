import { promises as dns } from 'node:dns';

export type MxState = 'ok' | 'none' | 'unknown';

export interface Resolver {
  resolveMx(domain: string): Promise<{ exchange: string; priority: number }[]>;
  resolve4(domain: string): Promise<string[]>;
}

const NO_DOMAIN = new Set(['ENOTFOUND', 'NXDOMAIN']);
const NO_DATA = new Set(['ENODATA', 'ENORECORDS']);

const withTimeout = <T>(p: Promise<T>, ms: number) =>
  Promise.race([p, new Promise<never>((_, reject) => setTimeout(() => reject(Object.assign(new Error('timeout'), { code: 'ETIMEOUT' })), ms))]);

/**
 * Can this domain receive email?
 * - 'none': the domain does not exist, or publishes a null MX (RFC 7505).
 * - 'ok': at least one usable MX.
 * - 'unknown': DNS trouble, or no MX but an address record (implicit MX). Never
 *   block a report on 'unknown': a false "your address is wrong" costs more
 *   than a bounced acknowledgement.
 */
export function createMxCheck(resolver: Resolver = dns, timeoutMs = 2500) {
  const cache = new Map<string, { state: MxState; at: number }>();
  const TTL = 10 * 60 * 1000;

  return async function checkMx(domain: string): Promise<MxState> {
    const hit = cache.get(domain);
    if (hit && Date.now() - hit.at < TTL) return hit.state;
    let state: MxState;
    try {
      const records = await withTimeout(resolver.resolveMx(domain), timeoutMs);
      const usable = records.filter((r) => r.exchange && r.exchange !== '.');
      state = usable.length > 0 ? 'ok' : records.length > 0 ? 'none' : 'unknown';
    } catch (e) {
      const code = (e as { code?: string }).code ?? '';
      if (NO_DOMAIN.has(code)) state = 'none';
      else if (NO_DATA.has(code)) {
        try {
          await withTimeout(resolver.resolve4(domain), timeoutMs);
          state = 'unknown';
        } catch (e2) {
          const c2 = (e2 as { code?: string }).code ?? '';
          state = NO_DOMAIN.has(c2) || NO_DATA.has(c2) ? 'none' : 'unknown';
        }
      } else state = 'unknown';
    }
    if (state !== 'unknown') cache.set(domain, { state, at: Date.now() });
    if (cache.size > 5000) cache.clear();
    return state;
  };
}
