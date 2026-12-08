import { getCollection, type CollectionEntry } from 'astro:content';
import type { Lang } from '../config/site';
import { articlePath, type Alternates } from '../i18n/routes';

export type Article = CollectionEntry<'articles'>;

export const publishedArticles = async (lang?: Lang): Promise<Article[]> =>
  (await getCollection('articles', (a) => !a.data.draft && (!lang || a.data.lang === lang))).sort(
    (a, b) => b.data.published.getTime() - a.data.published.getTime(),
  );

export const articleAlternates = async (a: Article): Promise<Alternates> => {
  const all = await getCollection('articles', (x) => x.data.key === a.data.key && !x.data.draft);
  return Object.fromEntries(all.map((x) => [x.data.lang, articlePath(x.data.slug, x.data.lang)]));
};

export const readingMinutes = (body = ''): number => Math.max(1, Math.round(body.split(/\s+/).filter(Boolean).length / 200));
