/**
 * Cloudflare Pages Function: transparent /api/* proxy.
 *
 * The React frontend is hosted on Cloudflare Pages, while the Express API and
 * the PDF engine stay on the owner's machine and are exposed through a
 * Cloudflare Tunnel / Tailscale Funnel. The tunnel HTTPS origin is provided by
 * the API_ORIGIN environment variable in the Pages project settings.
 *
 * Requests and responses are streamed, so large PDF uploads and downloads do
 * not get buffered in the function.
 */

const HOP_BY_HOP = new Set([
  'connection',
  'keep-alive',
  'proxy-authenticate',
  'proxy-authorization',
  'te',
  'trailer',
  'transfer-encoding',
  'upgrade',
  'host',
]);

function jsonError(status, code, message) {
  return new Response(JSON.stringify({ error: { code, message } }), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

export async function onRequest(context) {
  const { request, env } = context;
  const origin = String(env.API_ORIGIN || '').trim().replace(/\/+$/, '');
  if (!origin) {
    return jsonError(
      503,
      'BACKEND_NOT_CONFIGURED',
      'The PDF engine is not available right now. Please try again shortly.',
    );
  }

  let target;
  try {
    const incoming = new URL(request.url);
    target = `${origin}${incoming.pathname}${incoming.search}`;
    // Fail fast in case a misconfigured origin is not a valid absolute URL.
    new URL(target);
  } catch {
    return jsonError(503, 'BACKEND_NOT_CONFIGURED', 'The PDF engine is not available right now. Please try again shortly.');
  }

  const headers = new Headers();
  for (const [key, value] of request.headers) {
    const lower = key.toLowerCase();
    if (HOP_BY_HOP.has(lower) || lower.startsWith('cf-')) continue;
    headers.set(key, value);
  }

  const init = { method: request.method, headers, redirect: 'manual' };
  if (request.method !== 'GET' && request.method !== 'HEAD') init.body = request.body;

  let upstream;
  try {
    upstream = await fetch(target, init);
  } catch {
    return jsonError(
      502,
      'BACKEND_UNAVAILABLE',
      'The PDF engine is not reachable right now. Please try again shortly.',
    );
  }

  const responseHeaders = new Headers();
  for (const [key, value] of upstream.headers) {
    const lower = key.toLowerCase();
    if (HOP_BY_HOP.has(lower)) continue;
    responseHeaders.set(key, value);
  }

  return new Response(upstream.body, {
    status: upstream.status,
    statusText: upstream.statusText,
    headers: responseHeaders,
  });
}
