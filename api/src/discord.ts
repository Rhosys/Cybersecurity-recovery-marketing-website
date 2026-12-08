/**
 * The desk alert. User input is treated as hostile: markdown is escaped,
 * free text sits in a code block, and mentions are only ever the configured
 * role, never anything a visitor typed.
 */
import type { Report } from './validate';
import type { MxState } from './mx';

const TYPE_LABEL: Record<Report['type'], string> = {
  bec: 'Business email compromise',
  ransomware: 'Ransomware',
  'supply-chain': 'Supply chain',
  insider: 'Insider',
  unclear: 'Compromise, unclear objective',
  unknown: 'Unclear',
};
const ONGOING_LABEL: Record<Report['ongoing'], string> = { yes: 'YES, ongoing', no: 'no', unsure: 'unknown' };

export const escapeMarkdown = (s: string): string =>
  s.replace(/[\\`*_~|>#\-[\]()<@:]/g, (c) => `\\${c}`).replace(/\n/g, ' ');

const codeBlock = (s: string): string => '```\n' + s.replace(/`/g, 'ˋ').slice(0, 3500) + '\n```';

export interface AlertContext {
  ref: string;
  mx: MxState;
  supplement: boolean;
  roleId?: string;
  at: Date;
}

export function buildAlert(r: Report, ctx: AlertContext) {
  const field = (name: string, value: string | undefined, inline = true) =>
    value ? [{ name, value: escapeMarkdown(value).slice(0, 1000), inline }] : [];
  const urgent = r.ongoing === 'yes' || r.type === 'ransomware';
  const headline = `${ctx.supplement ? 'Update' : 'New incident'} ${ctx.ref}: ${TYPE_LABEL[r.type]}`;
  return {
    username: 'Rhosys Incident Desk',
    content: `${ctx.roleId ? `<@&${ctx.roleId}> ` : ''}${urgent ? '🔴' : '🟡'} **${headline}** · call back within the promised time`,
    allowed_mentions: ctx.roleId ? { parse: [], roles: [ctx.roleId] } : { parse: [] },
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

export async function postDiscord(webhookUrl: string, payload: unknown, fetchImpl: typeof fetch = fetch): Promise<void> {
  const res = await fetchImpl(webhookUrl, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(4000),
  });
  if (!res.ok) throw new Error(`discord ${res.status}`);
}
