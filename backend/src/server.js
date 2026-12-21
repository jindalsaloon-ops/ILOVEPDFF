import express from 'express';
import multer from 'multer';
import http from 'node:http';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { pipeline } from 'node:stream/promises';
import { TOOLS, getTool } from './tools.js';
import { processTool } from './processing.js';
import { contentDisposition, sanitizeFilename } from './file-types.js';
import { httpError } from './errors.js';
import { createStatsStore } from './stats.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/* -------------------------------------------------------------------------- */
/* Configuration                                                              */
/* -------------------------------------------------------------------------- */

function positiveNumber(value, fallback) {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

const config = {
  port: Math.floor(positiveNumber(process.env.PORT, 3000)),
  siteName: process.env.SITE_NAME || 'ILOVEPDFF',
  version: '1.0.0',
  dataDir: process.env.DATA_DIR || path.resolve(__dirname, '../data'),
  maxFileSizeMb: Math.floor(positiveNumber(process.env.MAX_FILE_SIZE_MB, 100)),
  maxConcurrentJobs: Math.floor(positiveNumber(process.env.MAX_CONCURRENT_JOBS, 3)),
  maxQueue: Math.floor(positiveNumber(process.env.MAX_QUEUE, 25)),
  rateLimitPerMin: Math.floor(positiveNumber(process.env.RATE_LIMIT_PER_MIN, 60)),
  stirlingUrl: (process.env.STIRLING_URL || 'http://localhost:8080/studio').replace(/\/+$/, ''),
  stirlingOrigin: (process.env.STIRLING_ORIGIN || 'http://localhost:8080').replace(/\/+$/, ''),
  apiKey: process.env.STIRLING_API_KEY || '',
  publicDir: process.env.PUBLIC_DIR
    ? path.resolve(process.env.PUBLIC_DIR)
    : path.resolve(__dirname, '../public'),
  trustProxy: process.env.TRUST_PROXY || 'true',
  studioEnabled: process.env.STUDIO_ENABLED === 'true',
  statsTimeZone: process.env.STATS_TIMEZONE || 'Asia/Kolkata',
};

config.maxFileBytes = config.maxFileSizeMb * 1024 * 1024;
const tmpDir = path.join(os.tmpdir(), 'ilovepdff-uploads');
fs.mkdirSync(tmpDir, { recursive: true });
const statsStore = createStatsStore({ dataDir: config.dataDir, timeZone: config.statsTimeZone });

// Random per-process secret used only to derive short-lived, in-memory keys
// for cookieless visitor counting. Raw IP addresses and user agents are never
// passed to the stats store or written to stats.json.
const presenceSalt = crypto.randomBytes(32);

function logEvent(event, data = {}) {
  console.log(JSON.stringify({ ts: new Date().toISOString(), event, ...data }));
}

/* -------------------------------------------------------------------------- */
/* Rate limiting + processing queue                                           */
/* -------------------------------------------------------------------------- */

const rateBuckets = new Map();

function rateLimit(req, res, next) {
  if (!config.rateLimitPerMin) return next();
  const key = req.ip || req.socket.remoteAddress || 'unknown';
  const now = Date.now();
  let bucket = rateBuckets.get(key);
  if (!bucket || bucket.resetAt <= now) {
    bucket = { count: 0, resetAt: now + 60_000 };
    rateBuckets.set(key, bucket);
  }
  bucket.count += 1;
  if (bucket.count > config.rateLimitPerMin) {
    const retryAfter = Math.max(1, Math.ceil((bucket.resetAt - now) / 1000));
    res.setHeader('Retry-After', String(retryAfter));
    return next(httpError(429, 'Too many requests. Please wait a moment and try again.', 'RATE_LIMITED'));
  }
  return next();
}

setInterval(() => {
  const now = Date.now();
  for (const [key, bucket] of rateBuckets) {
    if (bucket.resetAt <= now) rateBuckets.delete(key);
  }
}, 5 * 60_000).unref();

class JobQueue {
  constructor(maxActive, maxQueue) {
    this.maxActive = maxActive;
    this.maxQueue = maxQueue;
    this.active = 0;
    this.waiters = [];
  }

  acquire() {
    if (this.active < this.maxActive) {
      this.active += 1;
      return Promise.resolve();
    }
    if (this.waiters.length >= this.maxQueue) {
      return Promise.reject(
        httpError(503, 'The server is busy right now. Please wait a few seconds and try again.', 'SERVER_BUSY'),
      );
    }
    return new Promise((resolve) => {
      this.waiters.push(resolve);
    });
  }

  release() {
    const next = this.waiters.shift();
    if (next) {
      next();
    } else {
      this.active = Math.max(0, this.active - 1);
    }
  }
}

const queue = new JobQueue(config.maxConcurrentJobs, config.maxQueue);

/* -------------------------------------------------------------------------- */
/* Uploads                                                                    */
/* -------------------------------------------------------------------------- */

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, tmpDir),
  filename: (req, file, cb) => cb(null, `${Date.now()}-${crypto.randomUUID()}.upload`),
});

