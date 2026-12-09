import { describe, expect, it } from 'vitest';
import { buildAlert, checkMx, dnsQuery, escapeMarkdown, parseDnsAnswer, isEmail, newRef, REF_PATTERN, suggestDomain, toReport, type Report } from './report';

const DOH = 'https://dns.quad9.net/dns-query';

/** A DNS response in wire format: header, the question, answers pointing back at it. */
const wire = (rcode: number, answers: { type: number; rdata: number[] }[] = []) => {
  const question = [3, 120, 120, 120, 2, 99, 104, 0, 0, 15, 0, 1]; // xxx.ch MX IN
  const head = [0, 0, 0x81, 0x80 | rcode, 0, 1, 0, answers.length, 0, 0, 0, 0];
  const body = answers.flatMap((a) => [0xc0, 12, 0, a.type, 0, 1, 0, 0, 1, 44, a.rdata.length >> 8, a.rdata.length & 0xff, ...a.rdata]);
  return new Uint8Array([...head, ...question, ...body]).buffer;
};
const mxRecord = { type: 15, rdata: [0, 10, 2, 109, 120, 0xc0, 12] }; // 10 mx.<domain>
const nullMx = { type: 15, rdata: [0, 0, 0] }; // 0 .
const aRecord = { type: 1, rdata: [192, 0, 2, 1] };

