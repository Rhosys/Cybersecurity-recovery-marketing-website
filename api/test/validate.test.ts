import { describe, expect, it } from 'vitest';
import { isDomain, isEmail, parseBody, validate } from '../src/validate';

describe('validate', () => {
  it('requires a plausible email and lower-cases it', () => {
    const v = validate({ email: ' Anna.Muster@Firma.CH ' });
    expect(v.ok && v.report.email).toBe('anna.muster@firma.ch');
    expect(v.ok && v.report.domain).toBe('firma.ch');
    expect(validate({ email: 'not-an-email' })).toEqual({ ok: false, error: 'email' });
    expect(validate({})).toEqual({ ok: false, error: 'email' });
  });

  it('rejects addresses that could smuggle headers or markup', () => {
    for (const bad of ['a@b.ch\nBcc: x@y.ch', 'a b@c.ch', '<a@b.ch>', 'a@b', 'a@-b.ch', 'a@b..ch']) expect(isEmail(bad)).toBe(false);
  });

  it('defaults optional fields and drops unknown values', () => {
    const v = validate({ email: 'a@b.ch', type: 'nuke', ongoing: 'maybe', lang: 'fr', extra: 'x' });
    expect(v.ok).toBe(true);
    if (!v.ok) return;
    expect(v.report).toMatchObject({ type: 'unknown', ongoing: 'unsure', lang: 'de', source: 'unknown', honeypot: false });
    expect(v.report).not.toHaveProperty('extra');
  });

  it('caps lengths and strips control characters', () => {
    const v = validate({ email: 'a@b.ch', name: 'A\u0000B\u0007C' + 'x'.repeat(500), message: 'line1\r\nline2\u0000' });
    if (!v.ok) throw new Error('expected ok');
    expect(v.report.name!.startsWith('ABC')).toBe(true);
    expect(v.report.name!.length).toBe(120);
    expect(v.report.message).toBe('line1\nline2');
  });

  it('keeps a case reference only in the expected format', () => {
    const ok = validate({ email: 'a@b.ch', ref: 'RX-261208-K7QM' });
    const bad = validate({ email: 'a@b.ch', ref: 'RX-1; drop' });
    expect(ok.ok && ok.report.ref).toBe('RX-261208-K7QM');
    expect(bad.ok && bad.report.ref).toBeUndefined();
  });

  it('flags the honeypot and reads elapsed time', () => {
    const v = validate({ email: 'a@b.ch', website: 'http://spam', t: '820' });
    expect(v.ok && v.report.honeypot).toBe(true);
    expect(v.ok && v.report.elapsedMs).toBe(820);
  });

  it('parses JSON and form bodies, nothing else', () => {
    expect(parseBody('{"email":"a@b.ch"}', 'application/json')).toEqual({ email: 'a@b.ch' });
    expect(parseBody('email=a%40b.ch&lang=en', 'application/x-www-form-urlencoded; charset=utf-8')).toEqual({ email: 'a@b.ch', lang: 'en' });
    expect(parseBody('[1]', 'application/json')).toBeNull();
    expect(parseBody('{', 'application/json')).toBeNull();
    expect(parseBody('x', 'text/plain')).toBeNull();
  });

  it('accepts only plain domains for the MX check', () => {
    expect(isDomain('rhosys.ch')).toBe(true);
    expect(isDomain('localhost')).toBe(false);
    expect(isDomain('a..ch')).toBe(false);
    expect(isDomain('evil.ch/../x')).toBe(false);
  });
});
