/**
 * Content Security Policy, delivered as <meta http-equiv> because the site is
 * plain files in a bucket. Only our own scripts, styles and fonts; the browser
 * may talk to the Discord webhook and the DNS resolver, nothing else.
 * Production builds only: the dev server injects inline styles.
 */
import { site } from './site';

const origin = (u: string) => new URL(u).origin;

export const csp = [
  "default-src 'none'",
  "script-src 'self'",
  "style-src 'self'",
  "img-src 'self' data:",
  "font-src 'self'",
  `connect-src ${origin(site.intake.discordWebhook)} ${origin(site.intake.dnsResolver)}`,
  'form-action mailto:',
  "base-uri 'none'",
  "manifest-src 'self'",
  'upgrade-insecure-requests',
].join('; ');
