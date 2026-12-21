import { useState } from 'react';
import {
  Check,
  Eye,
  EyeOff,
  FileText,
  Image as ImageIcon,
  Layers,
  LockKeyhole,
  RotateCcw,
  RotateCw,
  Scissors,
  ShieldCheck,
} from 'lucide-react';
import type { SelectedFile } from '../components/FileList';
import { FileList } from '../components/FileList';
import { Dropzone } from '../components/Dropzone';
import {
  Callout,
  ColorPicker,
  Field,
  OptionCards,
  RangeField,
  Segmented,
  Toggle,
} from '../components/ui';
import { cx } from '../lib/format';

export type OptionsState = Record<string, any>;

export interface ToolOptionsProps {
  slug: string;
  options: OptionsState;
  setOption: (name: string, value: any) => void;
  files: SelectedFile[];
  extraFiles: Record<string, SelectedFile | null>;
  setExtraFile: (name: string, file: File | null) => void;
  disabled?: boolean;
  maxFileSizeMb: number;
  pageCount?: number | null;
  pageCountLoading?: boolean;
}

/** Fields accepted by the backend for each tool. Anything else is UI-only state. */
export const SERVER_FIELDS: Record<string, string[]> = {
  'merge-pdf': ['generateBookmarks', 'generateTocPage'],
  'split-pdf': ['mode', 'value'],
  'compress-pdf': ['optimizeLevel', 'grayscale', 'linearize', 'normalize'],
  'rotate-pdf': ['angle'],
  'pdf-to-word': ['outputFormat'],
  'pdf-to-jpg': ['imageFormat', 'singleOrMultiple', 'colorType', 'dpi'],
  'pdf-to-powerpoint': ['outputFormat'],
  'pdf-to-excel': ['tableDetection'],
  'pdf-to-text': ['outputFormat'],
  'pdf-to-pdfa': ['outputFormat'],
  'jpg-to-pdf': ['fitOption', 'colorType', 'autoRotate'],
  'word-to-pdf': [],
  'excel-to-pdf': [],
  'powerpoint-to-pdf': [],
  'html-to-pdf': ['zoom'],
  'markdown-to-pdf': [],
  'watermark-pdf': [
    'watermarkType',
    'watermarkText',
    'fontSize',
    'rotation',
    'opacity',
    'customColor',
    'widthSpacer',
    'heightSpacer',
    'convertPDFToImage',
  ],
  'page-numbers': [
    'position',
    'fontType',
    'customText',
    'pagesToNumber',
    'startingNumber',
    'fontSize',
    'fontColor',
    'customMargin',
    'zeroPad',
  ],
  'protect-pdf': ['password', 'ownerPassword', 'allowPrinting', 'allowCopying', 'allowEditing'],
  'unlock-pdf': ['password'],
  'redact-pdf': [
    'listOfText',
    'useRegex',
    'wholeWordSearch',
    'caseSensitive',
    'redactColor',
    'customPadding',
    'convertPDFToImage',
  ],
  'ocr-pdf': ['languages', 'ocrType', 'deskew', 'rotatePages', 'clean'],
  'repair-pdf': [],
};

export function defaultOptionsFor(slug: string): OptionsState {
  switch (slug) {
    case 'merge-pdf':
      return { generateBookmarks: false, generateTocPage: false };
    case 'split-pdf':
      return { mode: 'ranges', value: '' };
    case 'compress-pdf':
      return { optimizeLevel: 6, grayscale: false, linearize: false, normalize: false };
    case 'rotate-pdf':
      return { angle: '90' };
    case 'pdf-to-word':
      return { outputFormat: 'docx' };
    case 'pdf-to-jpg':
      return { imageFormat: 'jpg', singleOrMultiple: 'multiple', colorType: 'color', dpi: 150 };
    case 'pdf-to-powerpoint':
      return { outputFormat: 'pptx' };
    case 'pdf-to-excel':
      return { tableDetection: 'BALANCED' };
    case 'pdf-to-text':
      return { outputFormat: 'txt' };
    case 'pdf-to-pdfa':
      return { outputFormat: 'pdfa-2b' };
    case 'jpg-to-pdf':
      return { fitOption: 'fitDocumentToPage', colorType: 'color', autoRotate: false };
    case 'html-to-pdf':
      return { zoom: 1 };
    case 'watermark-pdf':
      return {
        watermarkType: 'text',
        watermarkText: 'CONFIDENTIAL',
        fontSize: 56,
        rotation: 45,
        opacity: 0.22,
        customColor: '#F0443E',
        widthSpacer: 110,
        heightSpacer: 110,
        convertPDFToImage: false,
      };
    case 'page-numbers':
      return {
        position: '8',
        fontType: 'helvetica',
        customText: 'Page {n} of {total}',
        pagesToNumber: 'all',
        startingNumber: 1,
        fontSize: 12,
        fontColor: '#111827',
        customMargin: 'medium',
        zeroPad: 0,
      };
    case 'protect-pdf':
      return {
        password: '',
        confirmPassword: '',
        ownerPassword: '',
        allowPrinting: true,
        allowCopying: true,
        allowEditing: true,
      };
    case 'unlock-pdf':
      return { password: '' };
    case 'redact-pdf':
      return {
        listOfText: '',
        useRegex: false,
        wholeWordSearch: true,
        caseSensitive: false,
        redactColor: '#000000',
        customPadding: 2,
        convertPDFToImage: false,
      };
    case 'ocr-pdf':
      return { languages: ['eng'], ocrType: 'skip-text', deskew: true, rotatePages: true, clean: false };
    default:
      return {};
  }
}

export function buildFields(slug: string, options: OptionsState): Record<string, any> {
  const fields: Record<string, any> = {};
  for (const name of SERVER_FIELDS[slug] || []) {
    let value = options[name];
    if (name === 'value') value = String(value ?? '').trim();
    if (name === 'watermarkText') value = String(value ?? '').trim();
    if (name === 'listOfText') value = String(value ?? '').trim();
    if (name === 'pagesToNumber') value = String(value ?? 'all').trim() || 'all';
    if (value !== undefined && value !== null) fields[name] = value;
  }
  if (slug === 'protect-pdf') {
    fields.ownerPassword = String(options.ownerPassword || '');
  }
  return fields;
}

