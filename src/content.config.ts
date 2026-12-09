import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/** A cited source. `note` says what it confirms; every URL was fetched and checked. */
const source = z.object({
  publisher: z.string(),
  title: z.string(),
  url: z.string().url(),
  date: z.string().regex(/^\d{4}(-\d{2}(-\d{2})?)?$/).optional(),
  note: z.string().optional(),
});

/** Key entries by file path (de/x, en/x): translations may share a slug. */
const byPath = ({ entry }: { entry: string }) => entry.replace(/\.md$/, '');

/**
 * Articles live in src/content/articles/<lang>/<slug>.md. Translations share
 * a `key`; that is how hreflang pairs, the sitemap and llms.txt find them.
 */
const articles = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/articles', generateId: byPath }),
  schema: z.object({
    title: z.string().max(110),
    description: z.string().min(80).max(220),
    lang: z.enum(['de', 'en']),
    slug: z.string().regex(/^[a-z0-9-]+$/),
    key: z.string(),
    audience: z.enum(['companies', 'insurers', 'all']).default('all'),
    published: z.coerce.date(),
    updated: z.coerce.date().optional(),
    draft: z.boolean().default(false),
    sources: z.array(source).min(1),
  }),
});

/**
 * Advisories on critical, exploited vulnerabilities that matter in
 * Switzerland. src/content/advisories/<lang>/<slug>.md; translations share a key.
 */
const advisories = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/advisories', generateId: byPath }),
  schema: z.object({
    title: z.string().max(110),
    description: z.string().min(80).max(220),
    lang: z.enum(['de', 'en']),
    slug: z.string().regex(/^[a-z0-9-]+$/),
    key: z.string(),
    cves: z.array(z.string().regex(/^CVE-\d{4}-\d{4,}$/)).min(1),
    vendor: z.string(),
    product: z.string(),
    /** Highest base score among the CVEs, as published by `cvssSource`. */
    cvss: z.number().min(0).max(10),
    cvssVersion: z.enum(['3.1', '4.0']),
    cvssSource: z.string(),
    exploited: z.boolean(),
    /** CISA KEV: "known" use in ransomware campaigns. */
    ransomware: z.boolean(),
    disclosed: z.coerce.date(),
    industries: z.array(z.enum(['all', 'industry', 'health', 'finance', 'public', 'retail', 'energy'])).min(1),
    published: z.coerce.date(),
    updated: z.coerce.date().optional(),
    sources: z.array(source).min(3),
  }),
});

export const collections = { articles, advisories };
