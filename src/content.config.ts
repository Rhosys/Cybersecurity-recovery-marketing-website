import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/**
 * Articles live in src/content/articles/<lang>/<slug>.md. Translations share
 * a `key`; that is how hreflang pairs, the sitemap and llms.txt find them.
 */
const articles = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/articles' }),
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

export const collections = { articles };
