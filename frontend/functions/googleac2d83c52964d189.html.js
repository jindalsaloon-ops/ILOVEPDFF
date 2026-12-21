/**
 * Google Search Console HTML-file verification endpoint.
 *
 * Cloudflare Pages normalises static `.html` URLs with a 308 redirect to the
 * extensionless path. Google requires the exact downloaded file URL, so this
 * narrow Pages Function serves the original 53-byte file directly at the
 * exact path before static HTML routing applies.
 *
 * The public static file is also kept in frontend/public so it remains part of
 * every deployment and can be audited byte-for-byte.
 */

const VERIFICATION_BODY = 'google-site-verification: googleac2d83c52964d189.html';

export async function onRequest(context) {
  const method = context.request.method;
  if (method !== 'GET' && method !== 'HEAD') {
    return new Response(null, {
      status: 405,
      headers: { Allow: 'GET, HEAD' },
    });
  }

  return new Response(method === 'HEAD' ? null : VERIFICATION_BODY, {
    status: 200,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Content-Length': String(new TextEncoder().encode(VERIFICATION_BODY).byteLength),
      'Cache-Control': 'public, max-age=3600',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}