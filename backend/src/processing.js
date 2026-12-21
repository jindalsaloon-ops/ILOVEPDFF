import { openAsBlob } from 'node:fs';
import { Readable } from 'node:stream';
import JSZip from 'jszip';
import { httpError } from './errors.js';
import {
  allowedExts,
  baseName,
  getExt,
  isExtAllowed,
  isValidMagic,
  mimeForFilename,
  readHead,
  sanitizeFilename,
} from './file-types.js';

/* -------------------------------------------------------------------------- */
/* Option validation                                                          */
/* -------------------------------------------------------------------------- */

function labelOf(name, spec) {
  return spec.label || name;
}

function coerceOne(name, spec, raw) {
  const label = labelOf(name, spec);

  if (spec.type === 'list') {
    const values = (Array.isArray(raw) ? raw : [raw])
      .filter((v) => typeof v === 'string')
      .map((v) => v.trim())
      .filter(Boolean);
    if (values.length < (spec.minItems ?? 0)) {
      throw httpError(400, `Select at least ${spec.minItems} option for "${label}".`, 'INVALID_OPTION');
    }
    const unique = [...new Set(values)];
    for (const value of unique) {
      if (!spec.values.map(String).includes(value)) {
        throw httpError(400, `"${value}" is not a valid choice for "${label}".`, 'INVALID_OPTION');
      }
    }
    return unique;
  }

  if (Array.isArray(raw)) {
    throw httpError(400, `Option "${label}" must be a single value.`, 'INVALID_OPTION');
  }
  if (typeof raw !== 'string') {
    throw httpError(400, `Option "${label}" is not valid.`, 'INVALID_OPTION');
  }

  switch (spec.type) {
    case 'bool': {
      const value = raw.trim().toLowerCase();
      if (['true', '1', 'on', 'yes'].includes(value)) return true;
      if (['false', '0', 'off', 'no'].includes(value)) return false;
      throw httpError(400, `Option "${label}" must be true or false.`, 'INVALID_OPTION');
    }
    case 'int':
    case 'number': {
      const value = Number(raw.trim());
      if (!raw.trim() || !Number.isFinite(value)) {
        throw httpError(400, `"${label}" must be a number.`, 'INVALID_OPTION');
      }
      if (spec.type === 'int' && !Number.isInteger(value)) {
        throw httpError(400, `"${label}" must be a whole number.`, 'INVALID_OPTION');
      }
      if (spec.min !== undefined && value < spec.min) {
        throw httpError(400, `"${label}" must be at least ${spec.min}.`, 'INVALID_OPTION');
      }
      if (spec.max !== undefined && value > spec.max) {
        throw httpError(400, `"${label}" must be at most ${spec.max}.`, 'INVALID_OPTION');
      }
      return value;
    }
    case 'enum': {
      const value = raw.trim();
      if (!spec.values.map(String).includes(value)) {
        throw httpError(400, `"${value}" is not a valid choice for "${label}".`, 'INVALID_OPTION');
      }
      return value;
    }
    case 'string': {
      const value = spec.trim === false ? raw : raw.trim();
      if (spec.required && value.length === 0) {
        throw httpError(400, `"${label}" is required.`, 'MISSING_OPTION');
      }
      if (spec.minLength !== undefined && value.length < spec.minLength) {
        throw httpError(400, `"${label}" is too short.`, 'INVALID_OPTION');
      }
      if (spec.maxLength !== undefined && value.length > spec.maxLength) {
        throw httpError(400, `"${label}" must be ${spec.maxLength} characters or fewer.`, 'INVALID_OPTION');
      }
      if (spec.pattern) {
        spec.pattern.lastIndex = 0;
        if (!spec.pattern.test(value)) {
          throw httpError(400, `"${label}" is not in the expected format.`, 'INVALID_OPTION');
        }
      }
      return value;
    }
    default:
      throw httpError(500, `Unsupported option type for "${name}".`, 'SERVER_MISCONFIGURED');
  }
}

