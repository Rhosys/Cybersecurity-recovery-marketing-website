import type { Lang } from '../config/site';

export type Industry = 'all' | 'industry' | 'health' | 'finance' | 'public' | 'retail' | 'energy';

export const industries: Record<Industry, Record<Lang, string>> = {
  all: { de: 'Alle Branchen', en: 'All sectors' },
  industry: { de: 'Industrie', en: 'Manufacturing' },
  health: { de: 'Gesundheit', en: 'Healthcare' },
  finance: { de: 'Finanz', en: 'Finance' },
  public: { de: 'Verwaltung', en: 'Public sector' },
  retail: { de: 'Handel', en: 'Retail' },
  energy: { de: 'Energie', en: 'Energy' },
};

export const severity = (cvss: number, lang: Lang): string =>
  cvss >= 9 ? (lang === 'de' ? 'Kritisch' : 'Critical') : cvss >= 7 ? (lang === 'de' ? 'Hoch' : 'High') : lang === 'de' ? 'Mittel' : 'Medium';

/** Order for "by criticality": exploited first, then CVSS, then newest. */
export const byCriticality = (a: { exploited: boolean; cvss: number; disclosed: Date }, b: typeof a) =>
  Number(b.exploited) - Number(a.exploited) || b.cvss - a.cvss || b.disclosed.getTime() - a.disclosed.getTime();

export const nvd = (cve: string) => `https://nvd.nist.gov/vuln/detail/${cve}`;
