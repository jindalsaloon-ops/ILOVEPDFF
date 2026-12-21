import { httpError } from './errors.js';

/**
 * Server-side tool catalog.
 *
 * Each tool is a strict allow-list: only the files and options described here
 * can reach the Stirling PDF engine. The frontend has its own catalogue with
 * presentation metadata; both use the same slugs.
 */
export const TOOLS = {
  'merge-pdf': {
    endpoint: '/api/v1/general/merge-pdfs',
    files: { type: 'pdf', min: 2, max: 20 },
    fields: {
      generateBookmarks: { type: 'bool', default: false, label: 'Create bookmarks' },
      generateTocPage: { type: 'bool', default: false, label: 'Add table of contents page' },
    },
    fixed: { sortType: 'orderProvided', removeCertSign: true },
    timeoutMs: 300_000,
  },

  'split-pdf': {
    custom: 'split',
    files: { type: 'pdf', min: 1, max: 1 },
    fields: {
      mode: { type: 'enum', values: ['ranges', 'every', 'files', 'points'], default: 'ranges', label: 'Split mode' },
      value: { type: 'string', required: true, maxLength: 400, label: 'Split value' },
    },
    timeoutMs: 300_000,
  },

  'compress-pdf': {
    endpoint: '/api/v1/misc/compress-pdf',
    files: { type: 'pdf', min: 1, max: 1 },
    fields: {
      optimizeLevel: { type: 'int', default: 6, min: 1, max: 9, label: 'Compression level' },
      grayscale: { type: 'bool', default: false, label: 'Convert to grayscale' },
      linearize: { type: 'bool', default: false, label: 'Optimise for web viewing' },
      normalize: { type: 'bool', default: false, label: 'Normalise content' },
    },
    timeoutMs: 300_000,
  },

  'organize-pdf': {
    endpoint: '/api/v1/general/rearrange-pages',
    files: { type: 'pdf', min: 1, max: 1 },
    fields: {
      pageNumbers: {
        type: 'string',
        required: true,
        maxLength: 100_000,
        pattern: /^\d+(,\d+)*$/,
        label: 'Page order',
      },
    },
    fixed: { customMode: 'CUSTOM' },
    timeoutMs: 180_000,
  },

  'rotate-pdf': {
    endpoint: '/api/v1/general/rotate-pdf',
    files: { type: 'pdf', min: 1, max: 1 },
    fields: {
      angle: { type: 'enum', values: ['90', '180', '270'], default: '90', label: 'Rotation angle' },
    },
    timeoutMs: 120_000,
  },

  'pdf-to-word': {
    endpoint: '/api/v1/convert/pdf/word',
    files: { type: 'pdf', min: 1, max: 1 },
    fields: {
      outputFormat: { type: 'enum', values: ['docx', 'odt'], default: 'docx', label: 'Output format' },
    },
    timeoutMs: 300_000,
  },

  'pdf-to-jpg': {
    endpoint: '/api/v1/convert/pdf/img',
    files: { type: 'pdf', min: 1, max: 1 },
    fields: {
      imageFormat: { type: 'enum', values: ['jpg', 'png'], default: 'jpg', label: 'Image format' },
      singleOrMultiple: { type: 'enum', values: ['multiple', 'single'], default: 'multiple', label: 'Output pages' },
      colorType: { type: 'enum', values: ['color', 'greyscale', 'blackwhite'], default: 'color', label: 'Colour mode' },
      dpi: { type: 'int', default: 150, min: 72, max: 600, label: 'Resolution (DPI)' },
    },
    fixed: { pageNumbers: 'all' },
    timeoutMs: 300_000,
  },

  'pdf-to-powerpoint': {
    endpoint: '/api/v1/convert/pdf/presentation',
    files: { type: 'pdf', min: 1, max: 1 },
    fields: {
      outputFormat: { type: 'enum', values: ['pptx', 'ppt', 'odp'], default: 'pptx', label: 'Output format' },
    },
    timeoutMs: 300_000,
  },

  'pdf-to-excel': {
    endpoint: '/api/v1/convert/pdf/xlsx',
    files: { type: 'pdf', min: 1, max: 1 },
    fields: {
      tableDetection: { type: 'enum', values: ['STRICT', 'BALANCED', 'LENIENT'], default: 'BALANCED', label: 'Table detection' },
    },
    fixed: { pageNumbers: 'all' },
    timeoutMs: 300_000,
  },

  'pdf-to-text': {
    endpoint: '/api/v1/convert/pdf/text',
    files: { type: 'pdf', min: 1, max: 1 },
    fields: {
      outputFormat: { type: 'enum', values: ['txt', 'rtf'], default: 'txt', label: 'Output format' },
    },
    timeoutMs: 180_000,
  },

  'pdf-to-pdfa': {
    endpoint: '/api/v1/convert/pdf/pdfa',
    files: { type: 'pdf', min: 1, max: 1 },
    fields: {
      outputFormat: {
        type: 'enum',
        values: ['pdfa-2b', 'pdfa-1', 'pdfa-3b', 'pdfx'],
        default: 'pdfa-2b',
        label: 'Archive standard',
      },
    },
    timeoutMs: 300_000,
  },

  'jpg-to-pdf': {
    endpoint: '/api/v1/convert/img/pdf',
    files: { type: 'images', min: 1, max: 50 },
    fields: {
      fitOption: {
        type: 'enum',
        values: ['fitDocumentToPage', 'fitDocumentToImage', 'fillPage'],
        default: 'fitDocumentToPage',
        label: 'Page fit',
      },
      colorType: { type: 'enum', values: ['color', 'greyscale'], default: 'color', label: 'Colour mode' },
      autoRotate: { type: 'bool', default: false, label: 'Auto-rotate photos' },
    },
    timeoutMs: 300_000,
  },

  'word-to-pdf': {
    endpoint: '/api/v1/convert/file/pdf',
    files: { type: 'word', min: 1, max: 1 },
    fields: {},
    timeoutMs: 300_000,
  },

  'excel-to-pdf': {
    endpoint: '/api/v1/convert/file/pdf',
    files: { type: 'excel', min: 1, max: 1 },
    fields: {},
    timeoutMs: 300_000,
  },

  'powerpoint-to-pdf': {
    endpoint: '/api/v1/convert/file/pdf',
    files: { type: 'ppt', min: 1, max: 1 },
    fields: {},
    timeoutMs: 300_000,
  },

  'html-to-pdf': {
    endpoint: '/api/v1/convert/html/pdf',
    files: { type: 'html', min: 1, max: 1 },
    fields: {
      zoom: { type: 'number', default: 1, min: 0.5, max: 2.5, label: 'Zoom' },
    },
    timeoutMs: 180_000,
  },

  'markdown-to-pdf': {
    endpoint: '/api/v1/convert/markdown/pdf',
    files: { type: 'markdown', min: 1, max: 1 },
    fields: {},
    timeoutMs: 180_000,
  },

  'watermark-pdf': {
    endpoint: '/api/v1/security/add-watermark',
    files: { type: 'pdf', min: 1, max: 1 },
    extraFiles: {
      watermarkImage: { type: 'watermarkImage', max: 1, label: 'Watermark image' },
    },
    fields: {
      watermarkType: { type: 'enum', values: ['text', 'image'], default: 'text', label: 'Watermark type' },
      watermarkText: { type: 'string', maxLength: 120, label: 'Watermark text' },
      fontSize: { type: 'number', default: 48, min: 6, max: 400, label: 'Size' },
      rotation: { type: 'number', default: 45, min: -180, max: 180, label: 'Rotation' },
      opacity: { type: 'number', default: 0.25, min: 0.05, max: 1, label: 'Opacity' },
      customColor: {
        type: 'string',
        default: '#F0443E',
        pattern: /^#[0-9a-fA-F]{6}$/,
        label: 'Colour',
      },
      widthSpacer: { type: 'int', default: 100, min: 0, max: 500, label: 'Horizontal spacing' },
      heightSpacer: { type: 'int', default: 100, min: 0, max: 500, label: 'Vertical spacing' },
      convertPDFToImage: { type: 'bool', default: false, label: 'Flatten watermark into pages' },
    },
    transform(fields, ctx) {
      const hasImage = (ctx.extras?.watermarkImage || []).length > 0;
      const shared = {
        fontSize: fields.fontSize,
        rotation: fields.rotation,
        opacity: fields.opacity,
        widthSpacer: fields.widthSpacer,
        heightSpacer: fields.heightSpacer,
        convertPDFToImage: fields.convertPDFToImage,
      };
      if (fields.watermarkType === 'image') {
        if (!hasImage) throw httpError(400, 'Add a watermark image (PNG, JPG or WebP) to continue.', 'MISSING_WATERMARK_IMAGE');
        return { ...shared, watermarkType: 'image' };
      }
      const text = (fields.watermarkText || '').trim();
      if (!text) throw httpError(400, 'Enter the watermark text to continue.', 'MISSING_WATERMARK_TEXT');
      return {
        ...shared,
        watermarkType: 'text',
        watermarkText: text,
        alphabet: 'roman',
        customColor: fields.customColor,
      };
    },
    timeoutMs: 300_000,
  },

  'page-numbers': {
    endpoint: '/api/v1/misc/add-page-numbers',
    files: { type: 'pdf', min: 1, max: 1 },
    fields: {
      position: { type: 'enum', values: ['1', '2', '3', '4', '5', '6', '7', '8', '9'], default: '8', label: 'Position' },
      fontType: { type: 'enum', values: ['helvetica', 'times', 'courier'], default: 'helvetica', label: 'Font' },
      customText: { type: 'string', default: 'Page {n} of {total}', maxLength: 80, label: 'Number format' },
      pagesToNumber: {
        type: 'string',
        default: 'all',
        maxLength: 200,
        pattern: /^(all|\d+(\s*-\s*\d+)?(\s*,\s*\d+(\s*-\s*\d+)?)*)$/i,
        label: 'Pages to number',
      },
      startingNumber: { type: 'int', default: 1, min: 0, max: 100_000, label: 'Starting number' },
      fontSize: { type: 'number', default: 12, min: 6, max: 72, label: 'Font size' },
      fontColor: { type: 'string', default: '#111827', pattern: /^#[0-9a-fA-F]{6}$/, label: 'Font colour' },
      customMargin: { type: 'enum', values: ['small', 'medium', 'large', 'x-large'], default: 'medium', label: 'Margin' },
      zeroPad: { type: 'int', default: 0, min: 0, max: 12, label: 'Zero padding' },
    },
    timeoutMs: 180_000,
  },

  'protect-pdf': {
    endpoint: '/api/v1/security/add-password',
    files: { type: 'pdf', min: 1, max: 1 },
    fields: {
      password: { type: 'string', required: true, trim: false, maxLength: 128, label: 'Password', secret: true },
      ownerPassword: { type: 'string', trim: false, maxLength: 128, label: 'Permissions password', secret: true },
      allowPrinting: { type: 'bool', default: true, label: 'Allow printing' },
      allowCopying: { type: 'bool', default: true, label: 'Allow copying' },
      allowEditing: { type: 'bool', default: true, label: 'Allow editing' },
    },
    transform(fields) {
      const restrictions = !fields.allowPrinting || !fields.allowCopying || !fields.allowEditing;
      if (fields.password.length < 1) {
        throw httpError(400, 'Enter a password to protect the PDF.', 'MISSING_PASSWORD');
      }
      if (fields.ownerPassword && fields.ownerPassword === fields.password) {
        throw httpError(400, 'The permissions password must be different from the document password.', 'PASSWORDS_MATCH');
      }
      if (restrictions && !fields.ownerPassword) {
        throw httpError(
          400,
          'Add a permissions (owner) password to apply printing, copying or editing restrictions.',
          'OWNER_PASSWORD_REQUIRED',
        );
      }
      const out = {
        password: fields.password,
        keyLength: 256,
        preserveExisting: false,
        preventPrinting: !fields.allowPrinting,
        preventPrintingFaithful: !fields.allowPrinting,
        preventExtractContent: !fields.allowCopying,
        preventExtractForAccessibility: false,
        preventModify: !fields.allowEditing,
        preventModifyAnnotations: !fields.allowEditing,
        preventAssembly: !fields.allowEditing,
        preventFillInForm: !fields.allowEditing,
      };
      if (fields.ownerPassword) out.ownerPassword = fields.ownerPassword;
      return out;
    },
    timeoutMs: 180_000,
  },

  'unlock-pdf': {
    endpoint: '/api/v1/security/remove-password',
    files: { type: 'pdf', min: 1, max: 1 },
    fields: {
      password: { type: 'string', required: true, trim: false, maxLength: 128, label: 'Password', secret: true },
    },
    transform(fields) {
      return { password: fields.password, removeAll: true };
    },
    timeoutMs: 180_000,
  },

  'redact-pdf': {
    endpoint: '/api/v1/security/auto-redact',
    files: { type: 'pdf', min: 1, max: 1 },
    fields: {
      listOfText: { type: 'string', required: true, maxLength: 5000, label: 'Text to redact' },
      useRegex: { type: 'bool', default: false, label: 'Use regular expressions' },
      wholeWordSearch: { type: 'bool', default: true, label: 'Whole words only' },
      caseSensitive: { type: 'bool', default: false, label: 'Case sensitive' },
      redactColor: { type: 'string', default: '#000000', pattern: /^#[0-9a-fA-F]{6}$/, label: 'Redaction colour' },
      customPadding: { type: 'number', default: 2, min: 0, max: 50, label: 'Padding' },
      convertPDFToImage: { type: 'bool', default: false, label: 'Flatten pages to images' },
    },
    timeoutMs: 300_000,
  },

  'ocr-pdf': {
    endpoint: '/api/v1/misc/ocr-pdf',
    files: { type: 'pdf', min: 1, max: 1 },
    fields: {
      languages: {
        type: 'list',
        values: ['eng', 'deu', 'fra', 'por', 'chi_sim'],
        default: ['eng'],
        minItems: 1,
        label: 'OCR languages',
      },
      ocrType: { type: 'enum', values: ['skip-text', 'force-ocr'], default: 'skip-text', label: 'OCR mode' },
      deskew: { type: 'bool', default: true, label: 'Straighten skewed pages' },
      rotatePages: { type: 'bool', default: true, label: 'Auto-rotate pages' },
      clean: { type: 'bool', default: false, label: 'Clean scan artefacts' },
    },
    transform(fields) {
      return {
        languages: fields.languages,
        ocrType: fields.ocrType,
        ocrRenderType: 'hocr',
        deskew: fields.deskew,
        rotatePages: fields.rotatePages,
        clean: fields.clean,
        cleanFinal: false,
        sidecar: false,
        removeImagesAfter: false,
      };
    },
    timeoutMs: 900_000,
  },

  'repair-pdf': {
    endpoint: '/api/v1/misc/repair',
    files: { type: 'pdf', min: 1, max: 1 },
    fields: {},
    timeoutMs: 180_000,
  },
};

export function getTool(slug) {
  return Object.prototype.hasOwnProperty.call(TOOLS, slug) ? TOOLS[slug] : null;
}