const PAGES_PATTERN = /^(all|\d+(\s*-\s*\d+)?(\s*,\s*\d+(\s*-\s*\d+)?)*)$/i;

export function validateTool(slug: string, options: OptionsState, extraFiles: Record<string, SelectedFile | null>): string | null {
  switch (slug) {
    case 'split-pdf': {
      const value = String(options.value ?? '').trim();
      if (!value) return 'Enter how you want to split the PDF.';
      if (options.mode === 'ranges') {
        const parts = value.split(/[,\n]+/).map((p) => p.trim()).filter(Boolean);
        if (!parts.length) return 'Enter at least one page range, for example 1-3, 4-6.';
        for (const part of parts) {
          const match = /^(\d+)(?:\s*-\s*(\d+))?$/.exec(part);
          if (!match) return `"${part}" isn't a valid page range. Use formats like 1-3, 5 or 8-10.`;
          const start = Number(match[1]);
          const end = match[2] ? Number(match[2]) : start;
          if (start < 1 || end < start) return `Page range "${part}" is invalid. Ranges start at page 1 and can't run backwards.`;
        }
      } else if (options.mode === 'every') {
        const n = Number(value);
        if (!Number.isInteger(n) || n < 1 || n > 5000) return 'Enter how many pages each split file should contain (1–5000).';
      } else if (options.mode === 'files') {
        const n = Number(value);
        if (!Number.isInteger(n) || n < 2 || n > 500) return 'Enter how many files to split into (2–500).';
      } else if (options.mode === 'points') {
        const parts = value.split(',').map((p) => p.trim()).filter(Boolean);
        if (!parts.length || parts.some((p) => !/^\d+$/.test(p) || Number(p) < 1)) {
          return 'Enter split points as page numbers separated by commas, for example 2, 5.';
        }
      }
      return null;
    }
    case 'watermark-pdf':
      if (options.watermarkType === 'image') {
        if (!extraFiles.watermarkImage) return 'Add a watermark image (PNG, JPG or WebP) to continue.';
      } else if (!String(options.watermarkText || '').trim()) {
        return 'Enter the watermark text to continue.';
      }
      return null;
    case 'protect-pdf': {
      const password = String(options.password || '');
      const confirm = String(options.confirmPassword || '');
      const owner = String(options.ownerPassword || '');
      const restrictions = !options.allowPrinting || !options.allowCopying || !options.allowEditing;
      if (!password) return 'Enter a password to protect the PDF.';
      if (password !== confirm) return "The passwords don't match. Re-type them to confirm.";
      if (owner && owner === password) return 'The permissions password must be different from the document password.';
      if (restrictions && !owner) return 'Add a permissions (owner) password to apply printing, copying or editing restrictions.';
      return null;
    }
    case 'unlock-pdf':
      if (!String(options.password || '')) return 'Enter the PDF password to unlock it.';
      return null;
    case 'redact-pdf':
      if (!String(options.listOfText || '').trim()) return 'Enter at least one word, phrase or pattern to redact.';
      return null;
    case 'ocr-pdf':
      if (!Array.isArray(options.languages) || options.languages.length === 0) return 'Select at least one OCR language.';
      return null;
    case 'page-numbers': {
      const pages = String(options.pagesToNumber || 'all').trim();
      if (!PAGES_PATTERN.test(pages)) return 'Pages must be "all" or a list like 1,3-5,7.';
      return null;
    }
    default:
      return null;
  }
}

export const PROCESSING_HINTS: Record<string, string> = {
  'merge-pdf': 'Combining your files in the order shown.',
  'compress-pdf': 'Optimising fonts and images — complex PDFs take a little longer.',
  'ocr-pdf': 'OCR reads the document page by page. Long scans can take a minute or two.',
  'pdf-to-word': 'Rebuilding your document as an editable file.',
  'pdf-to-powerpoint': 'Turning each page into a slide.',
  'pdf-to-excel': 'Looking for tables and turning them into spreadsheet rows.',
  'repair-pdf': 'Rebuilding the PDF structure.',
  'jpg-to-pdf': 'Placing your images on PDF pages.',
  'redact-pdf': 'Finding and permanently removing the selected text.',
};

/* ------------------------------ Small inputs ----------------------------- */

function PasswordInput({
  id,
  value,
  onChange,
  placeholder,
  disabled,
  autoComplete = 'new-password',
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  autoComplete?: string;
}) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="password-wrap">
      <input
        id={id}
        className="input input-password"
        type={visible ? 'text' : 'password'}
        value={value}
        placeholder={placeholder}
        disabled={disabled}
        autoComplete={autoComplete}
        spellCheck={false}
        onChange={(event) => onChange(event.target.value)}
      />
      <button
        type="button"
        className="password-toggle"
        aria-label={visible ? 'Hide password' : 'Show password'}
        aria-pressed={visible}
        disabled={disabled}
        onClick={() => setVisible((v) => !v)}
      >
        {visible ? <EyeOff size={17} aria-hidden="true" /> : <Eye size={17} aria-hidden="true" />}
      </button>
    </div>
  );
}

/* ------------------------------- Merge ----------------------------------- */

function MergeOptions({ options, setOption, disabled }: ToolOptionsProps) {
  return (
    <div className="options-stack">
      <h3 className="options-heading">Document options</h3>
      <Toggle
        checked={Boolean(options.generateBookmarks)}
        onChange={(value) => setOption('generateBookmarks', value)}
        label="Create a bookmark for each file"
        description="Adds a chapter bookmark using each file's name, so readers can jump between documents."
        disabled={disabled}
      />
      <Toggle
        checked={Boolean(options.generateTocPage)}
        onChange={(value) => setOption('generateTocPage', value)}
        label="Add a table of contents page"
        description="Places a clickable contents page at the front of the merged PDF."
        disabled={disabled}
      />
    </div>
  );
}

