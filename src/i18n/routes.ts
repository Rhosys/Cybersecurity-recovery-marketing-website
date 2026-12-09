import type { Lang } from '../config/site';

/**
 * Single source of truth for every localized URL. German slugs are German,
 * English slugs are English; hreflang pairs, the sitemap, the language switch
 * and llms.txt are all derived from here.
 */
export const pages = {
  home: { de: '/de/', en: '/en/' },
  emergency: { de: '/de/notfall/', en: '/en/emergency/' },
  insurers: { de: '/de/versicherer/', en: '/en/insurers/' },
  incidents: { de: '/de/vorfaelle/', en: '/en/incidents/' },
  kit: { de: '/de/notfallkoffer/', en: '/en/emergency-kit/' },
  vulnerabilities: { de: '/de/schwachstellen/', en: '/en/vulnerabilities/' },
  articles: { de: '/de/blog/', en: '/en/blog/' },
  imprint: { de: '/de/impressum/', en: '/en/imprint/' },
  privacy: { de: '/de/datenschutz/', en: '/en/privacy/' },
} as const satisfies Record<string, Record<Lang, string>>;

export type PageKey = keyof typeof pages;

export const path = (key: PageKey, lang: Lang): string => pages[key][lang];

export const incidentPath = (slug: string, lang: Lang): string => `${pages.incidents[lang]}${slug}/`;

export const articlePath = (slug: string, lang: Lang): string => `${pages.articles[lang]}${slug}/`;

export const advisoryPath = (slug: string, lang: Lang): string => `${pages.vulnerabilities[lang]}${slug}/`;

export type Alternates = Partial<Record<Lang, string>>;

export const otherLang = (lang: Lang): Lang => (lang === 'de' ? 'en' : 'de');

/** BCP 47 tags: German copy follows Swiss conventions. */
export const htmlLang: Record<Lang, string> = { de: 'de-CH', en: 'en' };
export const ogLocale: Record<Lang, string> = { de: 'de_CH', en: 'en_GB' };
/** hreflang uses "de" (not "de-CH") so German pages also serve Germany and Austria. */
export const hreflang: Record<Lang, string> = { de: 'de', en: 'en' };
