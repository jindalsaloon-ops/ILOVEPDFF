export interface SiteConfig {
  siteName: string;
  version: string;
  maxFileSizeMb: number;
}

export interface HealthInfo {
  status: 'ok' | 'degraded';
  engine: { status: 'up' | 'down' };
  uptimeSeconds?: number;
}

export class ApiError extends Error {
  status: number;
  code: string;

  constructor(message: string, status = 0, code = 'REQUEST_FAILED') {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

export interface ProcessResult {
  blob: Blob;
  url: string;
  filename: string;
  size: number;
  originalSize: number;
  processingMs: number;
  outputCount: number | null;
}

export const DEFAULT_CONFIG: SiteConfig = {
  siteName: 'ILOVEPDFF',
  version: '1.0.0',
  maxFileSizeMb: 100,
};

export async function fetchConfig(): Promise<SiteConfig> {
  const response = await fetch('/api/config', { headers: { Accept: 'application/json' } });
  if (!response.ok) throw new ApiError('Could not load site configuration.', response.status);
  return (await response.json()) as SiteConfig;
}

export interface SiteStats {
  totalVisits: number;
  visitsToday: number;
  onlineNow: number;
  /** Calendar day (YYYY-MM-DD) used for `visitsToday`, in the site's configured time zone. */
  day: string;
}

function normalizeStats(data: Partial<SiteStats> | null | undefined): SiteStats {
  return {
    totalVisits: Number.isFinite(data?.totalVisits) ? Number(data?.totalVisits) : 0,
    visitsToday: Number.isFinite(data?.visitsToday) ? Number(data?.visitsToday) : 0,
    onlineNow: Number.isFinite(data?.onlineNow) ? Number(data?.onlineNow) : 0,
    day: typeof data?.day === 'string' ? data.day : '',
  };
}

/** Public read-only counters. Does not record a visit. */
export async function fetchStats(): Promise<SiteStats> {
  const response = await fetch('/api/stats', { headers: { Accept: 'application/json' } });
  if (!response.ok) throw new ApiError('Statistics are not available right now.', response.status);
  return normalizeStats((await response.json()) as Partial<SiteStats>);
}

/**
 * Cookieless heartbeat + optional visit count for the live statistics shown on
 * the home page. The server derives a temporary in-memory key from the request;
 * no cookie or browser-stored identifier is created.
 */
export async function sendPresence(visit: boolean): Promise<SiteStats> {
  const response = await fetch('/api/presence', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ visit }),
  });
  if (!response.ok) throw new ApiError('Statistics are not available right now.', response.status);
  return normalizeStats((await response.json()) as Partial<SiteStats>);
}

export async function fetchHealth(): Promise<HealthInfo> {
  const response = await fetch('/api/health', { headers: { Accept: 'application/json' } });
  let data: HealthInfo;
  try {
    data = (await response.json()) as HealthInfo;
  } catch {
    throw new ApiError('The PDF engine is not responding.', response.status);
  }
  if (!response.ok && !data?.engine) throw new ApiError('The PDF engine is not responding.', response.status);
  return data;
}

function filenameFromDisposition(header: string | null): string {
  if (!header) return '';
  const extended = /filename\*\s*=\s*(?:UTF-8'')?([^;]+)/i.exec(header);
  if (extended) {
    try {
      return decodeURIComponent(extended[1].trim().replace(/^"|"$/g, ''));
    } catch {
      /* fall through */
    }
  }
  const quoted = /filename\s*=\s*"([^"]+)"/i.exec(header);
  if (quoted) return quoted[1];
  const plain = /filename\s*=\s*([^;]+)/i.exec(header);
  return plain ? plain[1].trim() : '';
}

export async function runTool(slug: string, formData: FormData): Promise<ProcessResult> {
  let response: Response;
  try {
    response = await fetch(`/api/tools/${encodeURIComponent(slug)}`, {
      method: 'POST',
      body: formData,
      headers: { Accept: '*/*' },
    });
  } catch {
    throw new ApiError(
      "Couldn't reach the server. Check your connection and make sure the app is running, then try again.",
      0,
      'NETWORK_ERROR',
    );
  }

  if (!response.ok) {
    let message = '';
    let code = 'REQUEST_FAILED';
    try {
      const data = await response.json();
      if (data?.error?.message) message = data.error.message;
      if (data?.error?.code) code = data.error.code;
    } catch {
      /* non-JSON error (for example a proxy error page) */
    }
    if (!message) {
      if (response.status === 413) message = 'This file is too large for the server.';
      else if (response.status === 429) message = 'Too many requests. Please wait a moment and try again.';
      else if (response.status === 502 || response.status === 503 || response.status === 504) {
        message = 'The PDF engine is not available right now. Please try again in a moment.';
      } else message = 'Something went wrong while processing the file. Please try again.';
    }
    throw new ApiError(message, response.status, code);
  }

  const blob = await response.blob();
  if (!blob.size) {
    throw new ApiError('The server returned an empty file. Please try again.', 502, 'EMPTY_RESULT');
  }

  const headerName = response.headers.get('X-Result-Name');
  let filename = '';
  if (headerName) {
    try {
      filename = decodeURIComponent(headerName);
    } catch {
      filename = headerName;
    }
  }
  if (!filename) filename = filenameFromDisposition(response.headers.get('Content-Disposition'));
  if (!filename) filename = 'result';

  const originalSize = Number(response.headers.get('X-Original-Size')) || 0;
  const processingMs = Number(response.headers.get('X-Processing-Ms')) || 0;
  const countHeader = response.headers.get('X-Output-Count');
  const outputCount = countHeader ? Number(countHeader) : null;

  return {
    blob,
    url: URL.createObjectURL(blob),
    filename,
    size: blob.size,
    originalSize,
    processingMs,
    outputCount: Number.isFinite(outputCount) ? outputCount : null,
  };
}

export function triggerDownload(url: string, filename: string): void {
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename || 'download';
  anchor.rel = 'noopener';
  anchor.style.display = 'none';
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
}