/* ------------------------------- Split ----------------------------------- */

const SPLIT_MODES = [
  { value: 'ranges' as const, title: 'Custom ranges', description: 'Pick page ranges like 1-3, 4-6. Each becomes its own PDF.', badge: 'Flexible', icon: <Layers size={18} /> },
  { value: 'every' as const, title: 'Every N pages', description: 'Split into equal chunks of N pages each.', icon: <FileText size={18} /> },
  { value: 'files' as const, title: 'Fixed number of files', description: 'Divide the PDF into a set number of documents.', icon: <Scissors size={18} /> },
  { value: 'points' as const, title: 'Split after pages', description: 'Cut after specific pages, for example 2, 5.', icon: <Layers size={18} /> },
];

function SplitOptions({ options, setOption, disabled, pageCount, pageCountLoading }: ToolOptionsProps) {
  const mode = options.mode as string;
  const countLabel = pageCountLoading
    ? 'Checking how many pages this PDF has…'
    : pageCount
      ? `This PDF has ${pageCount} page${pageCount === 1 ? '' : 's'}.`
      : null;

  return (
    <div className="options-stack">
      <h3 className="options-heading">How should we split it?</h3>
      <OptionCards
        name="split-mode"
        value={mode}
        onChange={(value) => {
          setOption('mode', value);
          setOption('value', '');
        }}
        options={SPLIT_MODES}
        columns={2}
        disabled={disabled}
        ariaLabel="Split mode"
      />

      {mode === 'ranges' ? (
        <Field
          label="Page ranges"
          htmlFor="split-value"
          hint="Separate ranges with commas. A single range extracts those pages as one PDF; two or more ranges are packed into a ZIP."
        >
          <input
            id="split-value"
            className="input"
            type="text"
            inputMode="numeric"
            placeholder={pageCount && pageCount > 2 ? `1-${Math.ceil(pageCount / 2)}, ${Math.ceil(pageCount / 2) + 1}-${pageCount}` : '1-3, 4-6, 8'}
            value={options.value}
            disabled={disabled}
            onChange={(event) => setOption('value', event.target.value)}
          />
        </Field>
      ) : null}

      {mode === 'every' ? (
        <Field label="Pages per file" htmlFor="split-value" hint="Every file will contain this many pages (the last one may have fewer).">
          <div className="input-suffix-wrap">
            <input
              id="split-value"
              className="input"
              type="number"
              min={1}
              max={5000}
              placeholder="2"
              value={options.value}
              disabled={disabled}
              onChange={(event) => setOption('value', event.target.value)}
            />
            <span className="input-suffix">pages / file</span>
          </div>
        </Field>
      ) : null}

      {mode === 'files' ? (
        <Field label="Number of files" htmlFor="split-value" hint="The pages are divided as evenly as possible between the files.">
          <div className="input-suffix-wrap">
            <input
              id="split-value"
              className="input"
              type="number"
              min={2}
              max={500}
              placeholder="2"
              value={options.value}
              disabled={disabled}
              onChange={(event) => setOption('value', event.target.value)}
            />
            <span className="input-suffix">files</span>
          </div>
        </Field>
      ) : null}

      {mode === 'points' ? (
        <Field
          label="Split after pages"
          htmlFor="split-value"
          hint="Enter page numbers separated by commas. For example, 2, 5 gives pages 1–2, 3–5 and 6 onward."
        >
          <input
            id="split-value"
            className="input"
            type="text"
            inputMode="numeric"
            placeholder="2, 5"
            value={options.value}
            disabled={disabled}
            onChange={(event) => setOption('value', event.target.value)}
          />
        </Field>
      ) : null}

      {countLabel ? <p className="inline-hint">{countLabel}</p> : null}
    </div>
  );
}

/* ------------------------------ Compress --------------------------------- */

const COMPRESS_LEVELS = [
  { value: '3', title: 'Less compression', description: 'Best visual quality with a modest size reduction.', icon: <Layers size={18} /> },
  { value: '6', title: 'Recommended', description: 'Good quality and a noticeably smaller file.', badge: 'Balanced', icon: <Check size={18} /> },
  { value: '9', title: 'Extreme', description: 'Smallest possible file. Best for email and the web.', icon: <ShieldCheck size={18} /> },
];

function CompressOptions({ options, setOption, disabled }: ToolOptionsProps) {
  return (
    <div className="options-stack">
      <h3 className="options-heading">Compression level</h3>
      <OptionCards
        name="compress-level"
        value={String(options.optimizeLevel)}
        onChange={(value) => setOption('optimizeLevel', Number(value))}
        options={COMPRESS_LEVELS}
        columns={3}
        disabled={disabled}
        ariaLabel="Compression level"
      />

      <div className="options-divider" />
      <h3 className="options-heading">Extra savings</h3>
      <Toggle
        checked={Boolean(options.grayscale)}
        onChange={(value) => setOption('grayscale', value)}
        label="Convert to grayscale"
        description="Removes colour to reduce size further. Great for text documents."
        disabled={disabled}
      />
      <Toggle
        checked={Boolean(options.linearize)}
        onChange={(value) => setOption('linearize', value)}
        label="Optimise for fast web view"
        description="Linearises the PDF so the first page can appear before the whole file downloads."
        disabled={disabled}
      />
      <Toggle
        checked={Boolean(options.normalize)}
        onChange={(value) => setOption('normalize', value)}
        label="Normalise page content"
        description="Rewrites page content for better compatibility with other PDF readers."
        disabled={disabled}
      />
    </div>
  );
}

/* ------------------------------- Rotate ---------------------------------- */

const ROTATE_OPTIONS = [
  { value: '90' as const, title: '90° right', description: 'Quarter turn clockwise.', icon: <RotateCw size={20} /> },
  { value: '180' as const, title: '180°', description: 'Turn upside down.', icon: <RotateCw size={20} style={{ transform: 'rotate(45deg)' }} /> },
  { value: '270' as const, title: '90° left', description: 'Quarter turn anticlockwise.', icon: <RotateCcw size={20} /> },
];