const uploadCache = new Map();

function uploadFor(tool) {
  const cacheKey = tool;
  if (uploadCache.has(cacheKey)) return uploadCache.get(cacheKey);

  const fieldSpecs = [{ name: 'fileInput', maxCount: tool.files.max }];
  let extraCount = 0;
  for (const [name, spec] of Object.entries(tool.extraFiles || {})) {
    const maxCount = spec.max ?? 1;
    extraCount += maxCount;
    fieldSpecs.push({ name, maxCount });
  }

  const middleware = multer({
    storage,
    limits: {
      fileSize: config.maxFileBytes,
      files: tool.files.max + extraCount,
      fields: 40,
      fieldSize: 20_000,
      parts: tool.files.max + extraCount + 50,
    },
  }).fields(fieldSpecs);

  uploadCache.set(cacheKey, middleware);
  return middleware;
}

function cleanupRequestFiles(req) {
  const files = req.files;
  if (!files || typeof files !== 'object') return;
  for (const arr of Object.values(files)) {
    if (!Array.isArray(arr)) continue;
    for (const file of arr) {
      if (file?.path) fsp.unlink(file.path).catch(() => {});
    }
  }
}

function mapMulterError(err) {
  if (!(err instanceof multer.MulterError)) return err;
  switch (err.code) {
    case 'LIMIT_FILE_SIZE':
      return httpError(413, `Each file must be ${config.maxFileSizeMb} MB or smaller.`, 'FILE_TOO_LARGE');
    case 'LIMIT_FILE_COUNT':
    case 'LIMIT_UNEXPECTED_FILE':
      return httpError(400, 'Too many files, or a file was attached to an unexpected field.', 'UPLOAD_REJECTED');
    case 'LIMIT_FIELD_VALUE':
    case 'LIMIT_FIELD_KEY':
      return httpError(400, 'One of the options is too long.', 'OPTION_TOO_LONG');
    case 'LIMIT_FIELD_COUNT':
    case 'LIMIT_PART_COUNT':
      return httpError(400, 'Too many form fields or parts in the upload.', 'UPLOAD_REJECTED');
    default:
      return httpError(400, 'The upload could not be read. Please try again.', 'UPLOAD_REJECTED');
  }
}

/* -------------------------------------------------------------------------- */
/* App setup                                                                  */
/* -------------------------------------------------------------------------- */

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', config.trustProxy === 'false' ? false : config.trustProxy === 'true' ? true : config.trustProxy);

const CSP = [
  "default-src 'self'",
  "img-src 'self' data: blob:",
  "style-src 'self' 'unsafe-inline'",
  "font-src 'self' data:",
  "script-src 'self'",
  "worker-src 'self' blob:",
  "connect-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
].join('; ');

