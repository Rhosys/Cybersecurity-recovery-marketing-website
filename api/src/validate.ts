/**
 * Parses and validates an incident report. Everything except the email is
 * optional; unknown fields are dropped, lengths are capped, control
 * characters are removed.
 */
import { REF_PATTERN } from './ref';

export type Lang = 'de' | 'en';
export type Ongoing = 'yes' | 'no' | 'unsure';
export const INCIDENT_TYPES = ['bec', 'ransomware', 'supply-chain', 'insider', 'unclear', 'unknown'] as const;
export type IncidentType = (typeof INCIDENT_TYPES)[number];

export interface Report {
  email: string;
  domain: string;
  lang: Lang;
  name?: string;
  company?: string;
  phone?: string;
  type: IncidentType;
  ongoing: Ongoing;
  insurer?: string;
  message?: string;
  source: string;
  /** Present when the full form adds to a case opened with the short form. */
  ref?: string;
  /** Milliseconds between page load and submit, if the browser sent it. */
  elapsedMs?: number;
  honeypot: boolean;
}

export type Invalid = { ok: false; error: 'email' | 'body' };
export type Valid = { ok: true; report: Report };

/** Same rule as the browser (src/scripts/intake.ts). */
const EMAIL = /^[^\s@"<>()[\],;:]+@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/i;

export const isEmail = (v: string): boolean => v.length <= 254 && EMAIL.test(v);

const clean = (v: unknown, max: number, multiline = false): string | undefined => {
  if (typeof v !== 'string') return undefined;
  // Strip control characters (keep newlines and tabs in multi-line text), normalise, trim.
  const stripped = v.normalize('NFC').replace(multiline ? /[\u0000-\u0008\u000B-\u001F\u007F]/g : /[\u0000-\u001F\u007F]/g, '');
  const out = (multiline ? stripped.replace(/\r\n?/g, '\n') : stripped.replace(/\s+/g, ' ')).trim().slice(0, max);
  return out || undefined;
};

const pick = <T extends string>(v: unknown, allowed: readonly T[], fallback: T): T =>
  typeof v === 'string' && (allowed as readonly string[]).includes(v) ? (v as T) : fallback;

export function parseBody(body: string, contentType: string): Record<string, unknown> | null {
  try {
    if (contentType.includes('application/json')) {
      const parsed = JSON.parse(body) as unknown;
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? (parsed as Record<string, unknown>) : null;
    }
    if (contentType.includes('application/x-www-form-urlencoded')) return Object.fromEntries(new URLSearchParams(body));
  } catch {
    return null;
  }
  return null;
}

export function validate(input: Record<string, unknown>): Valid | Invalid {
  const email = clean(input.email, 254)?.toLowerCase();
  if (!email || !isEmail(email)) return { ok: false, error: 'email' };
  const ref = clean(input.ref, 20);
  const t = Number(input.t);
  return {
    ok: true,
    report: {
      email,
      domain: email.slice(email.lastIndexOf('@') + 1),
      lang: pick(input.lang, ['de', 'en'] as const, 'de'),
      name: clean(input.name, 120),
      company: clean(input.company, 160),
      phone: clean(input.phone, 40),
      type: pick(input.type, INCIDENT_TYPES, 'unknown'),
      ongoing: pick(input.ongoing, ['yes', 'no', 'unsure'] as const, 'unsure'),
      insurer: clean(input.insurer, 160),
      message: clean(input.message, 4000, true),
      source: clean(input.source, 40) ?? 'unknown',
      ref: ref && REF_PATTERN.test(ref) ? ref : undefined,
      elapsedMs: Number.isFinite(t) && t > 0 ? t : undefined,
      honeypot: Boolean(clean(input.website, 200)),
    },
  };
}

export const DOMAIN = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/;
export const isDomain = (v: string): boolean => v.length <= 253 && DOMAIN.test(v);