function RotateOptions({ options, setOption, disabled }: ToolOptionsProps) {
  const angle = Number(options.angle) || 90;
  return (
    <div className="options-stack">
      <h3 className="options-heading">Choose a rotation</h3>
      <div className="rotate-layout">
        <div className="rotate-stage" aria-hidden="true">
          <div className="rotate-sheet" style={{ transform: `rotate(${angle}deg)` }}>
            <span className="rotate-sheet-tag">PDF</span>
            <span className="rotate-sheet-line" />
            <span className="rotate-sheet-line short" />
            <span className="rotate-sheet-line" />
            <span className="rotate-sheet-block" />
          </div>
        </div>
        <div className="rotate-controls">
          <OptionCards
            name="rotate-angle"
            value={String(angle)}
            onChange={(value) => setOption('angle', value)}
            options={ROTATE_OPTIONS}
            columns={3}
            disabled={disabled}
            ariaLabel="Rotation angle"
          />
          <p className="inline-hint">Every page is rotated clockwise by the chosen angle.</p>
        </div>
      </div>
    </div>
  );
}

/* --------------------------- Convert from PDF ---------------------------- */

function PdfToWordOptions({ options, setOption, disabled }: ToolOptionsProps) {
  return (
    <div className="options-stack">
      <h3 className="options-heading">Output format</h3>
      <OptionCards
        name="word-format"
        value={options.outputFormat}
        onChange={(value) => setOption('outputFormat', value)}
        options={[
          { value: 'docx', title: 'Word document', description: 'DOCX — opens in Microsoft Word, Google Docs and LibreOffice.', badge: 'Recommended' },
          { value: 'odt', title: 'OpenDocument', description: 'ODT — ideal for LibreOffice and OpenOffice.' },
        ]}
        columns={2}
        disabled={disabled}
        ariaLabel="Word output format"
      />
      <Callout tone="info">Complex layouts, columns and tables may shift slightly when converted. Check the result before sharing.</Callout>
    </div>
  );
}

function PdfToJpgOptions({ options, setOption, disabled }: ToolOptionsProps) {
  return (
    <div className="options-stack">
      <h3 className="options-heading">Image format</h3>
      <OptionCards
        name="image-format"
        value={options.imageFormat}
        onChange={(value) => setOption('imageFormat', value)}
        options={[
          { value: 'jpg', title: 'JPG', description: 'Small, universally supported photos and pages.', badge: 'Recommended' },
          { value: 'png', title: 'PNG', description: 'Lossless quality with crisp text and lines.' },
        ]}
        columns={2}
        disabled={disabled}
        ariaLabel="Image format"
      />

      <h3 className="options-heading">Pages to images</h3>
      <OptionCards
        name="image-pages"
        value={options.singleOrMultiple}
        onChange={(value) => setOption('singleOrMultiple', value)}
        options={[
          { value: 'multiple', title: 'Separate images', description: 'One image per page, delivered in a ZIP archive.', badge: 'Recommended' },
          { value: 'single', title: 'One long image', description: 'All pages stacked into a single tall image.' },
        ]}
        columns={2}
        disabled={disabled}
        ariaLabel="Pages to images"
      />

      <div className="field-grid">
        <Field label="Resolution" htmlFor="jpg-dpi" hint="Higher DPI means sharper images and larger files.">
          <select
            id="jpg-dpi"
            className="select"
            value={String(options.dpi)}
            disabled={disabled}
            onChange={(event) => setOption('dpi', Number(event.target.value))}
          >
            <option value="72">Screen — 72 DPI</option>
            <option value="150">Standard — 150 DPI</option>
            <option value="300">High quality — 300 DPI</option>
            <option value="600">Print — 600 DPI</option>
          </select>
        </Field>
        <Field label="Colour" htmlFor="jpg-color">
          <select
            id="jpg-color"
            className="select"
            value={options.colorType}
            disabled={disabled}
            onChange={(event) => setOption('colorType', event.target.value)}
          >
            <option value="color">Colour</option>
            <option value="greyscale">Grayscale</option>
            <option value="blackwhite">Black &amp; white</option>
          </select>
        </Field>
      </div>
    </div>
  );
}

function PdfToPowerPointOptions({ options, setOption, disabled }: ToolOptionsProps) {
  return (
    <div className="options-stack">
      <h3 className="options-heading">Presentation format</h3>
      <OptionCards
        name="ppt-format"
        value={options.outputFormat}
        onChange={(value) => setOption('outputFormat', value)}
        options={[
          { value: 'pptx', title: 'PowerPoint', description: 'PPTX — modern PowerPoint and Google Slides.', badge: 'Recommended' },
          { value: 'ppt', title: 'Legacy PowerPoint', description: 'PPT — for older versions of PowerPoint.' },
          { value: 'odp', title: 'OpenDocument', description: 'ODP — for LibreOffice Impress.' },
        ]}
        columns={3}
        disabled={disabled}
        ariaLabel="Presentation output format"
      />
    </div>
  );
}

function PdfToExcelOptions({ options, setOption, disabled }: ToolOptionsProps) {
  return (
    <div className="options-stack">
      <h3 className="options-heading">Table detection</h3>
      <OptionCards
        name="table-detection"
        value={options.tableDetection}
        onChange={(value) => setOption('tableDetection', value)}
        options={[
          { value: 'STRICT', title: 'Strict', description: 'Only clear, well-defined tables. Least extra content.' },
          { value: 'BALANCED', title: 'Balanced', description: 'Good for most reports, invoices and statements.', badge: 'Recommended' },
          { value: 'LENIENT', title: 'Lenient', description: 'Finds more tables, but may include extra content.' },
        ]}
        columns={3}
        disabled={disabled}
        ariaLabel="Table detection mode"
      />
      <Callout tone="info">
        Each detected table becomes a sheet in an XLSX workbook. Scanned PDFs need OCR first — if nothing is found, try
        the Lenient mode.
      </Callout>
    </div>
  );
}

