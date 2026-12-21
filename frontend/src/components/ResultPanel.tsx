import { Link } from 'react-router-dom';
import { ArrowRight, Check, Download, FileCheck2, RefreshCw, ShieldCheck } from 'lucide-react';
import type { ProcessResult } from '../lib/api';
import { triggerDownload } from '../lib/api';
import { type ToolMeta, TOOL_BY_SLUG } from '../data/tools';
import { formatBytes, percentSaved, truncateMiddle } from '../lib/format';
import { FileTypeBadge } from './FileList';

const SUGGESTIONS: Record<string, string[]> = {
  organize: ['compress-pdf', 'pdf-to-word', 'sign-pdf'],
  optimize: ['merge-pdf', 'pdf-to-word', 'protect-pdf'],
  'from-pdf': ['compress-pdf', 'sign-pdf', 'jpg-to-pdf'],
  'to-pdf': ['compress-pdf', 'merge-pdf', 'protect-pdf'],
  edit: ['compress-pdf', 'protect-pdf', 'merge-pdf'],
  security: ['sign-pdf', 'compress-pdf', 'split-pdf'],
};

interface ResultPanelProps {
  result: ProcessResult;
  tool: ToolMeta;
  onReset: () => void;
}

export function ResultPanel({ result, tool, onReset }: ResultPanelProps) {
  const hasDelta = result.originalSize > 0;
  const saved = hasDelta ? percentSaved(result.originalSize, result.size) : 0;
  const seconds = result.processingMs > 0 ? Math.max(1, Math.round(result.processingMs / 1000)) : null;
  const isBigger = hasDelta && result.size > result.originalSize;
  const isCompress = tool.slug === 'compress-pdf';

  const suggestionSlugs = (SUGGESTIONS[tool.category] || []).filter((slug) => slug !== tool.slug).slice(0, 3);
  const suggestions = suggestionSlugs.map((slug) => TOOL_BY_SLUG[slug]).filter(Boolean);

  return (
    <section className="result-panel" aria-live="polite">
      <div className="result-burst" aria-hidden="true">
        <span className="result-check">
          <Check size={34} strokeWidth={3} />
        </span>
      </div>

      <h2 className="result-title">Your file is ready!</h2>
      <p className="result-sub">
        {tool.name} finished{seconds ? ` in about ${seconds} second${seconds === 1 ? '' : 's'}` : ''}. Nothing is kept
        on our servers.
      </p>

      <div className="result-file">
        <FileTypeBadge filename={result.filename} />
        <div className="result-file-meta">
          <span className="result-file-name" title={result.filename}>
            {truncateMiddle(result.filename, 56)}
          </span>
          <span className="result-file-size">
            {formatBytes(result.size)}
            {hasDelta && !isBigger ? (
              <>
                {' '}
                · was {formatBytes(result.originalSize)} ·{' '}
                <strong className="result-saved">saved {saved}%</strong>
              </>
            ) : hasDelta && isBigger ? (
              <> · original was {formatBytes(result.originalSize)}</>
            ) : null}
          </span>
        </div>
        <span className="result-ready">
          <FileCheck2 size={16} aria-hidden="true" /> Ready
        </span>
      </div>

      {isCompress && isBigger ? (
        <p className="result-note">
          This PDF was already well optimised, so the result is slightly larger. Try a higher compression level or
          enable grayscale if you need a smaller file.
        </p>
      ) : null}
      {result.outputCount && result.outputCount > 1 ? (
        <p className="result-note result-note-good">
          {result.outputCount} separate PDFs are packed inside one ZIP archive.
        </p>
      ) : null}

      <div className="result-actions">
        <button
          type="button"
          className="btn btn-primary btn-lg result-download"
          onClick={() => triggerDownload(result.url, result.filename)}
        >
          <Download size={19} aria-hidden="true" /> Download {result.filename.length > 30 ? 'file' : result.filename}
        </button>
        <button type="button" className="btn btn-ghost btn-lg" onClick={onReset}>
          <RefreshCw size={17} aria-hidden="true" /> Start over
        </button>
      </div>

      <p className="result-privacy">
        <ShieldCheck size={15} aria-hidden="true" /> The download only exists in this browser tab. Refresh the page
        and it&apos;s gone.
      </p>

      <div className="result-next">
        <span className="result-next-label">What&apos;s next?</span>
        <div className="result-next-links">
          {suggestions.map((suggestion) => {
            const Icon = suggestion.icon;
            return (
              <Link key={suggestion.slug} to={`/tool/${suggestion.slug}`} className="result-next-link">
                <Icon size={15} aria-hidden="true" />
                {suggestion.name}
                <ArrowRight size={14} aria-hidden="true" />
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
