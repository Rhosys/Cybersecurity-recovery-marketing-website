import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// The CloudFront Function is plain ES5 with no exports; evaluate it as CloudFront does.
const src = readFileSync(new URL('../../deploy/cloudfront/viewer-request.js', import.meta.url), 'utf8');
const handler = new Function(`${src}; return handler;`)() as (e: unknown) => any;

const run = (uri: string, querystring: Record<string, unknown> = {}) => handler({ request: { uri, querystring, headers: {} } });

describe('viewer-request', () => {
  it('passes pages and files through', () => {
    for (const uri of ['/', '/de/', '/en/emergency/', '/_astro/a.css', '/llms.txt', '/.well-known/security.txt', '/og/de.png']) {
      expect(run(uri).uri).toBe(uri);
    }
  });

  it('adds the trailing slash with a permanent redirect', () => {
    const r = run('/de/notfall');
    expect(r.statusCode).toBe(301);
    expect(r.headers.location.value).toBe('/de/notfall/');
    expect(run('/en').headers.location.value).toBe('/en/');
  });

  it('keeps the query string on redirect', () => {
    const r = run('/de/notfall', { utm_source: { value: 'mail' }, a: { value: '', multiValue: [{ value: '1' }, { value: '2' }] } });
    expect(r.headers.location.value).toBe('/de/notfall/?utm_source=mail&a=1&a=2');
  });
});
