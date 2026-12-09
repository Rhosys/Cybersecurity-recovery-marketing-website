/**
 * Text for llms.txt and llms-full.txt. Facts come from the same modules as
 * the pages, so an answer engine reads exactly what a visitor reads.
 */
import { site, type Lang } from '../config/site';
import { path, incidentPath, articlePath, advisoryPath } from '../i18n/routes';
import { incidents } from '../data/incidents';
import { timeline } from '../data/timeline';
import { firstHour } from '../data/firstHour';
import { reportsPerYear, mandatoryReports2025, exploitedBeforeDisclosure, sources } from '../data/stats';
import { publishedArticles } from './articles';
import { allAdvisories } from './advisories';
import { abs } from './urls';

const rm = site.promises.responseMinutes;
const c = site.company;

export const summary = `Rhosys Recovery is the incident response and recovery service of ${c.legalName} (${c.city}, Switzerland, UID ${c.uid}). It takes over cyber incidents for companies in Switzerland and the DACH region: a case number and a reply by email immediately, a responder call-back within ${rm} minutes, 24/7, no retainer or prior contract required. Forensics is preserved for insurers and authorities but runs in parallel and never blocks recovery.`;

export const facts = [
  `Report an incident: ${abs(path('emergency', 'en'))} (German: ${abs(path('emergency', 'de'))}) or email ${site.contact.desk}. Only an email address is required.`,
  `Case number shown immediately on submitting; the team is alerted at the same moment and replies by email immediately, with first-hour instructions.`,
  `Call-back by a responder (not a call centre): within ${rm} minutes, 24/7.`,
  `No retainer needed. Rates are agreed in writing before work starts.`,
  `Languages: German and English. Area: Switzerland, Liechtenstein, Germany, Austria; remote first, on site by arrangement.`,
  `Insurers, brokers and partners: ${site.contact.partners}. First report within 24 hours, daily status reports, claims-grade documentation, final report with root cause.`,
  `Incident types handled: business email compromise, ransomware, supply-chain attacks, insider threats, compromise without a clear objective.`,
  `Focus: recovery first (identity rebuild, clean restore), AI-driven attacks (deepfake fraud, AI phishing, prompt injection, over-privileged AI agents) and the move to post-quantum cryptography (ML-KEM for TLS/VPN/SSH, ML-DSA for signatures, access keys and JWTs; NIST FIPS 203/204).`,
];

export async function llmsTxt(): Promise<string> {
  const articles = await publishedArticles();
  const advisories = await allAdvisories();
  const byLang = (lang: Lang) => articles.filter((a) => a.data.lang === lang);
  const lines = [
    `# ${site.brand} Recovery`,
    '',
    `> ${summary}`,
    '',
    ...facts.map((f) => `- ${f}`),
    '',
    'The site is bilingual. German pages use Swiss conventions and are the primary version for Switzerland.',
    '',
    '## Report an incident',
    '',
    `- [Report an incident](${abs(path('emergency', 'en'))}): One required field (email). Case number and reply by email immediately.`,
    `- [Notfall melden](${abs(path('emergency', 'de'))}): Dasselbe auf Deutsch.`,
    '',
    '## Incident types',
    '',
    ...incidents.flatMap((i) => [
      `- [${i.en.name}](${abs(incidentPath(i.en.slug, 'en'))}): ${i.en.short} First move: ${i.en.firstMove}`,
      `- [${i.de.name} (DE)](${abs(incidentPath(i.de.slug, 'de'))}): ${i.de.short}`,
    ]),
    '',
    '## Emergency kit',
    '',
    `- [Emergency kit](${abs(path('kit', 'en'))}): Free tools to detect attackers and check infrastructure (Active Directory, Microsoft 365, endpoints, perimeter, email, backups, post-quantum readiness), plus first steps per incident type.`,
    `- [Notfallkoffer](${abs(path('kit', 'de'))}): Dasselbe auf Deutsch.`,
    '',
    '## Critical vulnerabilities',
    '',
    `- [Critical vulnerabilities for Swiss companies](${abs(path('vulnerabilities', 'en'))}): Actively exploited vulnerabilities, sortable by criticality and date, filterable by sector.`,
    ...advisories.filter((a) => a.data.lang === 'en').map((a) => `- [${a.data.title}](${abs(advisoryPath(a.data.slug, 'en'))}): CVSS ${a.data.cvss}${a.data.exploited ? ', actively exploited' : ''}. ${a.data.description}`),
    '',
    '## For insurers and brokers',
    '',
    `- [For insurers](${abs(path('insurers', 'en'))}): What insurers receive when routing a cyber claim to us: 24/7 acceptance without retainer, first report within 24 hours, daily reports, chain of custody, fixed rates.`,
    `- [Für Versicherer](${abs(path('insurers', 'de'))}): Dasselbe auf Deutsch.`,
    '',
    '## Articles',
    '',
    ...byLang('en').map((a) => `- [${a.data.title}](${abs(articlePath(a.data.slug, 'en'))}): ${a.data.description}`),
    ...byLang('de').map((a) => `- [${a.data.title}](${abs(articlePath(a.data.slug, 'de'))}): ${a.data.description}`),
    '',
    '## Optional',
    '',
    `- [Full text for language models](${abs('/llms-full.txt')}): All of the above with complete page and article text.`,
    `- [Imprint](${abs(path('imprint', 'en'))}): Company details.`,
    `- [Privacy](${abs(path('privacy', 'en'))}): No cookies, no tracking; what an incident report involves.`,
    `- [Company](${c.website}): Rhosys AG.`,
    '',
  ];
  return lines.join('\n');
}