export function coerceFields(tool, body) {
  const specs = tool.fields || {};
  const raw = body && typeof body === 'object' ? body : {};

  for (const key of Object.keys(raw)) {
    if (!Object.prototype.hasOwnProperty.call(specs, key)) {
      throw httpError(400, `Unexpected option "${key}".`, 'UNKNOWN_OPTION');
    }
  }

  const out = {};
  for (const [name, spec] of Object.entries(specs)) {
    const value = raw[name];
    if (value === undefined) {
      if (spec.required) {
        throw httpError(400, `"${labelOf(name, spec)}" is required.`, 'MISSING_OPTION');
      }
      if (spec.default !== undefined) {
        out[name] = Array.isArray(spec.default) ? [...spec.default] : spec.default;
      }
      continue;
    }
    out[name] = coerceOne(name, spec, value);
  }
  return out;
}

/* -------------------------------------------------------------------------- */
/* Upload validation                                                          */
/* -------------------------------------------------------------------------- */

function shortName(name) {
  return name.length > 54 ? `${name.slice(0, 51)}...` : name;
}

async function validateOneFile(file, type, fieldLabel) {
  const name = sanitizeFilename(file.originalname, 'file');
  if (!file.size) {
    throw httpError(400, `"${shortName(name)}" is empty.`, 'EMPTY_FILE');
  }
  const ext = getExt(name);
  if (!isExtAllowed(type, ext)) {
    const allowed = allowedExts(type).map((e) => `.${e}`).join(', ');
    throw httpError(
      400,
      `"${shortName(name)}" is not a supported file type${fieldLabel ? ` for ${fieldLabel}` : ''}. Allowed: ${allowed}.`,
      'UNSUPPORTED_FILE_TYPE',
    );
  }
  const head = await readHead(file.path, 4096);
  if (!isValidMagic(ext, head)) {
    throw httpError(
      400,
      `"${shortName(name)}" doesn't look like a valid .${ext} file. Check that the file isn't damaged or renamed.`,
      'INVALID_FILE',
    );
  }
}

async function validateFiles(tool, files, extras) {
  const main = files || [];
  const { min, max, type } = tool.files;

  if (main.length < min) {
    throw httpError(
      400,
      min > 1 ? `Add at least ${min} files to continue.` : 'Add a file to continue.',
      'MISSING_FILE',
    );
  }
  if (main.length > max) {
    throw httpError(400, `You can add up to ${max} files at once with this tool.`, 'TOO_MANY_FILES');
  }
  for (const file of main) {
    await validateOneFile(file, type);
  }

  for (const [name, spec] of Object.entries(tool.extraFiles || {})) {
    const arr = extras?.[name] || [];
    if (arr.length > (spec.max ?? 1)) {
      throw httpError(400, `Too many files supplied for ${spec.label || name}.`, 'TOO_MANY_FILES');
    }
    for (const file of arr) {
      await validateOneFile(file, spec.type, spec.label || name);
    }
  }
}

/* -------------------------------------------------------------------------- */
/* Talking to Stirling PDF                                                    */
/* -------------------------------------------------------------------------- */

function stringifyFields(fields) {
  const out = [];
  for (const [key, value] of Object.entries(fields || {})) {
    if (value === undefined || value === null) continue;
    if (Array.isArray(value)) {
      for (const item of value) out.push([key, String(item)]);
    } else if (typeof value === 'boolean') {
      out.push([key, value ? 'true' : 'false']);
    } else {
      out.push([key, String(value)]);
    }
  }
  return out;
}

async function postToStirling({ endpoint, fields, files, extras, timeoutMs, config }) {
  const form = new FormData();
  for (const [key, value] of stringifyFields(fields)) {
    form.append(key, value);
  }

  for (const file of files) {
    const filename = sanitizeFilename(file.originalname, 'document');
    const blob = await openAsBlob(file.path, { type: mimeForFilename(filename) });
    form.append('fileInput', blob, filename);
  }
  for (const [name, arr] of Object.entries(extras || {})) {
    for (const file of arr) {
      const filename = sanitizeFilename(file.originalname, name);
      const blob = await openAsBlob(file.path, { type: mimeForFilename(filename) });
      form.append(name, blob, filename);
    }
  }

  const headers = { Accept: '*/*', 'User-Agent': 'ILOVEPDFF/1.0' };
  if (config.apiKey) headers['X-API-KEY'] = config.apiKey;

  const timeout = timeoutMs || 300_000;
  try {
    return await fetch(`${config.stirlingUrl}${endpoint}`, {
      method: 'POST',
      headers,
      body: form,
      signal: AbortSignal.timeout(timeout),
    });
  } catch (err) {
    if (err?.name === 'TimeoutError' || err?.name === 'AbortError') {
      throw httpError(
        504,
        'Processing took too long and was stopped. Try a smaller file, fewer pages, or a lighter option.',
        'ENGINE_TIMEOUT',
      );
    }
    throw httpError(
      503,
      'The PDF engine is not reachable right now. Please try again in a moment.',
      'ENGINE_UNAVAILABLE',
    );
  }
}

