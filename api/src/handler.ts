/**
 * /api/* behind CloudFront (Lambda Function URL, payload v2).
 *   GET  /api/email-check?domain=example.ch  → { mx: 'ok' | 'none' | 'unknown' }
 *   POST /api/incident  (JSON → { ref }, form-encoded → 303 to the "sent" page)
 * Dependencies are injected so the whole flow is testable without AWS.
 */
import { createHash, timingSafeEqual } from 'node:crypto';
import { pages } from '../../src/i18n/routes';
import { buildAlert } from './discord';
import { acknowledgement, deskCopy, type Mail, type MailConfig } from './mail';
import type { MxState } from './mx';
import { createLimiter } from './ratelimit';
import { isDomain, parseBody, validate, type Lang } from './validate';

export interface UrlEvent {
  rawPath: string;
  rawQueryString?: string;
  headers?: Record<string, string | undefined>;
  body?: string;
  isBase64Encoded?: boolean;
  requestContext: { http: { method: string; sourceIp?: string } };
}

export interface UrlResult {
  statusCode: number;
  headers: Record<string, string>;
  body: string;
}

export interface Deps {
  checkMx(domain: string): Promise<MxState>;
  alert(payload: unknown): Promise<void>;
  sendMail(mail: Mail): Promise<void>;
  newRef(): string;
  now(): Date;
  log(entry: Record<string, unknown>): void;
  config: {
    siteUrl: string;
    originSecret?: string;
    roleId?: string;
    mail: MailConfig;
  };
}

const MAX_BODY = 16 * 1024;
/** A person needs longer than this to type an address and press the button. */
const MIN_ELAPSED_MS = 1500;

const json = (statusCode: number, body: unknown, extra: Record<string, string> = {}): UrlResult => ({
  statusCode,
  headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...extra },
  body: JSON.stringify(body),
});

const ERRORS = {
  email: {
    de: 'Bitte prüfen Sie Ihre E-Mail-Adresse.',
    en: 'Please check your email address.',
  },
  mx: {
    de: 'Die Domain dieser E-Mail-Adresse kann keine E-Mails empfangen. Bitte prüfen Sie die Adresse.',
    en: 'The domain of this email address cannot receive email. Please check the address.',
  },
  rate: {
    de: 'Zu viele Meldungen in kurzer Zeit.',
    en: 'Too many reports in a short time.',
  },
  down: {
    de: 'Das Formular ist gerade nicht erreichbar.',
    en: 'The form is not available right now.',
  },
} as const;

