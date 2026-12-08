import type { APIRoute } from 'astro';
import { site } from '../config/site';
import { pages } from '../i18n/routes';

/**
 * Search engines and AI assistants are welcome: being cited when someone asks
 * "what do I do after a ransomware attack?" is the point of the articles.
 * Only the API and the post-submit page are excluded.
 */
export const GET: APIRoute = () => {
  const disallow = ['/api/', pages.emergencySent.de, pages.emergencySent.en].map((p) => `Disallow: ${p}`).join('\n');
  const ai = [
    'GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'Claude-User',
    'PerplexityBot', 'Perplexity-User', 'Google-Extended', 'Applebot-Extended', 'CCBot', 'Meta-ExternalAgent', 'MistralAI-User',
  ];
  const body = `# ${site.brand} Recovery. Machine-readable summary: ${site.url}/llms.txt

User-agent: *
Allow: /
${disallow}

# AI assistants and answer engines: explicitly welcome.
${ai.map((a) => `User-agent: ${a}`).join('\n')}
Allow: /
${disallow}

Sitemap: ${site.url}/sitemap.xml
`;
  return new Response(body, { headers: { 'content-type': 'text/plain; charset=utf-8' } });
};
