import { describe, expect, it } from 'vitest';
import { createMxCheck, type Resolver } from '../src/mx';

const err = (code: string) => Object.assign(new Error(code), { code });
const resolver = (mx: Resolver['resolveMx'], a: Resolver['resolve4'] = async () => ['192.0.2.1']): Resolver => ({ resolveMx: mx, resolve4: a });

describe('checkMx', () => {
  it('ok when an MX exists', async () => {
    expect(await createMxCheck(resolver(async () => [{ exchange: 'mx.firma.ch', priority: 10 }]))('firma.ch')).toBe('ok');
  });
  it('none for a null MX (RFC 7505)', async () => {
    expect(await createMxCheck(resolver(async () => [{ exchange: '', priority: 0 }]))('nomail.ch')).toBe('none');
  });
  it('none for a domain that does not exist', async () => {
    expect(await createMxCheck(resolver(async () => Promise.reject(err('ENOTFOUND'))))('gmial.com')).toBe('none');
  });
  it('unknown, not none, when only an address record exists', async () => {
    expect(await createMxCheck(resolver(async () => Promise.reject(err('ENODATA'))))('implicit.ch')).toBe('unknown');
  });
  it('none when neither MX nor address exists', async () => {
    const r = resolver(async () => Promise.reject(err('ENODATA')), async () => Promise.reject(err('ENODATA')));
    expect(await createMxCheck(r)('empty.ch')).toBe('none');
  });
  it('unknown on DNS trouble or timeout, never blocking', async () => {
    expect(await createMxCheck(resolver(async () => Promise.reject(err('ESERVFAIL'))))('flaky.ch')).toBe('unknown');
    expect(await createMxCheck(resolver(() => new Promise(() => {})), 20)('slow.ch')).toBe('unknown');
  });
});