function PdfToTextOptions({ options, setOption, disabled }: ToolOptionsProps) {
  return (
    <div className="options-stack">
      <h3 className="options-heading">Output format</h3>
      <OptionCards
        name="text-format"
        value={options.outputFormat}
        onChange={(value) => setOption('outputFormat', value)}
        options={[
          { value: 'txt', title: 'Plain text', description: 'TXT — simple, unformatted text for any editor.', badge: 'Recommended' },
          { value: 'rtf', title: 'Rich text', description: 'RTF — keeps basic styling and opens in Word.' },
        ]}
        columns={2}
        disabled={disabled}
        ariaLabel="Text output format"
      />
    </div>
  );
}

function PdfToPdfaOptions({ options, setOption, disabled }: ToolOptionsProps) {
  return (
    <div className="options-stack">
      <Field
        label="Archive or print standard"
        htmlFor="pdfa-format"
        hint="PDF/A is designed for long-term archiving. PDF/X is optimised for professional printing."
      >
        <select
          id="pdfa-format"
          className="select"
          value={options.outputFormat}
          disabled={disabled}
          onChange={(event) => setOption('outputFormat', event.target.value)}
        >
          <option value="pdfa-2b">PDF/A-2b — recommended for archiving</option>
          <option value="pdfa-1">PDF/A-1b — strictest compatibility</option>
          <option value="pdfa-3b">PDF/A-3b — allows embedded files</option>
          <option value="pdfx">PDF/X — for professional print</option>
        </select>
      </Field>
      <Callout tone="info">
        Conversion embeds fonts and output intent where needed. Very complex PDFs may need a check with a PDF/A
        validator afterwards.
      </Callout>
    </div>
  );
}

/* ---------------------------- Convert to PDF ----------------------------- */

function JpgToPdfOptions({ options, setOption, disabled }: ToolOptionsProps) {
  return (
    <div className="options-stack">
      <h3 className="options-heading">Page fit</h3>
      <OptionCards
        name="jpg-fit"
        value={options.fitOption}
        onChange={(value) => setOption('fitOption', value)}
        options={[
          { value: 'fitDocumentToPage', title: 'Fit to page', description: 'Standard page with the whole image visible.', badge: 'Recommended', icon: <ImageIcon size={18} /> },
          { value: 'fillPage', title: 'Fill page', description: 'Image covers the full page; edges may be cropped.', icon: <Layers size={18} /> },
          { value: 'fitDocumentToImage', title: 'Match image', description: 'Page takes the exact shape of the image.', icon: <FileText size={18} /> },
        ]}
        columns={3}
        disabled={disabled}
        ariaLabel="Page fit"
      />

      <h3 className="options-heading">Image handling</h3>
      <OptionCards
        name="jpg-color"
        value={options.colorType}
        onChange={(value) => setOption('colorType', value)}
        options={[
          { value: 'color', title: 'Keep colour', description: 'Best for photos and colourful graphics.' },
          { value: 'greyscale', title: 'Grayscale', description: 'Smaller file for black-and-white documents.' },
        ]}
        columns={2}
        disabled={disabled}
        ariaLabel="Colour mode"
      />
      <Toggle
        checked={Boolean(options.autoRotate)}
        onChange={(value) => setOption('autoRotate', value)}
        label="Auto-rotate photos"
        description="Rotates images automatically so they better fit the PDF page."
        disabled={disabled}
      />
    </div>
  );
}

function HtmlToPdfOptions({ options, setOption, disabled }: ToolOptionsProps) {
  return (
    <div className="options-stack">
      <Field label="Page zoom" htmlFor="html-zoom" hint="Scale the rendered page up or down before saving.">
        <select
          id="html-zoom"
          className="select"
          value={String(options.zoom)}
          disabled={disabled}
          onChange={(event) => setOption('zoom', Number(event.target.value))}
        >
          <option value="0.75">75% — more content per page</option>
          <option value="1">100% — actual size</option>
          <option value="1.25">125% — larger text</option>
          <option value="1.5">150% — presentation size</option>
        </select>
      </Field>
      <Callout tone="info">
        Upload a single <strong>.html</strong> file, or a <strong>.zip</strong> bundle containing the HTML page together
        with its CSS, images and fonts. Linked online stylesheets are not fetched.
      </Callout>
    </div>
  );
}

function MarkdownToPdfOptions(_props: ToolOptionsProps) {
  return (
    <div className="options-stack">
      <Callout tone="info">
        Upload a <strong>.md</strong> file, or a <strong>.zip</strong> bundle with Markdown and its images. Headings,
        lists, code blocks, tables and links are rendered into a clean PDF.
      </Callout>
    </div>
  );
}

/* ------------------------------- Watermark ------------------------------- */

