/**
 * Post-build checks on dist/. Fails the build when a page would break the CSP,
 * load anything from a third party, link to a page that does not exist, or
 * lose its translation pair.
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const DIST = 'dist';
const errors: string[] = [];
const fail = (file: string, msg: string) => errors.push(`${file}: ${msg}`);

const walk = (dir: string): string[] =>
  readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });

const files = walk(DIST);
const html = files.filter((f) => f.endsWith('.html'));
const site = (readFileSync(join(DIST, 'robots.txt'), 'utf8').match(/Sitemap: (https:\/\/[^/]+)/) ?? [])[1];
if (!site) fail('robots.txt', 'no Sitemap line');

/** Does a site path exist in dist? */
const exists = (p: string): boolean => {
  const clean = decodeURI(p.split(/[?#]/)[0]);
  const target = join(DIST, clean);
  return clean.endsWith('/') ? existsSync(join(target, 'index.html')) : existsSync(target) && statSync(target).isFile();
};

const attr = (tag: string, name: string) => tag.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1];
const tags = (src: string, name: string) => src.match(new RegExp(`<${name}\\b[^>]*>`, 'gi')) ?? [];

for (const file of html) {
  const rel = '/' + relative(DIST, file).replace(/index\.html$/, '');
  const src = readFileSync(file, 'utf8');

  // CSP: script-src 'self' and style-src 'self', no exceptions.
  for (const m of src.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    const type = attr(m[1], 'type');
    const isData = type === 'application/ld+json' || type === 'application/json';
    if (!attr(m[1], 'src') && !isData && m[2].trim()) fail(rel, 'inline script');
    if (type === 'application/ld+json') {
      try {
        JSON.parse(m[2]);
      } catch {
        fail(rel, 'invalid JSON-LD');
      }
    }
  }
  if (/<style\b/i.test(src)) fail(rel, 'inline <style>');
  if (!/<meta http-equiv="Content-Security-Policy" content="default-src 'none';/.test(src)) fail(rel, 'no CSP meta tag');
  if (/\sstyle="/i.test(src)) fail(rel, 'style attribute');
  if (/\son[a-z]+="/i.test(src)) fail(rel, 'inline event handler');

  // No third parties: scripts, styles, fonts, images and frames come from us.
  for (const t of [...tags(src, 'script'), ...tags(src, 'img'), ...tags(src, 'iframe')]) {
    const s = attr(t, 'src');
    if (s && /^(https?:)?\/\//.test(s)) fail(rel, `external resource ${s}`);
  }
  for (const t of tags(src, 'link')) {
    const relAttr = attr(t, 'rel') ?? '';
    const href = attr(t, 'href') ?? '';
    if (/stylesheet|preload|modulepreload|icon/.test(relAttr) && /^(https?:)?\/\//.test(href) && !href.startsWith(site ?? '#')) fail(rel, `external ${relAttr} ${href}`);
  }

  // Internal links resolve.
  for (const t of tags(src, 'a')) {
    const href = attr(t, 'href');
    if (href?.startsWith('/') && !href.startsWith('//') && !exists(href)) fail(rel, `broken link ${href}`);
  }

  if (rel === '/404.html') continue;
  if (!/<html lang="(de-CH|en)"/.test(src) && rel !== '/') fail(rel, 'html lang missing');
  if ((src.match(/<h1\b/g) ?? []).length !== 1) fail(rel, 'needs exactly one <h1>');
  const desc = src.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? '';
  if (desc.length < 50 || desc.length > 240) fail(rel, `meta description length ${desc.length}`);

  const noindex = /<meta name="robots" content="noindex/.test(src);
  const canonical = src.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
  if (!canonical) fail(rel, 'no canonical');
  else if (!noindex && canonical !== `${site}${rel}`) fail(rel, `canonical ${canonical} != ${site}${rel}`);

  // hreflang pairs exist and point back.
  if (rel !== '/' && !noindex) {
    const alts = [...src.matchAll(/<link rel="alternate" hreflang="(de|en)" href="([^"]+)"/g)].map((m) => [m[1], m[2].replace(site!, '')]);
    if (alts.length !== 2) fail(rel, `expected 2 hreflang links, found ${alts.length}`);
    for (const [lang, p] of alts) {
      if (!exists(p)) {
        fail(rel, `hreflang ${lang} → missing ${p}`);
        continue;
      }
      const other = readFileSync(join(DIST, p, 'index.html'), 'utf8');
      if (!other.includes(`href="${site}${rel}"`)) fail(rel, `hreflang ${lang} page ${p} does not link back`);
    }
  }
}

// Sitemap entries are real pages.
const sitemap = readFileSync(join(DIST, 'sitemap.xml'), 'utf8');
for (const m of sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)) {
  const p = m[1].replace(site!, '');
  if (!exists(p)) fail('sitemap.xml', `missing ${p}`);
}

for (const f of ['llms.txt', 'llms-full.txt', 'robots.txt', '.well-known/security.txt', 'de/rss.xml', 'en/rss.xml', 'og/de.png', 'og/en.png', 'favicon.svg', '404.html']) {
  if (!existsSync(join(DIST, f))) fail(f, 'missing');
}

// The privacy page promises that all data stays in Switzerland. The prototype
// still posts reports to Discord: say so on every build until it is replaced.
const offshore = files.filter((f) => f.endsWith('.js') && readFileSync(f, 'utf8').includes('discord.com/api/webhooks'));
if (offshore.length) {
  console.warn('verify-dist: WARNING prototype form posts to Discord (USA); the privacy page describes the Swiss release setup. Replace before launch.');
}

if (errors.length) {
  console.error(`verify-dist: ${errors.length} problem(s)\n` + errors.map((e) => `  ✗ ${e}`).join('\n'));
  process.exit(1);
}
console.log(`verify-dist: ${html.length} pages OK (CSP-clean, no third parties, links and hreflang pairs valid)`);