// Security headers for ILOVEPDFF itself. The optional Studio proxy forwards its own headers.
app.use((req, res, next) => {
  if (config.studioEnabled && (req.path === '/studio' || req.path.startsWith('/studio/'))) return next();
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  if (req.path.startsWith('/api/')) {
    res.setHeader('Cache-Control', 'no-store');
  } else {
    res.setHeader('Content-Security-Policy', CSP);
  }
  return next();
});

/* -------------------------------------------------------------------------- */
/* API                                                                        */
/* -------------------------------------------------------------------------- */

app.get('/api/health', async (req, res) => {
  const started = Date.now();
  let engine = { status: 'down' };
  try {
    const headers = { Accept: 'application/json' };
    if (config.apiKey) headers['X-API-KEY'] = config.apiKey;
    const upstream = await fetch(`${config.stirlingUrl}/api/v1/info/status`, {
      headers,
      signal: AbortSignal.timeout(4000),
    });
    if (upstream.ok) {
      const data = await upstream.json().catch(() => ({}));
      engine = { status: data.status === 'UP' ? 'up' : 'down' };
    }
  } catch {
    /* engine unreachable */
  }
  const ok = engine.status === 'up';
  res.status(ok ? 200 : 503).json({
    status: ok ? 'ok' : 'degraded',
    siteName: config.siteName,
    engine,
    uptimeSeconds: Math.round(process.uptime()),
    latencyMs: Date.now() - started,
  });
});

app.get('/api/config', (req, res) => {
  res.json({
    siteName: config.siteName,
    version: config.version,
    maxFileSizeMb: config.maxFileSizeMb,
  });
});

const VISITOR_ID = /^[A-Za-z0-9_-]{8,64}$/;

function anonymousPresenceKey(req) {
  const ip = req.ip || req.socket.remoteAddress || 'unknown';
  const userAgent = String(req.get('user-agent') || '').slice(0, 512);
  return `anon_${crypto.createHmac('sha256', presenceSalt).update(ip).update('\n').update(userAgent).digest('base64url')}`;
}

// Public, read-only aggregate counters. This endpoint never sets a cookie or
// records a visitor, so totals can be displayed even when analytics consent
// has not been granted.
app.get('/api/stats', (req, res) => {
  res.json(statsStore.snapshot());
});

// Live, cookieless aggregate counters shown on the home page: online now,
// visits today and total visits. No cookie or browser-stored identifier is
// required: the server derives a short-lived in-memory key from the request
// and keeps only aggregate numbers on disk. A visit is counted at most once
// per key every 30 minutes; heartbeats keep a browser "online" for 50 seconds.
app.post('/api/presence', express.json({ limit: '1kb' }), rateLimit, (req, res, next) => {
  const supplied = req.body?.visitorId;
  if (supplied !== undefined && (typeof supplied !== 'string' || !VISITOR_ID.test(supplied))) {
    return next(httpError(400, 'Invalid visitor id.', 'INVALID_VISITOR'));
  }
  const key = supplied || anonymousPresenceKey(req);
  const result = statsStore.presence(key, { visit: req.body?.visit === true });
  return res.json(result);
});

app.get('/api/tools', (req, res) => {
  const tools = Object.entries(TOOLS).map(([slug, tool]) => ({
    slug,
    minFiles: tool.files.min,
    maxFiles: tool.files.max,
    fileType: tool.files.type,
    maxFileSizeMb: config.maxFileSizeMb,
  }));
  res.json({ tools });
});

function setResultHeaders(res, result) {
  res.setHeader('Content-Type', result.mime);
  res.setHeader('Content-Disposition', contentDisposition(result.filename));
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Result-Name', encodeURIComponent(sanitizeFilename(result.filename, 'download')));
  res.setHeader('X-Original-Size', String(result.originalSize ?? 0));
  res.setHeader('X-Processing-Ms', String(Date.now() - result.startedAt));
  if (result.size !== null && result.size !== undefined) {
    res.setHeader('Content-Length', String(result.size));
    res.setHeader('X-Result-Size', String(result.size));
  }
  if (result.outputCount !== null && result.outputCount !== undefined) {
    res.setHeader('X-Output-Count', String(result.outputCount));
  }
  res.setHeader(
    'Access-Control-Expose-Headers',
    'Content-Disposition, X-Result-Name, X-Original-Size, X-Result-Size, X-Processing-Ms, X-Output-Count',
  );
}

