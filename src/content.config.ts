import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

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
    /** Highest CVSS v3.1 base score among the CVEs, as published by the vendor or NVD. */
    cvss: z.number().min(0).max(10),
    exploited: z.boolean(),
    disclosed: z.coerce.date(),
    industries: z.array(z.enum(['all', 'industry', 'health', 'finance', 'public', 'retail', 'energy'])).min(1),
    published: z.coerce.date(),
    updated: z.coerce.date().optional(),
  }),
});

export const collections = { articles, advisories };