function cleanDetail(text) {
  return String(text || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 500);
}

async function errorFromUpstream(response, slug) {
  let raw = '';
  try {
    raw = await response.text();
  } catch {
    /* body may already be closed */
  }

  let detail = '';
  let title = '';
  try {
    const data = JSON.parse(raw);
    detail = typeof data.detail === 'string' ? data.detail : '';
    title = typeof data.title === 'string' ? data.title : typeof data.error === 'string' ? data.error : '';
  } catch {
    detail = cleanDetail(raw);
  }
  detail = cleanDetail(detail);
  title = cleanDetail(title);
  const status = response.status;

  if (slug === 'unlock-pdf' && /permissions password|owner password/i.test(detail)) {
    return httpError(
      403,
      "This PDF is restricted. Enter its permissions (owner) password to remove the restrictions — the opening password alone isn't enough.",
      'OWNER_PASSWORD_REQUIRED',
    );
  }
  if (slug === 'unlock-pdf' && /password/i.test(detail)) {
    return httpError(422, "That password didn't unlock the PDF. Check the password and try again.", 'WRONG_PASSWORD');
  }
  if (slug === 'protect-pdf' && /password/i.test(detail)) {
    return httpError(400, detail, 'PASSWORD_ERROR');
  }

  if (status === 401) {
    return httpError(502, 'The PDF engine rejected the request. Check the engine API key configuration.', 'ENGINE_AUTH');
  }
  if (status === 403) {
    return httpError(403, detail || title || 'The PDF engine refused this request.', 'FORBIDDEN');
  }
  if (status === 413) {
    return httpError(413, 'This file is too large for the processing engine.', 'TOO_LARGE');
  }
  if (status === 400 || status === 422 || status === 415) {
    return httpError(
      status === 400 ? 400 : 422,
      detail || title || 'The request could not be processed. Check the file and options, then try again.',
      'PROCESSING_FAILED',
    );
  }
  if (status === 404) {
    return httpError(422, "This tool isn't available on the PDF engine right now.", 'TOOL_UNAVAILABLE');
  }
  if (status === 429) {
    return httpError(429, 'The PDF engine is busy right now. Wait a moment and try again.', 'ENGINE_BUSY');
  }
  return httpError(
    502,
    'The PDF engine ran into a problem while processing this file. It may be damaged, password-protected or in an unsupported format.',
    'ENGINE_ERROR',
  );
}

function parseContentDisposition(header) {
  if (!header) return '';
  const extended = /filename\*\s*=\s*(?:UTF-8'')?([^;]+)/i.exec(header);
  if (extended) {
    let value = extended[1].trim().replace(/^"|"$/g, '');
    try {
      value = decodeURIComponent(value);
    } catch {
      /* keep raw value */
    }
    return sanitizeFilename(value, '');
  }
  const quoted = /filename\s*=\s*"([^"]+)"/i.exec(header);
  if (quoted) return sanitizeFilename(quoted[1], '');
  const plain = /filename\s*=\s*([^;]+)/i.exec(header);
  return plain ? sanitizeFilename(plain[1].trim(), '') : '';
}

const EXT_BY_CONTENT_TYPE = [
  [/pdf/i, 'pdf'],
  [/zip/i, 'zip'],
  [/jpeg|jpg/i, 'jpg'],
  [/png/i, 'png'],
  [/wordprocessingml|msword/i, 'docx'],
  [/spreadsheetml|ms-excel/i, 'xlsx'],
  [/presentationml|ms-powerpoint/i, 'pptx'],
  [/markdown/i, 'md'],
  [/rtf/i, 'rtf'],
  [/text\/plain/i, 'txt'],
];

