import { describe, expect, it, vi } from 'vitest';
import { createHandler, type Deps, type UrlEvent } from '../src/handler';
import type { Mail } from '../src/mail';

const SITE = 'https://security.rhosys.ch';

function setup(over: Partial<Deps> = {}) {
  const mails: Mail[] = [];
  const alerts: unknown[] = [];
  const logs: Record<string, unknown>[] = [];
  const deps: Deps = {
    checkMx: vi.fn(async (d: string) => (d === 'nomail.ch' ? 'none' : 'ok')),
    alert: vi.fn(async (p: unknown) => void alerts.push(p)),
    sendMail: vi.fn(async (m: Mail) => void mails.push(m)),
    newRef: () => 'RX-261208-K7QM',
    now: () => new Date('2026-12-08T10:00:00Z'),
    log: (e) => void logs.push(e),
    config: {
      siteUrl: SITE,
      originSecret: 's3cret',
      mail: { desk: 'incident@rhosys.ch', siteUrl: SITE, responseMinutes: 30, company: 'Rhosys AG', address: 'Wülflingerstrasse 151c, 8408 Winterthur' },
    },
    ...over,
  };
  return { handler: createHandler(deps), deps, mails, alerts, logs };
}

let ip = 0;
const ev = (method: string, path: string, opts: { body?: string; type?: string; qs?: string; headers?: Record<string, string> } = {}): UrlEvent => ({
  rawPath: path,
  rawQueryString: opts.qs,
  body: opts.body,
  headers: {
    'x-origin-verify': 's3cret',
    'cloudfront-viewer-address': `198.51.100.${++ip % 250}:443`,
    ...(opts.type ? { 'content-type': opts.type } : {}),
    ...opts.headers,
  },
  requestContext: { http: { method } },
});
const post = (body: Record<string, string>, type = 'application/json') =>
  ev('POST', '/api/incident', {
    type,
    body: type === 'application/json' ? JSON.stringify(body) : new URLSearchParams(body).toString(),
  });

