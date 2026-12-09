/**
 * Everything the incident form needs, without a server: address checks, the
 * MX lookup over DNS-over-HTTPS, the case number and the Discord message.
 * Pure functions; unit-tested in report.test.ts.
 */

export type Lang = 'de' | 'en';
export type MxState = 'ok' | 'none' | 'unknown';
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
  ongoing: 'yes' | 'no' | 'unsure';
  insurer?: string;
  message?: string;
  source: string;
}

const EMAIL = /^[^\s@"<>()[\],;:]+@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/i;
const DOMAIN = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/;

export const isEmail = (v: string): boolean => v.length <= 254 && EMAIL.test(v);
export const isDomain = (v: string): boolean => v.length <= 253 && DOMAIN.test(v);

/** Mail domains common in Switzerland and Germany, for "did you mean". */
const COMMON = [
  'gmail.com', 'outlook.com', 'hotmail.com', 'icloud.com', 'yahoo.com', 'protonmail.com', 'proton.me',
  'bluewin.ch', 'gmx.ch', 'gmx.net', 'gmx.de', 'hispeed.ch', 'sunrise.ch', 'swissonline.ch',
  'web.de', 't-online.de',
];

const distance = (a: string, b: string): number => {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array<number>(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
};

export const suggestDomain = (domain: string): string | null => {
  if (COMMON.includes(domain)) return null;
  let best: string | null = null;
  let bestD = 3;
  for (const c of COMMON) {
    const dd = distance(domain, c);
    if (dd > 0 && dd < bestD) {
      best = c;
      bestD = dd;
    }
  }
  return best;
};

interface DohResponse {
  Status: number;
  Answer?: { type: number; data: string }[];
}

/**
 * Can this domain receive email? Asks a public DNS-over-HTTPS resolver.
 * - 'none': the domain does not exist, publishes a null MX (RFC 7505), or has neither MX nor address.
 * - 'ok': at least one usable MX.
 * - 'unknown': resolver trouble, or no MX but an address (implicit MX). Never block a report on this.
 */
export async function checkMx(domain: string, resolver: string, fetchImpl: typeof fetch = fetch, timeoutMs = 3000): Promise<MxState> {
  if (!isDomain(domain)) return 'none';
  const query = async (type: 'MX' | 'A'): Promise<DohResponse> => {
    const res = await fetchImpl(`${resolver}?name=${encodeURIComponent(domain)}&type=${type}`, {
      headers: { accept: 'application/dns-json' },
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (!res.ok) throw new Error(String(res.status));
    return (await res.json()) as DohResponse;
  };
  try {
    const mx = await query('MX');
    if (mx.Status === 3) return 'none'; // NXDOMAIN
    if (mx.Status !== 0) return 'unknown'; // SERVFAIL and friends
    const hosts = (mx.Answer ?? []).filter((a) => a.type === 15).map((a) => a.data.trim().split(/\s+/)[1] ?? '');
    if (hosts.some((h) => h && h !== '.')) return 'ok';
    if (hosts.length) return 'none';
    const a = await query('A');
    return a.Status === 0 && (a.Answer ?? []).some((x) => x.type === 1) ? 'unknown' : 'none';
  } catch {
    return 'unknown';
  }
}

/** No 0/O, 1/I/L: case numbers get read out over the phone. */
const ALPHABET = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
export const REF_PATTERN = /^RX-\d{6}-[2-9A-HJKMNP-Z]{4}$/;

const randomIndex = (max: number) => crypto.getRandomValues(new Uint32Array(1))[0] % max;

/** RX-YYMMDD-XXXX, date in Zurich time so it matches what the caller sees. */
export function newRef(now: Date = new Date(), rand: (max: number) => number = randomIndex): string {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Zurich', year: '2-digit', month: '2-digit', day: '2-digit' })
      .formatToParts(now)
      .map((x) => [x.type, x.value]),
  );
  const suffix = Array.from({ length: 4 }, () => ALPHABET[rand(ALPHABET.length)]).join('');
  return `RX-${p.year}${p.month}${p.day}-${suffix}`;
}

const clean = (v: unknown, max: number, multiline = false): string | undefined => {
  if (typeof v !== 'string') return undefined;
  const stripped = v.normalize('NFC').replace(multiline ? /[\u0000-\u0008\u000B-\u001F\u007F]/g : /[\u0000-\u001F\u007F]/g, '');
  const out = (multiline ? stripped.replace(/\r\n?/g, '\n') : stripped.replace(/\s+/g, ' ')).trim().slice(0, max);
  return out || undefined;
};
const pick = <T extends string>(v: unknown, allowed: readonly T[], fallback: T): T =>
  typeof v === 'string' && (allowed as readonly string[]).includes(v) ? (v as T) : fallback;

/** Form fields → report. Null when the email is not usable. */
export function toReport(input: Record<string, unknown>): Report | null {
  const email = clean(input.email, 254)?.toLowerCase();
  if (!email || !isEmail(email)) return null;
  return {
    email,
    domain: email.slice(email.lastIndexOf('@') + 1),
    lang: pick(input.lang, ['de', 'en'] as const, 'de'),
    name: clean(input.name, 120),
    company: clean(input.company, 160),
    phone: clean(input.phone, 40),
    type: pick(input.type, INCIDENT_TYPES, 'unknown'),
    ongoing: pick(input.ongoing, ['yes', 'no', 'unsure'] as const, 'unsure'),
    insurer: clean(input.insurer, 160),
    message: clean(input.message, 3500, true),
    source: clean(input.source, 40) ?? 'unknown',
  };
}

const TYPE_LABEL: Record<IncidentType, string> = {
  bec: 'Business email compromise',
  ransomware: 'Ransomware',
  'supply-chain': 'Supply chain',
  insider: 'Insider',
  unclear: 'Compromise, unclear objective',
  unknown: 'Unclear',
};
const ONGOING_LABEL: Record<Report['ongoing'], string> = { yes: 'YES, ongoing', no: 'no', unsure: 'unknown' };

/** Visitor text is hostile: escape markdown, never allow mentions or links to render. */
export const escapeMarkdown = (s: string): string => s.replace(/[\\`*_~|>#\-[\]()<@:]/g, (c) => `\\${c}`).replace(/\n/g, ' ');
const codeBlock = (s: string): string => '```\n' + s.replace(/`/g, 'ˋ') + '\n```';

export function buildAlert(r: Report, ctx: { ref: string; mx: MxState; supplement: boolean; at: Date }) {
  const field = (name: string, value: string | undefined, inline = true) =>
    value ? [{ name, value: escapeMarkdown(value).slice(0, 1000), inline }] : [];
  const urgent = r.ongoing === 'yes' || r.type === 'ransomware';
  const headline = `${ctx.supplement ? 'Update' : 'New incident'} ${ctx.ref}: ${TYPE_LABEL[r.type]}`;
  return {
    username: 'Rhosys Incident Desk',
    content: `${urgent ? '🔴' : '🟡'} **${headline}** · reply by email now, call back within the promised time`,
    allowed_mentions: { parse: [] as string[] },
    embeds: [
      {
        title: headline,
        color: urgent ? 0xb3361f : 0x203946,
        description: r.message ? codeBlock(r.message) : undefined,
        fields: [
          ...field('Email', r.email),
          { name: 'Mail domain', value: ctx.mx === 'ok' ? 'MX ok' : ctx.mx === 'unknown' ? '⚠️ MX not verified' : '⚠️ no MX', inline: true },
          { name: 'Attack ongoing', value: ONGOING_LABEL[r.ongoing], inline: true },
          ...field('Name', r.name),
          ...field('Company', r.company),
          ...field('Phone', r.phone),
          ...field('Insurer', r.insurer, false),
          { name: 'Language · form', value: `${r.lang} · ${escapeMarkdown(r.source)}`, inline: true },
        ],
        timestamp: ctx.at.toISOString(),
      },
    ],
  };
}
