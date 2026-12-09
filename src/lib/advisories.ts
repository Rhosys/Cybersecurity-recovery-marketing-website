import { getCollection, type CollectionEntry } from 'astro:content';
import type { Lang } from '../config/site';
import { advisoryPath, type Alternates } from '../i18n/routes';
import { byCriticality } from '../data/advisories';

export type Advisory = CollectionEntry<'advisories'>;

/** Most critical first: exploited, then CVSS, then newest. */
export const allAdvisories = async (lang?: Lang): Promise<Advisory[]> =>
  (await getCollection('advisories', (a) => !lang || a.data.lang === lang)).sort((a, b) => byCriticality(a.data, b.data));

export const advisoryAlternates = async (a: Advisory): Promise<Alternates> => {
  const all = await getCollection('advisories', (x) => x.data.key === a.data.key);
  return Object.fromEntries(all.map((x) => [x.data.lang, advisoryPath(x.data.slug, x.data.lang)]));
};