/** For browsers without JavaScript: a plain page that says what to do next. */
function htmlError(statusCode: number, lang: Lang, kind: keyof typeof ERRORS, desk: string): UrlResult {
  const back = pages.emergency[lang];
  const write = lang === 'de' ? 'Oder schreiben Sie direkt an' : 'Or write directly to';
  const again = lang === 'de' ? 'Zurück zum Formular' : 'Back to the form';
  const body = `<!doctype html><html lang="${lang === 'de' ? 'de-CH' : 'en'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>${ERRORS[kind][lang]}</title></head><body><main><h1>${ERRORS[kind][lang]}</h1><p><a href="${back}">${again}</a></p><p>${write} <a href="mailto:${desk}">${desk}</a>.</p></main></body></html>`;
  return { statusCode, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' }, body };
}

const safeEqual = (a: string, b: string) => {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
};

function clientKey(e: UrlEvent): string {
  const h = e.headers ?? {};
  const viewer = h['cloudfront-viewer-address'];
  const ip = viewer ? viewer.slice(0, viewer.lastIndexOf(':')) : (h['x-forwarded-for'] ?? '').split(',')[0].trim() || e.requestContext.http.sourceIp || 'unknown';
  return createHash('sha256').update(ip).digest('base64url').slice(0, 16);
}

export function createHandler(deps: Deps) {
  const checkLimit = createLimiter(60, 10 * 60 * 1000);
  const reportLimit = createLimiter(5, 10 * 60 * 1000);
  const { config } = deps;
  const desk = config.mail.desk;

  async function emailCheck(e: UrlEvent): Promise<UrlResult> {
    const domain = (new URLSearchParams(e.rawQueryString ?? '').get('domain') ?? '').trim().toLowerCase();
    if (!isDomain(domain)) return json(400, { error: 'domain' });
    if (!checkLimit(clientKey(e))) return json(429, { error: 'rate' });
    return json(200, { mx: await deps.checkMx(domain) });
  }

  async function incident(e: UrlEvent): Promise<UrlResult> {
    const h = e.headers ?? {};
    const contentType = (h['content-type'] ?? '').toLowerCase();
    const wantsJson = contentType.includes('application/json') || (h.accept ?? '').includes('application/json');
    const raw = e.body ? (e.isBase64Encoded ? Buffer.from(e.body, 'base64').toString('utf8') : e.body) : '';
    if (raw.length > MAX_BODY) return json(413, { error: 'size' });

    const input = parseBody(raw, contentType);
    if (!input) return json(400, { error: 'body' });
    const guessLang: Lang = input.lang === 'en' ? 'en' : 'de';
    const fail = (status: number, kind: keyof typeof ERRORS) =>
      wantsJson ? json(status, { error: kind }) : htmlError(status, guessLang, kind, desk);

    const v = validate(input);
    if (!v.ok) return fail(422, 'email');
    const r = v.report;

    const done = (ref: string): UrlResult =>
      wantsJson
        ? json(200, { ref })
        : { statusCode: 303, headers: { location: `${pages.emergencySent[r.lang]}?ref=${ref}`, 'cache-control': 'no-store' }, body: '' };

    if (r.honeypot || (r.elapsedMs !== undefined && r.elapsedMs < MIN_ELAPSED_MS)) {
      deps.log({ event: 'incident.discarded', reason: r.honeypot ? 'honeypot' : 'too-fast' });
      return done(deps.newRef());
    }
    if (!reportLimit(clientKey(e))) {
      deps.log({ event: 'incident.rate-limited' });
      return fail(429, 'rate');
    }

    const mx = await deps.checkMx(r.domain);
    if (mx === 'none') return fail(422, 'mx');

    const supplement = Boolean(r.ref);
    const ref = r.ref ?? deps.newRef();
    const at = deps.now();
    const [alert, copy, ack] = await Promise.allSettled([
      deps.alert(buildAlert(r, { ref, mx, supplement, roleId: config.roleId, at })),
      deps.sendMail(deskCopy(r, ref, mx, supplement, config.mail)),
      supplement ? Promise.resolve() : deps.sendMail(acknowledgement(r, ref, config.mail)),
    ]);
    const reason = (s: PromiseSettledResult<void>) => (s.status === 'rejected' ? String((s.reason as Error)?.message ?? s.reason) : undefined);
    deps.log({
      event: 'incident.received',
      ref,
      type: r.type,
      ongoing: r.ongoing,
      supplement,
      mx,
      alert: alert.status,
      deskCopy: copy.status,
      ack: ack.status,
      errors: [reason(alert), reason(copy), reason(ack)].filter(Boolean),
    });
    // The desk must learn about it through at least one channel; otherwise tell the
    // reporter honestly so they email the desk directly.
    if (alert.status === 'rejected' && copy.status === 'rejected') return fail(503, 'down');
    return done(ref);
  }

  return async function handler(e: UrlEvent): Promise<UrlResult> {
    const h = e.headers ?? {};
    if (config.originSecret && !safeEqual(h['x-origin-verify'] ?? '', config.originSecret)) return json(403, { error: 'forbidden' });
    const origin = h.origin;
    if (origin && origin !== config.siteUrl) return json(403, { error: 'origin' });

    const method = e.requestContext.http.method.toUpperCase();
    try {
      if (e.rawPath === '/api/email-check' && method === 'GET') return await emailCheck(e);
      if (e.rawPath === '/api/incident' && method === 'POST') return await incident(e);
      return json(404, { error: 'not-found' });
    } catch (err) {
      deps.log({ event: 'error', message: String((err as Error)?.message ?? err) });
      return json(500, { error: 'internal' });
    }
  };
}
