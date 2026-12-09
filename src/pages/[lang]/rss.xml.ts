import rss from '@astrojs/rss';
import type { APIRoute, GetStaticPaths } from 'astro';
import { site, type Lang } from '../../config/site';
import { articlePath } from '../../i18n/routes';
import { publishedArticles } from '../../lib/articles';

export const getStaticPaths = (() => [{ params: { lang: 'de' } }, { params: { lang: 'en' } }]) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ params }) => {
  const lang = params.lang as Lang;
  const list = await publishedArticles(lang);
  return rss({
    title: lang === 'de' ? `${site.brand} Recovery – Artikel` : `${site.brand} Recovery – Articles`,
    description:
      lang === 'de'
        ? 'Incident Response und Wiederherstellung nach Cyberangriffen in der Schweiz.'
        : 'Incident response and recovery after cyberattacks in Switzerland.',
    site: site.url,
    customData: `<language>${lang === 'de' ? 'de-ch' : 'en'}</language>`,
    items: list.map((a) => ({
      title: a.data.title,
      description: a.data.description,
      pubDate: a.data.published,
      link: `${site.url}${articlePath(a.data.slug, lang)}`,
    })),
  });
};
