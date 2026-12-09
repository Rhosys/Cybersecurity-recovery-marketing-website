/**
 * Renders the social preview images and raster icons into public/.
 * Run after changing the brand or the hero line: `npm run og`, then commit.
 * Uses the Playwright/Chromium that is installed on the machine.
 */
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { timeline } from '../src/data/timeline';
import { site, type Lang } from '../src/config/site';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const out = (p: string) => resolve(root, 'public', p);
const font = (f: string) => pathToFileURL(resolve(root, 'src/assets/fonts', f)).href;
// Playwright is installed on the machine, not in package.json: type only what is used.
interface Page {
  setViewportSize(s: { width: number; height: number }): Promise<void>;
  goto(url: string): Promise<unknown>;
  setContent(html: string): Promise<void>;
  evaluate<T>(fn: () => T): Promise<unknown>;
  screenshot(o: { path: string; omitBackground?: boolean; clip?: { x: number; y: number; width: number; height: number } }): Promise<unknown>;
}
const { chromium } = createRequire(import.meta.url)('playwright') as {
  chromium: { launch(): Promise<{ newPage(o: { deviceScaleFactor: number }): Promise<Page>; close(): Promise<void> }> };
};

const mark = readFileSync(resolve(root, 'src/components/logo-mark.svg'), 'utf8');
const wordmark = readFileSync(resolve(root, 'src/components/logo-wordmark.svg'), 'utf8');
const markPath = mark.match(/<path[^>]*\/>|<path[^>]*>[\s\S]*?<\/path>/)![0];

const C = { petrol: '#203946', sand: '#EFCF9C', onPetrol: '#E8EDEF', onPetrol2: '#A9BCC5', rule: '#35505D' };

/** The square mark on petrol: favicon, touch icon, organisation logo. */
const iconSvg = (size: number, radius: number) => {
  const w = size * 0.7;
  const s = w / 126;
  const h = 85 * s;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}"><rect width="${size}" height="${size}" rx="${radius}" fill="${C.petrol}"/><g transform="translate(${(size - w) / 2} ${(size - h) / 2}) scale(${s})" color="${C.sand}" fill="${C.sand}">${markPath}</g></svg>`;
};

/** Keep in step with the H1 in src/views/HomeView.astro. */
const headline: Record<Lang, string> = {
  de: 'Angegriffen? Wir stoppen den Angriff und bringen Sie zurück in den Betrieb.',
  en: 'Under attack? We stop it and get you running again.',
};
const foot: Record<Lang, string> = {
  de: 'Incident Response &amp; Wiederherstellung · 24/7 · ohne Retainer',
  en: 'Incident response &amp; recovery · 24/7 · no retainer',
};

const ogHtml = (lang: Lang) => `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:S;src:url(${font('ubuntu-sans-latin-wght-normal.woff2')}) format('woff2');font-weight:100 800}
@font-face{font-family:S;src:url(${font('ubuntu-sans-latin-ext-wght-normal.woff2')}) format('woff2');font-weight:100 800;unicode-range:U+0100-024F}
@font-face{font-family:M;src:url(${font('ubuntu-sans-mono-latin-wght-normal.woff2')}) format('woff2');font-weight:400 700}
*{margin:0;box-sizing:border-box}
body{width:1200px;height:630px;background:${C.petrol};color:${C.onPetrol};font-family:S;padding:64px 72px;display:grid;grid-template-columns:1fr 330px;grid-template-rows:auto 1fr auto;column-gap:56px}
.logo{grid-column:1/-1;color:${C.sand};height:40px}.logo svg{height:40px;width:auto}
h1{align-self:center;font-weight:620;font-size:70px;line-height:1.02;letter-spacing:-0.03em}
ol{list-style:none;align-self:center;border-top:1px solid ${C.rule};padding:0}
li{display:flex;gap:20px;padding:16px 0;border-bottom:1px solid ${C.rule};font-size:21px;line-height:1.3}
li b{font-family:M;font-weight:500;color:${C.sand};flex:none}
.foot{grid-column:1/-1;display:flex;justify-content:space-between;font-family:M;font-size:19px;color:${C.onPetrol2};border-top:1px solid ${C.rule};padding-top:22px}
</style></head><body>
<div class="logo">${wordmark.replace('<svg ', '<svg fill="currentColor" ')}</div>
<h1>${headline[lang]}</h1>
<ol>${timeline[lang].slice(0, 3).map((s) => `<li><b>${s.time}</b><span>${s.board}</span></li>`).join('')}</ol>
<div class="foot"><span>${site.url.replace('https://', '')}</span><span>${foot[lang]}</span></div>
</body></html>`;

const tmp = resolve(root, 'node_modules/.cache/og');
mkdirSync(tmp, { recursive: true });
mkdirSync(out('og'), { recursive: true });
mkdirSync(out('brand'), { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ deviceScaleFactor: 1 });

for (const lang of site.languages) {
  const file = resolve(tmp, `og-${lang}.html`);
  writeFileSync(file, ogHtml(lang));
  await page.setViewportSize({ width: 1200, height: 630 });
  await page.goto(pathToFileURL(file).href);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: out(`og/${lang}.png`) });
}

writeFileSync(out('favicon.svg'), iconSvg(64, 12));
for (const [name, size, radius] of [
  ['favicon-32.png', 32, 6],
  ['apple-touch-icon.png', 180, 0],
  ['brand/rhosys-logo.png', 512, 0],
] as const) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(`<html><body style="margin:0">${iconSvg(size, radius)}</body></html>`);
  await page.screenshot({ path: out(name), omitBackground: true, clip: { x: 0, y: 0, width: size, height: size } });
}

await browser.close();
console.log('og + icons written to public/');
