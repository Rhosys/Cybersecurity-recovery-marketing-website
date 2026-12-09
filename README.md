# Rhosys Recovery: website

Bilingual (DE/EN) marketing site for Rhosys incident response and recovery.
Static Astro build on S3 + CloudFront, one Lambda for the incident form.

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
npm run check      # astro check + vitest (API, CloudFront function)
npm run build      # dist/ + scripts/verify-dist.ts
npm run build:api  # api/dist/index.mjs
npm run og         # re-render public/og/*.png and icons (needs Playwright locally)
```

`npm run build` fails if any page has an inline script or style (the CSP is
`script-src 'self'; style-src 'self'`), loads anything from a third party,
links to a missing page, or breaks an hreflang pair.

## Where things live

| What | Where |
| --- | --- |
| Business facts (address, UID, emails, 30-minute promise) | `src/config/site.ts` |
| URLs in both languages | `src/i18n/routes.ts` |
| Statistics, each with its source | `src/data/stats.ts` |
| Incident types, timetable, first-hour checklist | `src/data/` |
| Articles | `src/content/articles/{de,en}/*.md` (pair translations with the same `key`) |
| SEO: sitemap, robots, llms.txt, llms-full.txt, RSS, security.txt | `src/pages/*.ts` |
| Incident API | `api/src/` (tests in `api/test/`) |
| Infrastructure | `deploy/*.tf` (OpenTofu) |

## Language

`/` sends visitors to `/de/` or `/en/`: a language chosen in the footer
(🌐, stored in `localStorage`) wins, then the browser's languages, then English.
Every page links its translation with `hreflang`; crawlers are never redirected.

## Incident form

1. Browser: one required field (email), syntax check, typo hint (`gmial.com`),
   live MX lookup via `GET /api/email-check`.
2. `POST /api/incident` (works without JavaScript, too):
   - domain without MX → rejected; DNS trouble → accepted and flagged;
   - alert to Discord (webhook URL in SSM, never in the browser or repo);
   - copy to the incident mailbox and acknowledgement with case number
     `RX-YYMMDD-XXXX` and the first-hour checklist (Amazon SES);
   - honeypot and timing check, per-IP limit, reserved concurrency 10.
3. If Discord and the mail copy both fail, the visitor is told to email the
   desk directly. Nothing is stored; logs carry no personal data.

## Deploy

Push to `main` runs `.github/workflows/deploy.yml`: check, build, `tofu apply`,
publish with aws-architect (prefix `v1`, as for the Gitzi sites), invalidate.

One-time setup:

1. **AWS role for GitHub OIDC** with rights for the resources in `deploy/` and
   the state bucket; set its ARN as the repository variable `AWS_ROLE_ARN`.
2. **SES:** `rhosys.ch` verified as an identity in `eu-central-1`, out of the
   sandbox (otherwise acknowledgements only reach verified addresses).
3. **Discord webhook:** repository secret `DISCORD_WEBHOOK_URL` (Settings →
   Secrets and variables → Actions). The deploy passes it to Tofu, which stores
   it in SSM Parameter Store for the Lambda. Never commit it: the repository is
   public and anyone with the URL can post to the channel.
   Optional: `discord_role_id` in `deploy/variables.tf` to ping a role.
4. Route 53 zone `rhosys.ch` exists in the account (certificate and DNS are created).

## Before launch

- Confirm every value in `src/config/site.ts` (30-minute call-back, 24/7, no
  retainer, fixed rates, mailboxes, phone number if one should be shown).
- Have counsel review `/de/datenschutz/` (data flow: AWS Zurich, Discord USA,
  SES Frankfurt) and the reporting-duty article.