async function handleProcess(req, res, next) {
  const startedAt = Date.now();
  const slug = req.params.slug;
  const tool = req.tool;
  const files = Array.isArray(req.files?.fileInput) ? req.files.fileInput : [];
  const extras = {};
  for (const name of Object.keys(tool.extraFiles || {})) {
    extras[name] = Array.isArray(req.files?.[name]) ? req.files[name] : [];
  }

  let acquired = false;
  let logged = false;
  const logDone = (result) => {
    if (logged) return;
    logged = true;
    logEvent('processed', {
      tool: slug,
      ok: true,
      ms: Date.now() - startedAt,
      originalBytes: result.originalSize,
      resultBytes: result.size ?? null,
    });
  };

  try {
    await queue.acquire();
    acquired = true;
    const result = await processTool({
      slug,
      tool,
      files,
      extras,
      body: req.body || {},
      config,
      startedAt,
    });
    setResultHeaders(res, result);

    if (result.kind === 'buffer') {
      res.status(200).send(result.buffer);
      logDone(result);
      return;
    }

    res.status(200);
    try {
      await pipeline(result.stream, res);
      logDone(result);
    } catch (err) {
      logEvent('stream_aborted', { tool: slug, ok: false, ms: Date.now() - startedAt });
      if (!res.destroyed) res.destroy();
    }
  } catch (err) {
    if (!logged) {
      logged = true;
      logEvent('processed', {
        tool: slug,
        ok: false,
        status: err?.status || 500,
        code: err?.code || 'INTERNAL_ERROR',
        ms: Date.now() - startedAt,
      });
    }
    if (!res.headersSent) next(err);
    else if (!res.destroyed) res.destroy();
  } finally {
    cleanupRequestFiles(req);
    if (acquired) queue.release();
  }
}

app.post(
  '/api/tools/:slug',
  rateLimit,
  (req, res, next) => {
    const tool = getTool(req.params.slug);
    if (!tool) {
      return next(httpError(404, `Unknown tool "${req.params.slug}".`, 'UNKNOWN_TOOL'));
    }
    req.tool = tool;
    return uploadFor(tool)(req, res, (err) => {
      if (err) {
        cleanupRequestFiles(req);
        return next(mapMulterError(err));
      }
      return next();
    });
  },
  handleProcess,
);

app.use('/api', (req, res) => {
  res.status(404).json({ error: { code: 'NOT_FOUND', message: 'API endpoint not found.' } });
});

/* -------------------------------------------------------------------------- */
/* PDF Studio reverse proxy (/studio -> Stirling PDF)                         */
/* -------------------------------------------------------------------------- */

const HOP_BY_HOP = new Set([
  'connection',
  'keep-alive',
  'proxy-authenticate',
  'proxy-authorization',
  'te',
  'trailer',
  'transfer-encoding',
  'upgrade',
]);

// Account, admin and API-reference surfaces are not needed by the Studio UI
// and stay private even when the app is shared through Tailscale Funnel.
const BLOCKED_STUDIO = [
  /^\/studio\/api\/v1\/(admin|user|team|invite|auth|storage|database|ownership|connected-accounts|processing-folders|workflows?|integrations?)(\/|$)/i,
  /^\/studio\/api\/v1\/proprietary\/ui-data\/(infrastructure|audit-clear-all)(\/|$)/i,
  /^\/studio\/v1\/api-docs(\/|$)/i,
  /^\/studio\/swagger-ui(\/|$)/i,
  /^\/studio\/actuator(\/|$)/i,
];

