import path from 'node:path';

/** MIME types used when serving processed files back to the browser. */
export const MIME_BY_EXT = {
  pdf: 'application/pdf',
  zip: 'application/zip',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  gif: 'image/gif',
  bmp: 'image/bmp',
  tif: 'image/tiff',
  tiff: 'image/tiff',
  doc: 'application/msword',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  odt: 'application/vnd.oasis.opendocument.text',
  rtf: 'application/rtf',
  txt: 'text/plain; charset=utf-8',
  xls: 'application/vnd.ms-excel',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  ods: 'application/vnd.oasis.opendocument.spreadsheet',
  csv: 'text/csv; charset=utf-8',
  ppt: 'application/vnd.ms-powerpoint',
  pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  odp: 'application/vnd.oasis.opendocument.presentation',
  html: 'text/html; charset=utf-8',
  htm: 'text/html; charset=utf-8',
  md: 'text/markdown; charset=utf-8',
  markdown: 'text/markdown; charset=utf-8',
  xml: 'application/xml; charset=utf-8',
  epub: 'application/epub+zip',
};

/** File type groups accepted by each tool. */
export const FILE_TYPE_EXTS = {
  pdf: ['pdf'],
  images: ['jpg', 'jpeg', 'png', 'webp', 'gif', 'bmp', 'tif', 'tiff'],
  word: ['doc', 'docx', 'odt', 'rtf', 'txt'],
  excel: ['xls', 'xlsx', 'ods', 'csv'],
  ppt: ['ppt', 'pptx', 'odp'],
  html: ['html', 'htm', 'zip'],
  markdown: ['md', 'markdown', 'zip'],
  watermarkImage: ['png', 'jpg', 'jpeg', 'webp'],
};

const ZIP_EXTS = new Set(['zip', 'docx', 'xlsx', 'pptx', 'odt', 'ods', 'odp', 'epub']);
const OLE_EXTS = new Set(['doc', 'xls', 'ppt']);
const TEXT_EXTS = new Set(['txt', 'csv', 'md', 'markdown', 'html', 'htm']);
const OLE_MAGIC = Buffer.from([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]);

export function getExt(filename) {
  return path.extname(String(filename || '')).toLowerCase().replace(/^\./, '');
}

export function stripExt(filename) {
  const ext = path.extname(filename || '');
  return ext ? filename.slice(0, -ext.length) : filename;
}

/**
 * Remove path components, control characters and characters that are unsafe
 * in filenames or HTTP headers. Keeps Unicode letters so downloads stay
 * recognisable for users around the world.
 */
export function sanitizeFilename(input, fallback = 'document') {
  let name = String(input || '').replace(/\\/g, '/');
  name = name.split('/').pop() || '';
  name = name
    .replace(/[\u0000-\u001f\u007f<>:"|?*]/g, '_')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^\.+/, '');

  if (!name) return fallback;

  const ext = path.extname(name);
  let base = ext ? name.slice(0, -ext.length) : name;
  const safeExt = ext.replace(/[^a-zA-Z0-9.]/g, '').slice(0, 12);
  if (base.length > 110) base = base.slice(0, 110).trim();
  if (!base) base = fallback;
  return `${base}${safeExt}`.slice(0, 140);
}

export function baseName(filename) {
  const clean = sanitizeFilename(filename, 'document');
  const base = stripExt(clean).trim();
  return base || 'document';
}

export function isExtAllowed(type, ext) {
  return (FILE_TYPE_EXTS[type] || []).includes(ext);
}

export function allowedExts(type) {
  return FILE_TYPE_EXTS[type] || [];
}

/**
 * Check the first bytes of an upload against its extension. This is a cheap
 * sanity check that catches mislabelled files before they reach the engine.
 */
export function isValidMagic(ext, head) {
  const h = head || Buffer.alloc(0);
  const ascii = (start, end) => h.subarray(start, end).toString('latin1');

  if (ZIP_EXTS.has(ext)) {
    return h.length >= 4 && h[0] === 0x50 && h[1] === 0x4b && [0x03, 0x05, 0x07].includes(h[2]);
  }
  if (OLE_EXTS.has(ext)) {
    return h.length >= 8 && h.subarray(0, 8).equals(OLE_MAGIC);
  }
  if (TEXT_EXTS.has(ext)) {
    if (!h.length || h.subarray(0, Math.min(h.length, 4096)).includes(0)) return false;
    if (ext === 'html' || ext === 'htm') return /<[a-z!/]/i.test(h.toString('utf8'));
    return true;
  }

  switch (ext) {
    case 'pdf':
      return h.subarray(0, Math.min(h.length, 4096)).includes(Buffer.from('%PDF-'));
    case 'jpg':
    case 'jpeg':
      return h.length >= 3 && h[0] === 0xff && h[1] === 0xd8 && h[2] === 0xff;
    case 'png':
      return h.length >= 8 && h.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
    case 'gif': {
      const sig = ascii(0, 6);
      return sig === 'GIF87a' || sig === 'GIF89a';
    }
    case 'bmp':
      return ascii(0, 2) === 'BM';
    case 'tif':
    case 'tiff':
      return (h[0] === 0x49 && h[1] === 0x49 && h[2] === 0x2a && h[3] === 0x00) ||
        (h[0] === 0x4d && h[1] === 0x4d && h[2] === 0x00 && h[3] === 0x2a);
    case 'webp':
      return ascii(0, 4) === 'RIFF' && ascii(8, 12) === 'WEBP';
    case 'rtf':
      return ascii(0, 5) === '{\\rtf';
    default:
      return false;
  }
}

/** Pick a useful Content-Type for a processed file. */
export function mimeForFilename(filename, upstreamType = '') {
  const ext = getExt(filename);
  if (MIME_BY_EXT[ext]) return MIME_BY_EXT[ext];
  const type = String(upstreamType || '').split(';')[0].trim().toLowerCase();
  if (type && type !== 'application/octet-stream' && !type.includes('json')) return type;
  return 'application/octet-stream';
}

/** Build a safe Content-Disposition value that supports Unicode names. */
export function contentDisposition(filename) {
  const safe = sanitizeFilename(filename, 'download');
  const ascii = safe
    .normalize('NFKD')
    .replace(/[^\x20-\x7e]/g, '_')
    .replace(/["\\]/g, '_');
  return `attachment; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(safe)}`;
}

/** Read a small prefix of a file for magic-byte checks. */
export async function readHead(filePath, length = 4096) {
  const { open } = await import('node:fs/promises');
  const handle = await open(filePath, 'r');
  try {
    const buffer = Buffer.alloc(length);
    const { bytesRead } = await handle.read(buffer, 0, length, 0);
    return buffer.subarray(0, bytesRead);
  } finally {
    await handle.close();
  }
}
