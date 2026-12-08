import { describe, expect, it } from 'vitest';
import { buildAlert, escapeMarkdown } from '../src/discord';
import { validate, type Report } from '../src/validate';

const report = (over: Record<string, unknown> = {}): Report => {
  const v = validate({ email: 'it@firma.ch', type: 'ransomware', ongoing: 'yes', ...over });
  if (!v.ok) throw new Error('invalid');
  return v.report;
};
const ctx = { ref: 'RX-261208-K7QM', mx: 'ok' as const, supplement: false, at: new Date('2026-12-08T10:00:00Z') };

describe('buildAlert', () => {
  it('never lets visitor text mention anyone', () => {
    const a = buildAlert(report({ name: '@everyone', message: '@here <@&123> ping' }), ctx);
    expect(a.allowed_mentions).toEqual({ parse: [] });
    expect(JSON.stringify(a.embeds)).not.toContain('"@everyone"');
  });

  it('mentions only the configured role', () => {
    const a = buildAlert(report(), { ...ctx, roleId: '42' });
    expect(a.allowed_mentions).toEqual({ parse: [], roles: ['42'] });
    expect(a.content.startsWith('<@&42>')).toBe(true);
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

  it('flags an unverified mail domain', () => {
    const f = buildAlert(report(), { ...ctx, mx: 'unknown' }).embeds[0].fields.find((x) => x.name === 'Mail domain')!;
    expect(f.value).toContain('not verified');
  });
});
