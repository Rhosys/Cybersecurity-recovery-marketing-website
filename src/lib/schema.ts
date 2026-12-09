import { site, type Lang } from '../config/site';
import { path } from '../i18n/routes';

const orgId = `${site.url}/#org`;
const siteId = `${site.url}/#website`;
const abs = (p: string) => `${site.url}${p}`;

const services: Record<Lang, string[]> = {
  de: [
    'Incident Response',
    'Wiederherstellung nach Ransomware',
    'Business E-Mail Compromise',
    'IT-Forensik und Beweissicherung',
    'Wiederaufbau von Active Directory und Entra ID',
    'Meldepflichten BACS, EDÖB, FINMA',
    'Abwehr von KI-gestützten Angriffen und Deepfake-Betrug',
    'Sicherheit von KI-Systemen und KI-Agenten',
    'Migration auf Post-Quanten-Kryptografie (ML-KEM, ML-DSA)',
  ],
  en: [
    'Incident response',
    'Ransomware recovery',
    'Business email compromise',
    'Digital forensics and evidence preservation',
    'Active Directory and Entra ID rebuild',
    'Breach reporting to BACS, FDPIC, FINMA',
    'Defence against AI-driven attacks and deepfake fraud',
    'Security of AI systems and AI agents',
    'Migration to post-quantum cryptography (ML-KEM, ML-DSA)',
  ],
};

export const organization = (lang: Lang) => ({
  '@type': ['Organization', 'ProfessionalService'],
  '@id': orgId,
  name: site.company.legalName,
  alternateName: `${site.brand} Recovery`,
  url: abs(path('home', lang)),
  logo: abs('/brand/rhosys-logo.png'),
  image: abs(`/og/${lang}.png`),
  email: site.contact.desk,
  ...(site.contact.phone ? { telephone: site.contact.phone.e164 } : {}),
  identifier: { '@type': 'PropertyValue', propertyID: 'CH-UID', value: site.company.uid },
  address: {
    '@type': 'PostalAddress',
    streetAddress: site.company.street,
    postalCode: site.company.postalCode,
    addressLocality: site.company.city,
    addressRegion: site.company.region,
    addressCountry: site.company.country,
  },
  areaServed: ['CH', 'LI', 'DE', 'AT'].map((c) => ({ '@type': 'Country', name: c })),
  knowsLanguage: ['de', 'en'],
  knowsAbout: services[lang],
  sameAs: [site.company.website, site.proof.authress, site.proof.soc2],
  contactPoint: [
    {
      '@type': 'ContactPoint',
      contactType: lang === 'de' ? 'Notfall' : 'emergency',
      email: site.contact.desk,
      ...(site.contact.phone ? { telephone: site.contact.phone.e164 } : {}),
      availableLanguage: ['de', 'en'],
      areaServed: ['CH', 'LI', 'DE', 'AT'],
      ...(site.promises.always
        ? {
            hoursAvailable: {
              '@type': 'OpeningHoursSpecification',
              dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
              opens: '00:00',
              closes: '23:59',
            },
          }
        : {}),
    },
    {
      '@type': 'ContactPoint',
      contactType: lang === 'de' ? 'Versicherer und Partner' : 'insurers and partners',
      email: site.contact.partners,
      availableLanguage: ['de', 'en'],
    },
  ],
});

export const website = () => ({
  '@type': 'WebSite',
  '@id': siteId,
  url: site.url,
  name: `${site.brand} Recovery`,
  inLanguage: ['de-CH', 'en'],
  publisher: { '@id': orgId },
});

export const breadcrumbs = (items: { name: string; path: string }[]) => ({
  '@type': 'BreadcrumbList',
  itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: abs(it.path) })),
});

export const webPage = (opts: { lang: Lang; path: string; name: string; description: string; type?: string }) => ({
  '@type': opts.type ?? 'WebPage',
  '@id': `${abs(opts.path)}#page`,
  url: abs(opts.path),
  name: opts.name,
  description: opts.description,
  inLanguage: opts.lang === 'de' ? 'de-CH' : 'en',
  isPartOf: { '@id': siteId },
  about: { '@id': orgId },
});

export const faqPage = (lang: Lang, pagePath: string, faq: { q: string; a: string }[]) => ({
  '@type': 'FAQPage',
  '@id': `${abs(pagePath)}#faq`,
  inLanguage: lang === 'de' ? 'de-CH' : 'en',
  mainEntity: faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
});

export const article = (opts: {
  lang: Lang;
  path: string;
  title: string;
  description: string;
  published: Date;
  updated?: Date;
}) => ({
  '@type': 'Article',
  '@id': `${abs(opts.path)}#article`,
  headline: opts.title,
  description: opts.description,
  inLanguage: opts.lang === 'de' ? 'de-CH' : 'en',
  url: abs(opts.path),
  mainEntityOfPage: abs(opts.path),
  datePublished: opts.published.toISOString(),
  dateModified: (opts.updated ?? opts.published).toISOString(),
  image: abs(`/og/${opts.lang}.png`),
  author: { '@id': orgId },
  publisher: { '@id': orgId },
});

export const howTo = (opts: { lang: Lang; path: string; name: string; steps: string[] }) => ({
  '@type': 'HowTo',
  '@id': `${abs(opts.path)}#first-hour`,
  name: opts.name,
  inLanguage: opts.lang === 'de' ? 'de-CH' : 'en',
  step: opts.steps.map((s, i) => ({ '@type': 'HowToStep', position: i + 1, text: s })),
});