describe('handler', () => {
  it('refuses requests that did not come through CloudFront', async () => {
    const { handler } = setup();
    const r = await handler({ ...post({ email: 'a@firma.ch' }), headers: { 'content-type': 'application/json' } });
    expect(r.statusCode).toBe(403);
  });

  it('refuses cross-origin posts', async () => {
    const { handler } = setup();
    const e = post({ email: 'a@firma.ch' });
    e.headers!.origin = 'https://evil.example';
    expect((await handler(e)).statusCode).toBe(403);
  });

  it('checks MX for a domain', async () => {
    const { handler } = setup();
    const r = await handler(ev('GET', '/api/email-check', { qs: 'domain=firma.ch' }));
    expect(r.statusCode).toBe(200);
    expect(JSON.parse(r.body)).toEqual({ mx: 'ok' });
    expect((await handler(ev('GET', '/api/email-check', { qs: 'domain=../etc' }))).statusCode).toBe(400);
  });

  it('accepts a report: alerts the desk, copies the desk, acknowledges the reporter', async () => {
    const { handler, mails, alerts } = setup();
    const r = await handler(post({ email: 'IT@Firma.ch', lang: 'de', type: 'ransomware', ongoing: 'yes', t: '9000' }));
    expect(r.statusCode).toBe(200);
    expect(JSON.parse(r.body)).toEqual({ ref: 'RX-261208-K7QM' });
    expect(alerts).toHaveLength(1);
    expect(mails.map((m) => m.to).sort()).toEqual(['incident@rhosys.ch', 'it@firma.ch']);
    const ack = mails.find((m) => m.to === 'it@firma.ch')!;
    expect(ack.subject).toContain('RX-261208-K7QM');
    expect(ack.text).toContain('innert 30 Minuten');
    expect(ack.replyTo).toBe('incident@rhosys.ch');
    expect(mails.find((m) => m.to === 'incident@rhosys.ch')!.replyTo).toBe('it@firma.ch');
  });

  it('redirects form posts to the localised confirmation page', async () => {
    const { handler } = setup();
    const r = await handler(post({ email: 'it@firma.ch', lang: 'en' }, 'application/x-www-form-urlencoded'));
    expect(r.statusCode).toBe(303);
    expect(r.headers.location).toBe('/en/emergency/sent/?ref=RX-261208-K7QM');
  });

  it('decodes base64 bodies from the function URL', async () => {
    const { handler } = setup();
    const e = post({ email: 'it@firma.ch' });
    e.body = Buffer.from(e.body!).toString('base64');
    e.isBase64Encoded = true;
    expect((await handler(e)).statusCode).toBe(200);
  });

  it('rejects an invalid email and a domain without mail', async () => {
    const { handler, alerts } = setup();
    const bad = await handler(post({ email: 'nope' }));
    expect(bad.statusCode).toBe(422);
    expect(JSON.parse(bad.body)).toEqual({ error: 'email' });
    const nomx = await handler(post({ email: 'a@nomail.ch' }));
    expect(JSON.parse(nomx.body)).toEqual({ error: 'mx' });
    expect(alerts).toHaveLength(0);
  });

  it('answers no-JS form errors with a readable page in the right language', async () => {
    const { handler } = setup();
    const r = await handler(post({ email: 'a@nomail.ch', lang: 'de' }, 'application/x-www-form-urlencoded'));
    expect(r.statusCode).toBe(422);
    expect(r.headers['content-type']).toContain('text/html');
    expect(r.body).toContain('/de/notfall/');
    expect(r.body).toContain('incident@rhosys.ch');
  });

  it('silently discards bots without alerting anyone', async () => {
    const { handler, alerts, mails } = setup();
    expect((await handler(post({ email: 'a@firma.ch', website: 'spam' }))).statusCode).toBe(200);
    expect((await handler(post({ email: 'a@firma.ch', t: '300' }))).statusCode).toBe(200);
    expect(alerts).toHaveLength(0);
    expect(mails).toHaveLength(0);
  });

  it('adds to an existing case without a second acknowledgement', async () => {
    const { handler, mails, alerts } = setup();
    const r = await handler(post({ email: 'a@firma.ch', ref: 'RX-261201-ABCD', message: 'More detail' }));
    expect(JSON.parse(r.body)).toEqual({ ref: 'RX-261201-ABCD' });
    expect(alerts).toHaveLength(1);
    expect(mails.map((m) => m.to)).toEqual(['incident@rhosys.ch']);
  });

  it('still succeeds when Discord is down but the desk copy went out', async () => {
    const { handler } = setup({ alert: async () => Promise.reject(new Error('discord 500')) });
    expect((await handler(post({ email: 'a@firma.ch' }))).statusCode).toBe(200);
  });

  it('fails honestly when the desk cannot be reached at all', async () => {
    const { handler, logs } = setup({
      alert: async () => Promise.reject(new Error('discord 500')),
      sendMail: async () => Promise.reject(new Error('ses throttled')),
    });
    const r = await handler(post({ email: 'a@firma.ch' }));
    expect(r.statusCode).toBe(503);
    expect(logs.at(-1)).toMatchObject({ event: 'incident.received', alert: 'rejected', deskCopy: 'rejected' });
  });

  it('logs no personal data', async () => {
    const { handler, logs } = setup();
    await handler(post({ email: 'secret.person@firma.ch', name: 'Anna Muster', message: 'Payroll server encrypted' }));
    const text = JSON.stringify(logs);
    for (const s of ['secret.person', 'Anna', 'Payroll', 'firma.ch']) expect(text).not.toContain(s);
  });

  it('rate-limits repeated reports from one address', async () => {
    const { handler } = setup();
    const from = (n: number) => {
      const e = post({ email: `a${n}@firma.ch` });
      e.headers!['cloudfront-viewer-address'] = '203.0.113.9:1234';
      return e;
    };
    const codes = [];
    for (let i = 0; i < 6; i++) codes.push((await handler(from(i))).statusCode);
    expect(codes).toEqual([200, 200, 200, 200, 200, 429]);
  });
});