/** Fake resolver: answers per record type (15 = MX, 1 = A). */
const doh = (answers: Partial<Record<15 | 1, ArrayBuffer | 'error'>>) =>
  (async (url: string | URL | Request) => {
    const q = new URL(String(url)).searchParams.get('dns')!;
    const bytes = Uint8Array.from(atob(q.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
    const type = bytes[bytes.length - 3] as 15 | 1;
    const a = answers[type];
    if (!a || a === 'error') throw new TypeError('network');
    return new Response(a, { status: 200 });
  }) as typeof fetch;

describe('dns wire format', () => {
  it('encodes an RFC 8484 query', () => {
    const bytes = Uint8Array.from(atob(dnsQuery('firma.ch', 15).replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
    expect([...bytes]).toEqual([0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 5, 102, 105, 114, 109, 97, 2, 99, 104, 0, 0, 15, 0, 1]);
  });
  it('parses rcode and answers', () => {
    const r = parseDnsAnswer(wire(0, [mxRecord, aRecord]));
    expect(r.rcode).toBe(0);
    expect(r.records.map((x) => x.type)).toEqual([15, 1]);
  });
});

describe('email', () => {
  it('accepts normal addresses, rejects header and markup tricks', () => {
    expect(isEmail('anna.muster@firma.ch')).toBe(true);
    for (const bad of ['a@b.ch\nBcc: x@y.ch', 'a b@c.ch', '<a@b.ch>', 'a@b', 'a@-b.ch', 'a@b..ch']) expect(isEmail(bad)).toBe(false);
  });
  it('suggests common Swiss and German mail domains', () => {
    expect(suggestDomain('gmial.com')).toBe('gmail.com');
    expect(suggestDomain('bluewin.cj')).toBe('bluewin.ch');
    expect(suggestDomain('firma.ch')).toBeNull();
    expect(suggestDomain('gmail.com')).toBeNull();
  });
});

describe('checkMx', () => {
  it('ok when an MX exists', async () => {
    expect(await checkMx('firma.ch', DOH, doh({ 15: wire(0, [mxRecord]) }))).toBe('ok');
  });
  it('none for a domain that does not exist', async () => {
    expect(await checkMx('gmial.com', DOH, doh({ 15: wire(3) }))).toBe('none');
  });
  it('none for a null MX (RFC 7505)', async () => {
    expect(await checkMx('nomail.ch', DOH, doh({ 15: wire(0, [nullMx]) }))).toBe('none');
  });
  it('unknown, not none, when only an address record exists', async () => {
    expect(await checkMx('implicit.ch', DOH, doh({ 15: wire(0), 1: wire(0, [aRecord]) }))).toBe('unknown');
  });
  it('none when neither MX nor address exists', async () => {
    expect(await checkMx('empty.ch', DOH, doh({ 15: wire(0), 1: wire(0) }))).toBe('none');
  });
  it('unknown when the resolver fails, so a report is never blocked', async () => {
    expect(await checkMx('flaky.ch', DOH, doh({ 15: wire(2) }))).toBe('unknown');
    expect(await checkMx('offline.ch', DOH, doh({ 15: 'error' }))).toBe('unknown');
  });
  it('never sends anything that is not a plain domain', async () => {
    expect(await checkMx('evil.ch/../x', DOH, doh({}))).toBe('none');
  });
});

describe('newRef', () => {
  it('uses the Zurich date and an unambiguous suffix', () => {
    const ref = newRef(new Date('2026-12-07T23:30:00Z'), () => 0);
    expect(ref).toBe('RX-261208-2222');
    expect(REF_PATTERN.test(ref)).toBe(true);
  });
  it('never contains 0, O, 1, I or L in the suffix', () => {
    for (let i = 0; i < 200; i++) expect(newRef().slice(-4)).not.toMatch(/[01OIL]/);
  });
});

describe('toReport', () => {
  it('requires a usable email and lower-cases it', () => {
    expect(toReport({ email: ' Anna@Firma.CH ' })).toMatchObject({ email: 'anna@firma.ch', domain: 'firma.ch' });
    expect(toReport({ email: 'nope' })).toBeNull();
  });
  it('defaults and caps fields, drops control characters and unknown values', () => {
    const r = toReport({ email: 'a@b.ch', type: 'nuke', ongoing: 'maybe', lang: 'fr', name: 'A\u0000B' + 'x'.repeat(500), message: 'l1\r\nl2\u0000' })!;
    expect(r).toMatchObject({ type: 'unknown', ongoing: 'unsure', lang: 'de', source: 'unknown', message: 'l1\nl2' });
    expect(r.name!.startsWith('AB')).toBe(true);
    expect(r.name!.length).toBe(120);
  });
});

describe('buildAlert', () => {
  const report = (over: Record<string, string> = {}): Report => toReport({ email: 'it@firma.ch', type: 'ransomware', ongoing: 'yes', ...over })!;
  const ctx = { ref: 'RX-261208-K7QM', mx: 'ok' as const, supplement: false, at: new Date('2026-12-08T10:00:00Z') };

  it('never lets visitor text mention anyone', () => {
    const a = buildAlert(report({ name: '@everyone', message: '@here ping' }), ctx);
    expect(a.allowed_mentions).toEqual({ parse: [] });
  });
  it('escapes markdown and links in fields and fences the message', () => {
    const a = buildAlert(report({ company: '[click](https://evil.example) **x**', message: 'a ``` b' }), ctx);
    const company = a.embeds[0].fields.find((f) => f.name === 'Company')!.value;
    expect(company).toBe(escapeMarkdown('[click](https://evil.example) **x**'));
    expect(company).not.toMatch(/(^|[^\\])\[/);
    expect(a.embeds[0].description).toMatch(/^```\n[^`]*\n```$/);
  });
  it('marks ongoing attacks and ransomware as urgent', () => {
    expect(buildAlert(report(), ctx).embeds[0].color).toBe(0xb3361f);
    expect(buildAlert(report({ type: 'bec', ongoing: 'no' }), ctx).embeds[0].color).toBe(0x203946);
  });
  it('labels updates to an open case and unverified domains', () => {
    const a = buildAlert(report(), { ...ctx, supplement: true, mx: 'unknown' });
    expect(a.embeds[0].title.startsWith('Update RX-261208-K7QM')).toBe(true);
    expect(a.embeds[0].fields.find((f) => f.name === 'Mail domain')!.value).toContain('not verified');
  });
  it('stays within Discord limits', () => {
    const a = buildAlert(report({ message: 'x'.repeat(5000), insurer: 'y'.repeat(5000) }), ctx);
    expect(a.content.length).toBeLessThan(2000);
    expect(a.embeds[0].description!.length).toBeLessThan(4096);
    for (const f of a.embeds[0].fields) expect(f.value.length).toBeLessThanOrEqual(1024);
  });
});