function outputFilename(upstreamName, base, upstreamType) {
  let name = upstreamName ? sanitizeFilename(upstreamName, '') : '';
  if (!name) {
    let ext = 'bin';
    for (const [rx, candidate] of EXT_BY_CONTENT_TYPE) {
      if (rx.test(upstreamType || '')) {
        ext = candidate;
        break;
      }
    }
    name = `${base}_output.${ext}`;
  }
  if (!getExt(name)) {
    let ext = 'bin';
    for (const [rx, candidate] of EXT_BY_CONTENT_TYPE) {
      if (rx.test(upstreamType || '')) {
        ext = candidate;
        break;
      }
    }
    name = `${name}.${ext}`;
  }
  return name;
}

function streamDescriptor(response, { slug, base, originalSize, startedAt }) {
  const upstreamType = response.headers.get('content-type') || '';
  const upstreamName = parseContentDisposition(response.headers.get('content-disposition') || '');
  const filename = outputFilename(upstreamName, base, upstreamType);
  const mime = mimeForFilename(filename, upstreamType);
  const length = Number(response.headers.get('content-length'));
  return {
    kind: 'stream',
    stream: Readable.fromWeb(response.body),
    filename,
    mime,
    size: Number.isFinite(length) && length > 0 ? length : null,
    originalSize,
    startedAt,
    outputCount: null,
  };
}

async function acceptUpstream(response, ctx) {
  const { slug, base, originalSize, startedAt } = ctx;

  if (response.status === 204) {
    await response.body?.cancel().catch(() => {});
    if (slug === 'pdf-to-excel') {
      throw httpError(
        422,
        'No tables were detected in this PDF. Try a PDF with clear, structured tables, or choose a more lenient table detection mode.',
        'NO_TABLES',
      );
    }
    throw httpError(
      422,
      'The engine finished without producing a file. The document may not contain the content this tool needs.',
      'EMPTY_RESULT',
    );
  }
  if (!response.ok) {
    throw await errorFromUpstream(response, slug);
  }
  if (!response.body) {
    throw httpError(502, 'The PDF engine returned an empty response. Please try again.', 'EMPTY_RESULT');
  }
  return streamDescriptor(response, ctx);
}

/* -------------------------------------------------------------------------- */
/* Split PDF (native split modes + custom range extraction)                   */
/* -------------------------------------------------------------------------- */

function parseRanges(raw) {
  const parts = String(raw || '')
    .split(/[,\n]+/)
    .map((part) => part.trim().replace(/\s*-\s*/g, '-'))
    .filter(Boolean);
  if (!parts.length) {
    throw httpError(400, 'Enter at least one page range, for example 1-3, 4-6.', 'INVALID_RANGES');
  }
  if (parts.length > 30) {
    throw httpError(400, 'You can split into up to 30 ranges at once.', 'INVALID_RANGES');
  }
  for (const part of parts) {
    const match = /^(\d+)(?:-(\d+))?$/.exec(part);
    if (!match) {
      throw httpError(400, `"${part}" isn't a valid page range. Use formats like 1-3, 5 or 8-10.`, 'INVALID_RANGES');
    }
    const start = Number(match[1]);
    const end = match[2] ? Number(match[2]) : start;
    if (start < 1 || end < start) {
      throw httpError(400, `Page range "${part}" is invalid. Ranges start at page 1 and can't run backwards.`, 'INVALID_RANGES');
    }
  }
  return parts;
}

