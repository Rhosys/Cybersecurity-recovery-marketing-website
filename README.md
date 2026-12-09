# Rhosys Recovery: website

Bilingual (DE/EN) marketing site for Rhosys incident response and recovery.
A fully static Astro build: plain files in an S3 bucket. No server, no API.

- **Product and copy rules:** [PRODUCT.md](PRODUCT.md)
- **Design system ("Fahrplan"):** [DESIGN.md](DESIGN.md), [DIRECTION.md](DIRECTION.md)

## Why Astro

Zero JavaScript by default, real HTML per URL (SEO and AI crawlers read the
content without running scripts), content collections for articles, and
localized slugs (`/de/notfall/` ↔ `/en/emergency/`). VitePress is built for
docs; Vue/Vite would ship a SPA runtime this site does not need.

## Develop

```sh
npm ci
npm run dev        # http://localhost:8080
npm run check      # astro check + vitest
npm run build      # dist/ + scripts/verify-dist.ts
npm run og         # re-render public/og/*.png and icons (needs Playwright locally)
```

`npm run build` fails if any page lacks the CSP meta tag, has an inline
script or style, loads anything from a third party, links to a missing page,
or breaks an hreflang pair.

## Where things live

| What | Where |
| --- | --- |
| Business facts (address, UID, emails, 30-minute promise), Discord webhook | `src/config/site.ts` |
| Content Security Policy (meta tag) | `src/config/csp.ts` |
| URLs in both languages | `src/i18n/routes.ts` |
| Statistics, each with its source | `src/data/stats.ts` |
| Incident types, timetable, first-hour checklist | `src/data/` |
| Articles | `src/content/articles/{de,en}/*.md` (pair translations with the same `key`) |
| Vulnerability advisories (list sorts by criticality/date, filters by sector) | `src/content/advisories/{de,en}/*.md` |
| Emergency kit: tools and per-incident checks | `src/data/kit.ts` |
| SEO: sitemap, robots, llms.txt, llms-full.txt, RSS, security.txt | `src/pages/*.ts` |
| Incident form logic (tested) | `src/scripts/report.ts`, `src/scripts/intake.ts` |

## Language

`/` sends visitors to `/de/` or `/en/`: a language chosen in the footer
(🌐, stored in `localStorage`) wins, then the browser's languages, then English.
Every page links its translation with `hreflang`; crawlers are never redirected.

## Incident form

Everything runs in the visitor's browser:

1. One required field (email): syntax check, typo hint (`gmial.com`), live MX
   lookup over DNS-over-HTTPS (Quad9, a Swiss foundation; only the domain is sent). A domain
   without mail is rejected; resolver trouble never blocks a report.
2. On submit the browser posts the report straight to the Discord webhook in
   `src/config/site.ts` and shows a case number `RX-YYMMDD-XXXX`. The desk
   replies by email.
3. Honeypot and timing check; if Discord fails, the visitor gets the desk's
   email address. Without JavaScript the form opens a pre-filled email.

Prototype only: Discord is a stand-in until the Swiss alerting destination
exists. The webhook URL is in the page source, so anyone can post to that
channel; if it is abused, create a new webhook and replace it.

## Publish

```sh
npm run build
SITE_BUCKET_NAME=… npx tsx scripts/deploy-website.ts publish [prefix]
```

Same aws-architect publish as the Gitzi sites. `/_astro/` files are immutable;
HTML and feeds get a short cache with stale-while-revalidate. Pages live at
`route/index.html`, and aws-architect also writes `route/` and `route` keys.

## Before launch

- Confirm every value in `src/config/site.ts` (30-minute call-back, 24/7, no
  retainer, fixed rates, mailboxes, phone number if one should be shown).
- **Replace the Discord webhook** (`src/config/site.ts`) with the Swiss alerting
  destination. The privacy page already describes the release: all data stays
  in Switzerland, no transfers abroad.
- Host the bucket in Zurich (`eu-central-2`).
- Have counsel review `/de/datenschutz/` and the reporting-duty article.
- If CloudFront adds its own Content-Security-Policy header, it must allow
  `connect-src https://discord.com https://dns.quad9.net`, or the form stops working.
