/**
 * GitHub Pages preview only. Pages serves the site under /<repo>/, while the
 * build links from the domain root. Prefix every root-relative link with that
 * path and keep search engines out of the preview.
 *   npx tsx scripts/pages-base.ts /<repo>
 */
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const base = (process.argv[2] ?? '').replace(/\/$/, '');
if (!base.startsWith('/')) {
  console.error('Usage: tsx scripts/pages-base.ts /<base-path>');
  process.exit(1);
}

const walk = (dir: string): string[] =>
  readdirSync(dir).flatMap((n) => (statSync(join(dir, n)).isDirectory() ? walk(join(dir, n)) : [join(dir, n)]));

// Root-relative references the site produces: pages, assets, scripts, feeds.
const ROOTS = /(["'(=])\/(de\/|en\/|_astro\/|js\/|og\/|brand\/|favicon|apple-touch-icon|llms|sitemap|robots|\.well-known\/|404\.html)/g;

let files = 0;
for (const f of walk('dist')) {
  if (!/\.(html|css|js|json)$/.test(f)) continue;
  let s = readFileSync(f, 'utf8');
  const before = s;
  s = s.replace(ROOTS, `$1${base}/$2`).replace(/(href=)"\/"/g, `$1"${base}/"`);
  if (f.endsWith('.html')) s = s.replace('<head>', '<head><meta name="robots" content="noindex, nofollow">');
  if (s !== before) {
    writeFileSync(f, s);
    files++;
  }
}
console.log(`pages-base: ${files} files rewritten for ${base}/`);