function WatermarkOptions({ options, setOption, disabled, extraFiles, setExtraFile, maxFileSizeMb }: ToolOptionsProps) {
  const isImage = options.watermarkType === 'image';
  const image = extraFiles.watermarkImage;
  return (
    <div className="options-stack">
      <h3 className="options-heading">Watermark type</h3>
      <Segmented
        value={options.watermarkType}
        onChange={(value) => setOption('watermarkType', value)}
        ariaLabel="Watermark type"
        disabled={disabled}
        options={[
          { value: 'text', label: 'Text', icon: <FileText size={16} aria-hidden="true" /> },
          { value: 'image', label: 'Image / logo', icon: <ImageIcon size={16} aria-hidden="true" /> },
        ]}
      />

      {isImage ? (
        <div className="field">
          <span className="field-label">Watermark image</span>
          {image ? (
            <FileList
              files={[{ id: 'watermark-image', file: image.file }]}
              onRemove={() => setExtraFile('watermarkImage', null)}
              disabled={disabled}
            />
          ) : (
            <Dropzone
              compact
              accept={['.png', '.jpg', '.jpeg', '.webp']}
              acceptLabel="PNG, JPG or WebP"
              maxFileSizeMb={Math.min(maxFileSizeMb, 20)}
              disabled={disabled}
              onFiles={(files) => setExtraFile('watermarkImage', files[0] || null)}
              title="Add a logo or image"
            />
          )}
          <div className="field-hint">Transparent PNG logos work best. Up to 20 MB.</div>
        </div>
      ) : (
        <Field label="Watermark text" htmlFor="watermark-text">
          <input
            id="watermark-text"
            className="input"
            type="text"
            maxLength={120}
            placeholder="CONFIDENTIAL"
            value={options.watermarkText}
            disabled={disabled}
            onChange={(event) => setOption('watermarkText', event.target.value)}
          />
        </Field>
      )}

      {!isImage ? (
        <Field label="Text colour">
          <ColorPicker
            value={options.customColor}
            onChange={(value) => setOption('customColor', value)}
            disabled={disabled}
          />
        </Field>
      ) : null}

      <div className="field-grid">
        <RangeField
          label={isImage ? 'Logo width' : 'Font size'}
          value={Number(options.fontSize)}
          onChange={(value) => setOption('fontSize', value)}
          min={isImage ? 20 : 16}
          max={isImage ? 300 : 160}
          step={isImage ? 4 : 2}
          suffix=" pt"
          disabled={disabled}
        />
        <RangeField
          label="Opacity"
          value={Math.round(Number(options.opacity) * 100)}
          onChange={(value) => setOption('opacity', value / 100)}
          min={5}
          max={100}
          step={5}
          suffix="%"
          disabled={disabled}
        />
      </div>

      <RangeField
        label="Rotation"
        value={Number(options.rotation)}
        onChange={(value) => setOption('rotation', value)}
        min={-90}
        max={90}
        step={5}
        suffix="°"
        disabled={disabled}
      />

      <Toggle
        checked={Boolean(options.convertPDFToImage)}
        onChange={(value) => setOption('convertPDFToImage', value)}
        label="Flatten watermark into pages"
        description="Makes the watermark much harder to remove, but the PDF text becomes unselectable."
        disabled={disabled}
      />

      <details className="advanced-details">
        <summary>Spacing &amp; tiling</summary>
        <div className="field-grid">
          <Field label="Horizontal gap" htmlFor="wm-width-spacer" hint="Space between repeated watermarks (0–500).">
            <input
              id="wm-width-spacer"
              className="input"
              type="number"
              min={0}
              max={500}
              value={options.widthSpacer}
              disabled={disabled}
              onChange={(event) => setOption('widthSpacer', Number(event.target.value))}
            />
          </Field>
          <Field label="Vertical gap" htmlFor="wm-height-spacer" hint="Smaller gaps repeat the watermark more often.">
            <input
              id="wm-height-spacer"
              className="input"
              type="number"
              min={0}
              max={500}
              value={options.heightSpacer}
              disabled={disabled}
              onChange={(event) => setOption('heightSpacer', Number(event.target.value))}
            />
          </Field>
        </div>
      </details>
    </div>
  );
}

/* ------------------------------ Page numbers ----------------------------- */

const POSITION_OPTIONS: Array<{ value: string; label: string }> = [
  { value: '1', label: 'Top left' },
  { value: '2', label: 'Top center' },
  { value: '3', label: 'Top right' },
  { value: '4', label: 'Middle left' },
  { value: '5', label: 'Center' },
  { value: '6', label: 'Middle right' },
  { value: '7', label: 'Bottom left' },
  { value: '8', label: 'Bottom center' },
  { value: '9', label: 'Bottom right' },
];

function PageNumbersOptions({ options, setOption, disabled }: ToolOptionsProps) {
  const selectedPosition = POSITION_OPTIONS.find((item) => item.value === options.position) || POSITION_OPTIONS[7];
  return (
    <div className="options-stack">
      <div className="field-grid">
        <Field label="Number format" htmlFor="pn-text" hint="{n} = page number · {total} = total pages · {filename} = file name">
          <input
            id="pn-text"
            className="input"
            type="text"
            maxLength={80}
            value={options.customText}
            disabled={disabled}
            onChange={(event) => setOption('customText', event.target.value)}
          />
        </Field>
        <Field label="Pages to number" htmlFor="pn-pages" hint="Use all, or a list like 1,3-5,7.">
          <input
            id="pn-pages"
            className="input"
            type="text"
            value={options.pagesToNumber}
            disabled={disabled}
            placeholder="all"
            onChange={(event) => setOption('pagesToNumber', event.target.value)}
          />
        </Field>
      </div>

      <div className="field">
        <span className="field-label">Position on the page</span>
        <div className="position-picker-row">
          <div className="position-grid" role="radiogroup" aria-label="Page number position">
            {POSITION_OPTIONS.map((item, index) => (
              <button
                key={item.value}
                type="button"
                role="radio"
                aria-checked={options.position === item.value}
                aria-label={item.label}
                title={item.label}
                disabled={disabled}
                className={cx('position-cell', options.position === item.value && 'is-selected')}
                onClick={() => setOption('position', item.value)}
              >
                <span className="position-cell-num">{index + 1}</span>
              </button>
            ))}
          </div>
          <div className="position-copy">
            <strong>{selectedPosition.label}</strong>
            <span>The number is placed on the page edge with a comfortable margin.</span>
          </div>
        </div>
      </div>

      <div className="field-grid">
        <Field label="Font" htmlFor="pn-font">
          <select
            id="pn-font"
            className="select"
            value={options.fontType}
            disabled={disabled}
            onChange={(event) => setOption('fontType', event.target.value)}
          >
            <option value="helvetica">Helvetica (sans-serif)</option>
            <option value="times">Times (serif)</option>
            <option value="courier">Courier (monospace)</option>
          </select>
        </Field>
        <Field label="Margin" htmlFor="pn-margin">
          <select
            id="pn-margin"
            className="select"
            value={options.customMargin}
            disabled={disabled}
            onChange={(event) => setOption('customMargin', event.target.value)}
          >
            <option value="small">Small</option>
            <option value="medium">Medium</option>
            <option value="large">Large</option>
            <option value="x-large">Extra large</option>
          </select>
        </Field>
        <Field label="Starting number" htmlFor="pn-start">
          <input
            id="pn-start"
            className="input"
            type="number"
            min={0}
            max={100000}
            value={options.startingNumber}
            disabled={disabled}
            onChange={(event) => setOption('startingNumber', Number(event.target.value))}
          />
        </Field>
        <Field label="Font size">
          <RangeField
            label="Size"
            value={Number(options.fontSize)}
            onChange={(value) => setOption('fontSize', value)}
            min={6}
            max={36}
            suffix=" pt"
            disabled={disabled}
          />
        </Field>
      </div>

      <Field label="Font colour">
        <ColorPicker
          value={options.fontColor}
          onChange={(value) => setOption('fontColor', value)}
          disabled={disabled}
        />
      </Field>
    </div>
  );
}