const md = (s: string) => s.trim();

export async function llmsFullTxt(): Promise<string> {
  const articles = await publishedArticles();
  const out: string[] = [await llmsTxt(), '---', ''];

  out.push('# Recovery timetable', '');
  for (const s of timeline.en) out.push(`- **${s.time} ${s.title}.** ${s.body} You get: ${s.out}.`);
  out.push('', `## ${firstHour.en.title}`, '', ...firstHour.en.steps.map((s, i) => `${i + 1}. ${s}`), '');
  out.push(`## ${firstHour.de.title}`, '', ...firstHour.de.steps.map((s, i) => `${i + 1}. ${s}`), '');

  out.push('# Situation in Switzerland (with sources)', '');
  out.push(
    `- Voluntary cyber incident reports to the Swiss federal cyber office (NCSC, since 2024 BACS) per year: ${reportsPerYear
      .map((r) => `${r.year}: ${r.value}`)
      .join(', ')}. Sources: ${[...new Set(reportsPerYear.map((r) => r.source.url))].join(', ')}`,
    `- Mandatory reports from critical-infrastructure operators in 2025, the first year of the 24-hour duty: ${mandatoryReports2025.value}. Source: ${mandatoryReports2025.source.url}`,
    `- ${exploitedBeforeDisclosure.exact}% of ${exploitedBeforeDisclosure.of} vulnerabilities known to be exploited in ${exploitedBeforeDisclosure.year} had evidence of exploitation on or before CVE publication. Source: ${exploitedBeforeDisclosure.source.url}`,
    `- Reporting duty for critical infrastructure since 1 April 2025: ${sources.bacsDuty.url}`,
    '',
  );

  for (const lang of site.languages) {
    out.push(lang === 'en' ? '# Incident types' : '# Vorfälle (Deutsch)', '');
    for (const i of incidents) {
      const t = i[lang];
      out.push(`## ${t.title}`, '', `URL: ${abs(incidentPath(t.slug, lang))}`, '', t.lead, '');
      out.push(lang === 'en' ? '### Signs' : '### Anzeichen', ...t.signs.map((s) => `- ${s}`), '');
      out.push(lang === 'en' ? '### Do now' : '### Jetzt sofort', ...t.now.map((s, n) => `${n + 1}. ${s}`), '');
      out.push(lang === 'en' ? '### Do not' : '### Bitte nicht', ...t.dont.map((s) => `- ${s}`), '');
      out.push(lang === 'en' ? '### How we recover' : '### Wie wir wiederherstellen', ...t.recovery.map((s, n) => `${n + 1}. **${s.title}.** ${s.body}`), '');
      out.push(lang === 'en' ? '### For your insurer' : '### Für Ihre Versicherung', ...t.insurer.map((s) => `- ${s}`), '');
      out.push('### FAQ', ...t.faq.flatMap((f) => [`**${f.q}**`, f.a, '']), '');
    }
  }

  out.push('# Articles', '');
  for (const a of articles) {
    out.push(`## ${a.data.title}`, '', `URL: ${abs(articlePath(a.data.slug, a.data.lang))}`, `Published: ${a.data.published.toISOString().slice(0, 10)}`, '', md(a.body ?? ''), '');
  }
  return out.join('\n');
}