/**
 * Produce decoded, normalised versions of a Studio request path so blocked
 * prefixes cannot be reached through URL-encoding, duplicate slashes, dot
 * segments or matrix parameters.
 */
function studioPathCandidates(rawUrl) {
  const raw = String(rawUrl || '').split('?')[0];
  const candidates = [raw];
  try {
    const decoded = decodeURIComponent(raw).replace(/\\/g, '/').replace(/\/{2,}/g, '/');
    const parts = [];
    for (const segment of decoded.split('/')) {
      if (!segment || segment === '.') continue;
      if (segment === '..') {
        parts.pop();
        continue;
      }
      parts.push(segment.replace(/;.*$/, ''));
    }
    candidates.push(`/${parts.join('/')}`);
  } catch {
    /* malformed encoding: the raw candidate still applies */
  }
  return candidates;
}

if (config.studioEnabled) {
  app.use((req, res, next) => {
    if (req.path !== '/studio' && !req.path.startsWith('/studio/')) return next();
    if (req.path === '/studio') return res.redirect(308, '/studio/');

    const candidates = studioPathCandidates(req.originalUrl);
    const blocked = candidates.some(
      (pathname) =>
        BLOCKED_STUDIO.some((rx) => rx.test(pathname)) ||
        (pathname.toLowerCase().startsWith('/studio/api/') && pathname.includes(';')),
    );
    if (blocked) {
      return next(httpError(403, 'This part of PDF Studio is not available through ILOVEPDFF.', 'STUDIO_BLOCKED'));
    }

    let target;
    try {
      target = new URL(config.stirlingOrigin);
    } catch {
      return next(httpError(502, 'PDF Studio is not configured correctly.', 'STUDIO_UNAVAILABLE'));
    }

    const headers = {};
    for (const [key, value] of Object.entries(req.headers)) {
      const lower = key.toLowerCase();
      if (HOP_BY_HOP.has(lower) || lower === 'host' || lower === 'origin' || lower === 'referer') continue;
      headers[key] = value;
    }
    headers.host = target.host;
    headers['x-forwarded-host'] = req.headers.host || '';
    headers['x-forwarded-proto'] = req.protocol || 'http';
    headers['x-forwarded-for'] = req.ip || req.socket.remoteAddress || '';

    const proxyReq = http.request(
      {
        protocol: target.protocol,
        hostname: target.hostname,
        port: target.port || 80,
        method: req.method,
        path: req.originalUrl,
        headers,
      },
      (proxyRes) => {
        const responseHeaders = {};
        for (const [key, value] of Object.entries(proxyRes.headers)) {
          if (HOP_BY_HOP.has(key.toLowerCase())) continue;
          responseHeaders[key] = value;
        }
        if (typeof responseHeaders.location === 'string') {
          responseHeaders.location = responseHeaders.location.replace(/^https?:\/\/[^/]+/i, '');
        }
        res.writeHead(proxyRes.statusCode || 502, responseHeaders);
        proxyRes.pipe(res);
        proxyRes.on('error', () => res.destroy());
      },
    );

    proxyReq.setTimeout(600_000, () => {
      proxyReq.destroy(Object.assign(new Error('PDF Studio proxy timeout'), { code: 'ETIMEDOUT' }));
    });
    proxyReq.on('error', () => {
      if (!res.headersSent) {
        res.status(502).json({
          error: {
            code: 'STUDIO_UNAVAILABLE',
            message: 'The PDF workspace is not reachable right now. Please try again shortly.',
          },
        });
      } else if (!res.destroyed) {
        res.destroy();
      }
    });
    req.on('aborted', () => proxyReq.destroy());
    res.on('close', () => {
      if (!res.writableEnded) proxyReq.destroy();
    });
    req.pipe(proxyReq);
    return undefined;
  });
} else {
  // The workspace is private/disabled: answer exactly like any unknown page so
  // visitors cannot tell that a proxy (or an engine behind it) exists.
  app.use((req, res, next) => {
    if (req.path === '/studio' || req.path.startsWith('/studio/')) {
      return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Page not found.' } });
    }
    return next();
  });
}

