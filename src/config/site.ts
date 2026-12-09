/**
 * Every business fact the site states lives here, so it can be confirmed in
 * one place before launch. Copy reads these values; it never hard-codes them.
 * See PRODUCT.md › "Binding promises".
 */
export const site = {
  /**
   * Canonical origin. Astro passes SITE (from SITE_URL, see astro.config.mjs);
   * scripts and the API, which run outside Astro, read SITE_URL directly.
   */
  url: (
    import.meta.env?.SITE ??
    (typeof process !== 'undefined' ? process.env.SITE_URL : undefined) ??
    'https://security.rhosys.ch'
  ).replace(/\/$/, ''),
  brand: 'Rhosys',

  company: {
    legalName: 'Rhosys AG',
    street: 'Wülflingerstrasse 151c',
    postalCode: '8408',
    city: 'Winterthur',
    region: 'ZH',
    country: 'CH',
    uid: 'CHE-343.675.515',
    website: 'https://rhosys.ch',
  },

  contact: {
    /** Incident desk. Receives the internal copy of every report. */
    desk: 'incident@rhosys.ch',
    /** Insurer, broker and partner enquiries. */
    partners: 'partners@rhosys.ch',
    /** Privacy enquiries (nDSG/GDPR). */
    privacy: 'privacy@rhosys.ch',
    /** security.txt contact. */
    security: 'security@rhosys.ch',
    /**
     * Hotline. Leave null to hide every phone reference; the site is
     * email-first by design. Set { display: '+41 52 …', e164: '+4152…' }.
     */
    phone: null as null | { display: string; e164: string },
  },

  /**
   * PROTOTYPE: the incident form posts from the browser straight to this
   * Discord webhook. The release keeps all data in Switzerland and the privacy
   * page already says so: replace this with the Swiss alerting destination
   * before launch (scripts/verify-dist.ts warns until then).
   */
  intake: {
    discordWebhook:
      'https://discord.com/api/webhooks/1580253437831028806/3XVYcdo6HMun22OAmum1GuSxVdeCZIeKWkIee-DNgMsdeDeRNTSbMv_pNCaLh1XeaPFi',
    /**
     * DNS-over-HTTPS (RFC 8484) resolver for the live mail-domain check:
     * Quad9, a foundation based in Zurich. Receives only the domain.
     */
    dnsResolver: 'https://dns.quad9.net/dns-query',
  },

  promises: {
    /** Call-back target after a report, in minutes. */
    responseMinutes: 30,
    /** Desk is staffed around the clock. */
    always: true,
    /** Help without an existing retainer or contract. */
    noRetainer: true,
    /** Rates agreed in writing before work starts. */
    fixedRates: true,
  },

  /** Languages, first is the default for crawlers without a preference. */
  languages: ['de', 'en'] as const,

  /** Public verifiable proof points (all on rhosys.ch). */
  proof: {
    authress: 'https://authress.io',
    soc2: 'https://soc2.fyi',
    talks: 'https://rhosys.ch/consulting',
  },
} as const;

export type Lang = (typeof site.languages)[number];
