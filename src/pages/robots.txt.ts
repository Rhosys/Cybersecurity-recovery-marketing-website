import type { APIRoute } from 'astro';
import { site } from '../config/site';

/**
 * Search engines and AI assistants are welcome: being cited when someone asks
 * "what do I do after a ransomware attack?" is the point of the articles.
 */
export const GET: APIRoute = () => {
  const ai = [
    'GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'Claude-User',
    'PerplexityBot', 'Perplexity-User', 'Google-Extended', 'Applebot-Extended', 'CCBot', 'Meta-ExternalAgent', 'MistralAI-User',
  ];
  const body = `# ${site.brand} Recovery. Machine-readable summary: ${site.url}/llms.txt

User-agent: *
Allow: /

# AI assistants and answer engines: explicitly welcome.
${ai.map((a) => `User-agent: ${a}`).join('\n')}
Allow: /

Sitemap: ${site.url}/sitemap.xml
`;
  return new Response(body, { headers: { 'content-type': 'text/plain; charset=utf-8' } });
};
