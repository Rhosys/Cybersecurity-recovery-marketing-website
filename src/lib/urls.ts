/**
 * Every indexable URL with its translations. The sitemap, llms.txt and the
 * verify step read this, so a page cannot be published without its pair.
 */
import { site, type Lang } from '../config/site';
import { pages, incidentPath, articlePath, type Alternates, type PageKey } from '../i18n/routes';
import { incidents } from '../data/incidents';
import { publishedArticles, articleAlternates } from './articles';

export interface IndexedUrl {
  path: string;
  lang: Lang;
  alternates: Alternates;
  lastmod?: Date;
  kind: 'page' | 'incident' | 'article';
}

/** Pages that exist but are not for search engines. */
const notIndexed: PageKey[] = ['emergencySent'];

export const abs = (p: string) => `${site.url}${p}`;

export async function indexedUrls(): Promise<IndexedUrl[]> {
  const out: IndexedUrl[] = [];
  for (const key of Object.keys(pages) as PageKey[]) {
    if (notIndexed.includes(key)) continue;
    for (const lang of site.languages) out.push({ path: pages[key][lang], lang, alternates: pages[key], kind: 'page' });
  }
  for (const inc of incidents) {
    const alternates = { de: incidentPath(inc.de.slug, 'de'), en: incidentPath(inc.en.slug, 'en') };
    for (const lang of site.languages) out.push({ path: alternates[lang], lang, alternates, kind: 'incident' });
  }
  for (const a of await publishedArticles()) {
    out.push({
      path: articlePath(a.data.slug, a.data.lang),
      lang: a.data.lang,
      alternates: await articleAlternates(a),
      lastmod: a.data.updated ?? a.data.published,
      kind: 'article',
    });
  }
  return out;
}