/* -------------------------------------------------------------------------- */
/* Static frontend                                                            */
/* -------------------------------------------------------------------------- */

const indexFile = path.join(config.publicDir, 'index.html');
const hasFrontend = fs.existsSync(indexFile);

if (hasFrontend) {
  app.use(
    '/assets',
    express.static(path.join(config.publicDir, 'assets'), {
      index: false,
      immutable: true,
      maxAge: '1y',
      fallthrough: true,
    }),
  );
  app.use(
    express.static(config.publicDir, {
      index: false,
      maxAge: '1h',
      setHeaders: (res, filePath) => {
        if (path.basename(filePath) === 'index.html') res.setHeader('Cache-Control', 'no-cache');
      },
    }),
  );
}

app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api/') || req.path === '/api') return next();
  if (path.extname(req.path)) return next();
  if (!hasFrontend) {
    return res.status(503).json({
      error: {
        code: 'FRONTEND_NOT_BUILT',
        message: 'The frontend has not been built yet. Run "npm run build" in frontend/ or use Docker Compose.',
      },
    });
  }
  res.setHeader('Cache-Control', 'no-cache');
  return res.sendFile(indexFile);
});

app.use((req, res) => {
  res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Page not found.' } });
});

/* -------------------------------------------------------------------------- */
/* Error handler                                                              */
/* -------------------------------------------------------------------------- */

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  cleanupRequestFiles(req);
  const status = Number.isInteger(err?.status) && err.status >= 400 && err.status < 600 ? err.status : 500;
  const code = err?.code && typeof err.code === 'string' ? err.code : status === 500 ? 'INTERNAL_ERROR' : 'REQUEST_FAILED';
  const message =
    status >= 500 && !err?.expose
      ? 'Something went wrong on the server. Please try again.'
      : err?.message || 'The request could not be completed.';

  if (status >= 500) {
    console.error(
      JSON.stringify({
        ts: new Date().toISOString(),
        event: 'server_error',
        path: req.originalUrl?.split('?')[0],
        status,
        code,
        error: err?.message,
      }),
    );
  }
  if (res.headersSent) return next(err);
  return res.status(status).json({ error: { code, message } });
});

/* -------------------------------------------------------------------------- */
/* Maintenance + startup                                                      */
/* -------------------------------------------------------------------------- */

async function sweepOldUploads() {
  try {
    const entries = await fsp.readdir(tmpDir);
    const cutoff = Date.now() - 2 * 60 * 60 * 1000;
    for (const entry of entries) {
      if (!entry.endsWith('.upload')) continue;
      const filePath = path.join(tmpDir, entry);
      try {
        const stat = await fsp.stat(filePath);
        if (stat.mtimeMs < cutoff) await fsp.unlink(filePath);
      } catch {
        /* file may already be gone */
      }
    }
  } catch {
    /* temp directory not readable */
  }
}
sweepOldUploads();
setInterval(sweepOldUploads, 30 * 60_000).unref();

const server = app.listen(config.port, '0.0.0.0', () => {
  logEvent('startup', {
    site: config.siteName,
    port: config.port,
    engine: config.stirlingUrl,
    maxFileSizeMb: config.maxFileSizeMb,
    maxConcurrentJobs: config.maxConcurrentJobs,
    rateLimitPerMin: config.rateLimitPerMin,
    frontend: hasFrontend,
    studioProxy: config.studioEnabled,
  });
});

server.requestTimeout = 20 * 60_000;
server.headersTimeout = 65_000;
server.keepAliveTimeout = 65_000;

function shutdown(signal) {
  logEvent('shutdown', { signal });
  try {
    statsStore.flush();
  } catch {
    /* ignore */
  }
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 5000).unref();
}
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