async function processSplit({ tool, slug, fields, files, extras, base, originalSize, startedAt, config }) {
  const mode = fields.mode;
  const value = String(fields.value ?? '').trim();

  if (mode === 'ranges') {
    const ranges = parseRanges(value);
    const results = [];

    for (let index = 0; index < ranges.length; index += 1) {
      const range = ranges[index];
      const response = await postToStirling({
        endpoint: '/api/v1/general/rearrange-pages',
        fields: { pageNumbers: range, customMode: 'CUSTOM' },
        files,
        extras,
        timeoutMs: tool.timeoutMs,
        config,
      });
      if (!response.ok) throw await errorFromUpstream(response, slug);
      const buffer = Buffer.from(await response.arrayBuffer());
      if (!buffer.subarray(0, 1024).includes(Buffer.from('%PDF-'))) {
        throw httpError(502, 'The PDF engine returned an unexpected result. Please try again.', 'ENGINE_ERROR');
      }
      results.push({ range, buffer });
    }

    if (results.length === 1) {
      const { range, buffer } = results[0];
      return {
        kind: 'buffer',
        buffer,
        filename: sanitizeFilename(`${base}_pages_${range}.pdf`),
        mime: 'application/pdf',
        size: buffer.length,
        originalSize,
        startedAt,
        outputCount: 1,
      };
    }

    const zip = new JSZip();
    results.forEach(({ range, buffer }, index) => {
      const number = String(index + 1).padStart(2, '0');
      zip.file(sanitizeFilename(`${base}_${number}_${range}.pdf`), buffer);
    });
    const buffer = await zip.generateAsync({
      type: 'nodebuffer',
      compression: 'DEFLATE',
      compressionOptions: { level: 6 },
    });
    return {
      kind: 'buffer',
      buffer,
      filename: sanitizeFilename(`${base}_split.zip`),
      mime: 'application/zip',
      size: buffer.length,
      originalSize,
      startedAt,
      outputCount: results.length,
    };
  }

  let endpoint;
  let upstreamFields;

  if (mode === 'every') {
    if (!/^\d+$/.test(value) || Number(value) < 1 || Number(value) > 5000) {
      throw httpError(400, 'Enter how many pages each split file should contain (1–5000).', 'INVALID_SPLIT');
    }
    endpoint = '/api/v1/general/split-by-size-or-count';
    upstreamFields = { splitType: 1, splitValue: value };
  } else if (mode === 'files') {
    if (!/^\d+$/.test(value) || Number(value) < 2 || Number(value) > 500) {
      throw httpError(400, 'Enter how many files to split into (2–500).', 'INVALID_SPLIT');
    }
    endpoint = '/api/v1/general/split-by-size-or-count';
    upstreamFields = { splitType: 2, splitValue: value };
  } else if (mode === 'points') {
    const points = value.split(',').map((part) => part.trim()).filter(Boolean);
    if (!points.length || points.length > 100 || points.some((part) => !/^\d+$/.test(part) || Number(part) < 1 || Number(part) > 5000)) {
      throw httpError(400, 'Enter split points as page numbers separated by commas, for example 2, 5.', 'INVALID_SPLIT');
    }
    endpoint = '/api/v1/general/split-pages';
    upstreamFields = { pageNumbers: points.join(',') };
  } else {
    throw httpError(400, 'Choose a valid split mode.', 'INVALID_SPLIT');
  }

  const response = await postToStirling({
    endpoint,
    fields: upstreamFields,
    files,
    extras,
    timeoutMs: tool.timeoutMs,
    config,
  });
  return acceptUpstream(response, { slug, base, originalSize, startedAt });
}

/* -------------------------------------------------------------------------- */
/* Public entry point                                                         */
/* -------------------------------------------------------------------------- */

export async function processTool({ slug, tool, files, extras, body, config, startedAt }) {
  await validateFiles(tool, files, extras);
  const fields = coerceFields(tool, body);

  const safeFirst = sanitizeFilename(files[0]?.originalname, 'document');
  const base = baseName(safeFirst);
  const allUploads = [...files, ...Object.values(extras || {}).flat()];
  const originalSize = allUploads.reduce((sum, file) => sum + (file.size || 0), 0);

  if (tool.custom === 'split') {
    return processSplit({ tool, slug, fields, files, extras, base, originalSize, startedAt, config });
  }

  const transformed = tool.transform ? tool.transform(fields, { files, extras }) : fields;
  const upstreamFields = { ...(tool.fixed || {}), ...transformed };

  // Only forward the watermark image when an image watermark was requested.
  const callExtras = slug === 'watermark-pdf' && transformed.watermarkType !== 'image' ? {} : extras;

  const response = await postToStirling({
    endpoint: tool.endpoint,
    fields: upstreamFields,
    files,
    extras: callExtras,
    timeoutMs: tool.timeoutMs,
    config,
  });
  return acceptUpstream(response, { slug, base, originalSize, startedAt });
}
