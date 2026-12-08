import type { APIRoute } from 'astro';
import { site } from '../config/site';
import { hreflang } from '../i18n/routes';
import { indexedUrls, abs } from '../lib/urls';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

export const GET: APIRoute = async () => {
  const urls = await indexedUrls();
  const body = urls
    .map((u) => {
      const alts = site.languages
        .filter((l) => u.alternates[l])
        .map((l) => `    <xhtml:link rel="alternate" hreflang="${hreflang[l]}" href="${esc(abs(u.alternates[l]!))}"/>`);
      if (u.alternates.de && u.alternates.en) alts.push(`    <xhtml:link rel="alternate" hreflang="x-default" href="${esc(abs('/'))}"/>`);
      const lastmod = u.lastmod ? `\n    <lastmod>${u.lastmod.toISOString().slice(0, 10)}</lastmod>` : '';
      return `  <url>\n    <loc>${esc(abs(u.path))}</loc>${lastmod}\n${alts.join('\n')}\n  </url>`;
    })
    .join('\n');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
  <url>
    <loc>${esc(abs('/'))}</loc>
  </url>
${body}
</urlset>
`;
  return new Response(xml, { headers: { 'content-type': 'application/xml; charset=utf-8' } });
};
