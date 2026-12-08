import type { APIRoute } from 'astro';
import { site } from '../../config/site';
import { path } from '../../i18n/routes';

/** RFC 9116. Expires one year after each build; the site is rebuilt on every deploy. */
export const GET: APIRoute = () => {
  const expires = new Date(Date.now() + 365 * 24 * 3600 * 1000);
  expires.setUTCHours(0, 0, 0, 0);
  const body = `Contact: mailto:${site.contact.security}
Expires: ${expires.toISOString()}
Preferred-Languages: de, en
Canonical: ${site.url}/.well-known/security.txt

# Under attack yourself? This is not the incident desk.
# Report an incident: ${site.url}${path('emergency', 'en')} or mailto:${site.contact.desk}
`;
  return new Response(body, { headers: { 'content-type': 'text/plain; charset=utf-8' } });
};