/* ------------------------------- Protect --------------------------------- */

function ProtectOptions({ options, setOption, disabled }: ToolOptionsProps) {
  const restrictions = !options.allowPrinting || !options.allowCopying || !options.allowEditing;
  const mismatch = Boolean(options.confirmPassword) && options.password !== options.confirmPassword;
  const sameOwner = Boolean(options.ownerPassword) && options.ownerPassword === options.password;
  return (
    <div className="options-stack">
      <Callout tone="info">
        Passwords go straight to your own PDF engine. They are never logged, stored or sent anywhere else.
      </Callout>

      <div className="field-grid">
        <Field label="Document password" htmlFor="protect-password" hint="Required to open the PDF.">
          <PasswordInput
            id="protect-password"
            value={options.password}
            onChange={(value) => setOption('password', value)}
            placeholder="Enter a strong password"
            disabled={disabled}
          />
        </Field>
        <Field label="Confirm password" htmlFor="protect-confirm">
          <PasswordInput
            id="protect-confirm"
            value={options.confirmPassword}
            onChange={(value) => setOption('confirmPassword', value)}
            placeholder="Re-type the password"
            disabled={disabled}
          />
        </Field>
      </div>
      {mismatch ? <p className="inline-warning">Passwords don&apos;t match yet.</p> : null}

      <h3 className="options-heading">Permissions</h3>
      <Toggle
        checked={Boolean(options.allowPrinting)}
        onChange={(value) => setOption('allowPrinting', value)}
        label="Allow printing"
        description="Turn off to block printing the document."
        disabled={disabled}
      />
      <Toggle
        checked={Boolean(options.allowCopying)}
        onChange={(value) => setOption('allowCopying', value)}
        label="Allow copying text & images"
        description="Turn off to prevent selecting and copying content."
        disabled={disabled}
      />
      <Toggle
        checked={Boolean(options.allowEditing)}
        onChange={(value) => setOption('allowEditing', value)}
        label="Allow editing & form filling"
        description="Turn off to block changes, annotations and form filling."
        disabled={disabled}
      />

      {restrictions ? (
        <Field
          label="Permissions (owner) password"
          htmlFor="protect-owner"
          hint="Required when restrictions are on. Use a different password and keep it safe — you'll need it to lift the restrictions later."
        >
          <PasswordInput
            id="protect-owner"
            value={options.ownerPassword}
            onChange={(value) => setOption('ownerPassword', value)}
            placeholder="Permissions password"
            disabled={disabled}
          />
        </Field>
      ) : (
        <details className="advanced-details">
          <summary>Advanced: set a separate permissions password (optional)</summary>
          <div className="advanced-body">
            <Field
              label="Permissions (owner) password"
              htmlFor="protect-owner"
              hint="Optional. If you set one, this password will be required later to change or remove the protection."
            >
              <PasswordInput
                id="protect-owner"
                value={options.ownerPassword}
                onChange={(value) => setOption('ownerPassword', value)}
                placeholder="Leave empty if not needed"
                disabled={disabled}
              />
            </Field>
          </div>
        </details>
      )}
      {sameOwner ? <p className="inline-warning">The permissions password must be different from the document password.</p> : null}
    </div>
  );
}

function UnlockOptions({ options, setOption, disabled }: ToolOptionsProps) {
  return (
    <div className="options-stack">
      <Field
        label="Current password"
        htmlFor="unlock-password"
        hint="Enter the PDF's opening password. If the PDF only has printing or copying restrictions, enter its permissions (owner) password instead."
      >
        <PasswordInput
          id="unlock-password"
          value={options.password}
          onChange={(value) => setOption('password', value)}
          placeholder="Enter the PDF password"
          disabled={disabled}
          autoComplete="off"
        />
      </Field>
      <Callout tone="info">
        We can only remove a password you know. The file and password are processed on your own server and never
        stored.
      </Callout>
    </div>
  );
}

/* -------------------------------- Redact --------------------------------- */

function RedactOptions({ options, setOption, disabled }: ToolOptionsProps) {
  return (
    <div className="options-stack">
      <Field
        label="Text to redact"
        htmlFor="redact-text"
        hint="Each line is matched separately. Matching text is removed from the document, not just covered up."
      >
        <textarea
          id="redact-text"
          className="textarea"
          rows={5}
          maxLength={5000}
          placeholder={'One word or phrase per line, for example:\nJohn Smith\nACME-1234'}
          value={options.listOfText}
          disabled={disabled}
          onChange={(event) => setOption('listOfText', event.target.value)}
        />
      </Field>

      <Toggle
        checked={Boolean(options.useRegex)}
        onChange={(value) => setOption('useRegex', value)}
        label="Regular expressions"
        description="Treat each line as a regex pattern, for example \\d{4}-\\d{4} to hide reference numbers."
        disabled={disabled}
      />
      <Toggle
        checked={Boolean(options.wholeWordSearch)}
        onChange={(value) => setOption('wholeWordSearch', value)}
        label="Whole words only"
        description="Avoids redacting parts of longer words that happen to contain a match."
        disabled={disabled}
      />
      <Toggle
        checked={Boolean(options.caseSensitive)}
        onChange={(value) => setOption('caseSensitive', value)}
        label="Case sensitive"
        description="Match the exact capitalisation of each term."
        disabled={disabled}
      />
      <Toggle
        checked={Boolean(options.convertPDFToImage)}
        onChange={(value) => setOption('convertPDFToImage', value)}
        label="Flatten pages to images"
        description="Rasterises every page after redaction. Harder to reverse, but text becomes unselectable."
        disabled={disabled}
      />

      <div className="field-grid">
        <Field label="Redaction colour">
          <ColorPicker
            value={options.redactColor}
            onChange={(value) => setOption('redactColor', value)}
            disabled={disabled}
          />
        </Field>
        <RangeField
          label="Padding around matches"
          value={Number(options.customPadding)}
          onChange={(value) => setOption('customPadding', value)}
          min={0}
          max={20}
          suffix=" pt"
          disabled={disabled}
        />
      </div>
    </div>
  );
}

/* ---------------------------------- OCR ---------------------------------- */

const OCR_LANGUAGES = [
  { code: 'eng', label: 'English', sample: 'English' },
  { code: 'deu', label: 'German', sample: 'Deutsch' },
  { code: 'fra', label: 'French', sample: 'Français' },
  { code: 'por', label: 'Portuguese', sample: 'Português' },
  { code: 'chi_sim', label: 'Chinese (Simplified)', sample: '简体中文' },
];

function OcrOptions({ options, setOption, disabled }: ToolOptionsProps) {
  const selected: string[] = Array.isArray(options.languages) ? options.languages : [];
  const toggleLanguage = (code: string) => {
    if (selected.includes(code)) {
      if (selected.length === 1) return;
      setOption('languages', selected.filter((item) => item !== code));
    } else {
      setOption('languages', [...selected, code]);
    }
  };
  return (
    <div className="options-stack">
      <div className="field">
        <span className="field-label">OCR languages</span>
        <div className="chip-grid" role="group" aria-label="OCR languages">
          {OCR_LANGUAGES.map((language) => {
            const active = selected.includes(language.code);
            return (
              <button
                key={language.code}
                type="button"
                className={cx('chip-toggle', active && 'is-active')}
                aria-pressed={active}
                disabled={disabled}
                onClick={() => toggleLanguage(language.code)}
              >
                <span className="chip-check" aria-hidden="true">
                  {active ? <Check size={13} strokeWidth={3} /> : null}
                </span>
                <span className="chip-copy">
                  <strong>{language.label}</strong>
                  <small>{language.sample}</small>
                </span>
              </button>
            );
          })}
        </div>
        <div className="field-hint">Choose every language that appears in the scan. English is installed by default.</div>
      </div>

      <h3 className="options-heading">OCR mode</h3>
      <OptionCards
        name="ocr-type"
        value={options.ocrType}
        onChange={(value) => setOption('ocrType', value)}
        options={[
          { value: 'skip-text', title: 'Skip pages with text', description: 'OCR only pages that have no text layer yet.', badge: 'Recommended' },
          { value: 'force-ocr', title: 'Redo every page', description: 'Rasterise and OCR all pages. Slower, but helpful for messy text layers.' },
        ]}
        columns={2}
        disabled={disabled}
        ariaLabel="OCR mode"
      />

      <h3 className="options-heading">Scan clean-up</h3>
      <Toggle
        checked={Boolean(options.deskew)}
        onChange={(value) => setOption('deskew', value)}
        label="Straighten skewed pages"
        description="Detects and corrects pages that were scanned at a slight angle."
        disabled={disabled}
      />
      <Toggle
        checked={Boolean(options.rotatePages)}
        onChange={(value) => setOption('rotatePages', value)}
        label="Auto-rotate pages"
        description="Fixes pages scanned sideways or upside down."
        disabled={disabled}
      />
      <Toggle
        checked={Boolean(options.clean)}
        onChange={(value) => setOption('clean', value)}
        label="Clean scan artefacts"
        description="Removes speckles and noise before OCR. Best for black-and-white scans."
        disabled={disabled}
      />
    </div>
  );
}

function RepairOptions(_props: ToolOptionsProps) {
  return (
    <div className="options-stack">
      <Callout tone="info">
        Repair rebuilds broken file structures and recovers as much content as possible. Heavily damaged PDFs may not
        recover every page or image, but the result is often usable again.
      </Callout>
    </div>
  );
}

/* ------------------------------- Dispatch -------------------------------- */

export function ToolOptions(props: ToolOptionsProps) {
  const slug = props.slug;
  switch (slug) {
    case 'merge-pdf':
      return <MergeOptions {...props} />;
    case 'split-pdf':
      return <SplitOptions {...props} />;
    case 'compress-pdf':
      return <CompressOptions {...props} />;
    case 'rotate-pdf':
      return <RotateOptions {...props} />;
    case 'pdf-to-word':
      return <PdfToWordOptions {...props} />;
    case 'pdf-to-jpg':
      return <PdfToJpgOptions {...props} />;
    case 'pdf-to-powerpoint':
      return <PdfToPowerPointOptions {...props} />;
    case 'pdf-to-excel':
      return <PdfToExcelOptions {...props} />;
    case 'pdf-to-text':
      return <PdfToTextOptions {...props} />;
    case 'pdf-to-pdfa':
      return <PdfToPdfaOptions {...props} />;
    case 'jpg-to-pdf':
      return <JpgToPdfOptions {...props} />;
    case 'html-to-pdf':
      return <HtmlToPdfOptions {...props} />;
    case 'markdown-to-pdf':
      return <MarkdownToPdfOptions {...props} />;
    case 'watermark-pdf':
      return <WatermarkOptions {...props} />;
    case 'page-numbers':
      return <PageNumbersOptions {...props} />;
    case 'protect-pdf':
      return <ProtectOptions {...props} />;
    case 'unlock-pdf':
      return <UnlockOptions {...props} />;
    case 'redact-pdf':
      return <RedactOptions {...props} />;
    case 'ocr-pdf':
      return <OcrOptions {...props} />;
    case 'repair-pdf':
      return <RepairOptions {...props} />;
    default:
      return null;
  }
}

// Re-exported here so ToolPage only needs one import for option props.
export type { ToolOptionsProps as ToolOptionsComponentProps };
