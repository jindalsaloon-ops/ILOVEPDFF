import { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { FileCheck2, Info } from 'lucide-react';
import { TOOL_BY_SLUG, type ToolMeta } from '../data/tools';
import { useSite } from '../context/SiteContext';
import { ApiError, runTool, type ProcessResult } from '../lib/api';
import { extensionOf, formatBytes } from '../lib/format';
import { friendlyPdfError, getPdfPageCount } from '../lib/pdf';
import { Dropzone } from '../components/Dropzone';
import { FileList, type SelectedFile } from '../components/FileList';
import { ResultPanel } from '../components/ResultPanel';
import { StepHeading, ToolAside, ToolHeader } from '../components/ToolChrome';
import { ToolSeoContent } from '../components/ToolSeoContent';
import { Callout, ProcessingState } from '../components/ui';
import { ToolOptions, buildFields, defaultOptionsFor, PROCESSING_HINTS, validateTool, type OptionsState } from '../tools/options';
import { NotFoundPage } from './NotFoundPage';

const SIMPLE_CONVERSIONS = new Set(['word-to-pdf', 'excel-to-pdf', 'powerpoint-to-pdf']);

const STEP_TWO_HELPERS: Record<string, string> = {
  'merge-pdf': 'Choose how the merged document is put together.',
  'split-pdf': 'Tell us how you want the pages divided.',
  'compress-pdf': 'Pick a balance between quality and file size.',
  'rotate-pdf': 'Choose which way the pages should turn.',
  'watermark-pdf': 'Design the watermark that will tile across every page.',
  'page-numbers': 'Set the look and position of your page numbers.',
  'protect-pdf': 'Set a password and choose what recipients can do.',
  'unlock-pdf': 'Enter the password that currently protects the PDF.',
  'redact-pdf': 'List the text that must be removed for good.',
  'ocr-pdf': 'Pick languages for the scans.',
};

function newId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function trimFilename(name: string): string {
  return name.length > 42 ? `${name.slice(0, 36)}…${name.slice(-4)}` : name;
}

export function ToolPage() {
  const { slug = '' } = useParams();
  const tool = TOOL_BY_SLUG[slug];
  if (!tool) return <NotFoundPage />;
  return <GenericToolPage key={tool.slug} tool={tool} />;
}

function GenericToolPage({ tool }: { tool: ToolMeta }) {
  const { config } = useSite();
  const maxFileSizeMb = config.maxFileSizeMb;
  const maxBytes = maxFileSizeMb * 1024 * 1024;
  const slug = tool.slug;

  const [files, setFiles] = useState<SelectedFile[]>([]);
  const [extraFiles, setExtraFiles] = useState<Record<string, SelectedFile | null>>({});
  const [options, setOptions] = useState<OptionsState>(() => defaultOptionsFor(slug));
  const [pageCount, setPageCount] = useState<number | null>(null);
  const [pageCountLoading, setPageCountLoading] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);
  const [result, setResult] = useState<ProcessResult | null>(null);
  const resultUrlRef = useRef<string | null>(null);

  useEffect(() => {
    return () => {
      if (resultUrlRef.current) URL.revokeObjectURL(resultUrlRef.current);
    };
  }, []);

  // Page count is only needed to guide the split tool. Preview failures are ignored here.
  useEffect(() => {
    const first = files[0];
    if (slug !== 'split-pdf' || !first) {
      setPageCount(null);
      setPageCountLoading(false);
      return undefined;
    }
    let cancelled = false;
    setPageCount(null);
    setPageCountLoading(true);
    getPdfPageCount(first.file)
      .then((count) => {
        if (!cancelled) setPageCount(count);
      })
      .catch((err) => {
        if (!cancelled) {
          setPageCount(null);
          const message = friendlyPdfError(err);
          if (message.includes('password-protected')) setNotice('This PDF is password-protected. Split may not work until you unlock it first.');
        }
      })
      .finally(() => {
        if (!cancelled) setPageCountLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [slug, files]);

  const setOption = (name: string, value: unknown) => {
    setOptions((previous) => ({ ...previous, [name]: value }));
    setError(null);
  };

  const addFiles = (incoming: File[]) => {
    const problems: string[] = [];
    const valid: File[] = [];

    for (const file of incoming) {
      const ext = extensionOf(file.name);
      if (!tool.acceptExts.includes(ext)) {
        problems.push(`"${trimFilename(file.name)}" isn't supported here. Use ${tool.acceptLabel}.`);
        continue;
      }
      if (file.size === 0) {
        problems.push(`"${trimFilename(file.name)}" is empty.`);
        continue;
      }
      if (file.size > maxBytes) {
        problems.push(
          `"${trimFilename(file.name)}" is ${formatBytes(file.size)} — the limit is ${formatBytes(maxBytes, 0)} per file.`,
        );
        continue;
      }
      valid.push(file);
    }

    if (!valid.length) {
      setNotice(problems.slice(0, 2).join(' '));
      return;
    }

    if (tool.multiple) {
      const next = [...files, ...valid.map((file) => ({ id: newId(), file }))];
      if (next.length > tool.maxFiles) {
        problems.push(`You can add up to ${tool.maxFiles} files at once — extra files were skipped.`);
        setFiles(next.slice(0, tool.maxFiles));
      } else {
        setFiles(next);
      }
    } else {
      const replacement = valid[valid.length - 1];
      setFiles([{ id: newId(), file: replacement }]);
      if (slug === 'split-pdf') setOption('value', '');
    }

    setNotice(problems.length ? problems.slice(0, 2).join(' ') : null);
    setError(null);
  };

  const removeFile = (id: string) => {
    setFiles((previous) => previous.filter((item) => item.id !== id));
    setNotice(null);
    setError(null);
  };

  const reorderFiles = (from: number, to: number) => {
    setFiles((previous) => {
      const next = [...previous];
      const [moved] = next.splice(from, 1);
      if (!moved) return previous;
      next.splice(to, 0, moved);
      return next;
    });
  };

  const setExtraFile = (name: string, file: File | null) => {
    if (!file) {
      setExtraFiles((previous) => ({ ...previous, [name]: null }));
      setError(null);
      return;
    }
    const ext = extensionOf(file.name);
    const allowed = ['png', 'jpg', 'jpeg', 'webp'];
    if (!allowed.includes(ext)) {
      setNotice(`"${trimFilename(file.name)}" isn't a supported watermark image. Use PNG, JPG or WebP.`);
      return;
    }
    if (file.size > 20 * 1024 * 1024) {
      setNotice('The watermark image must be 20 MB or smaller.');
      return;
    }
    setExtraFiles((previous) => ({ ...previous, [name]: { id: newId(), file } }));
    setNotice(null);
    setError(null);
  };

  const clearResult = () => {
    if (resultUrlRef.current) {
      URL.revokeObjectURL(resultUrlRef.current);
      resultUrlRef.current = null;
    }
  };

  const resetAll = () => {
    clearResult();
    setResult(null);
    setFiles([]);
    setExtraFiles({});
    setOptions(defaultOptionsFor(slug));
    setNotice(null);
    setError(null);
    setProcessing(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const submit = async () => {
    if (!files.length) {
      setError(tool.multiple ? `Add at least ${tool.minFiles} files to continue.` : 'Add a file to continue.');
      return;
    }
    const validationError = validateTool(slug, options, extraFiles);
    if (validationError) {
      setError(validationError);
      return;
    }

    setError(null);
    setProcessing(true);

    try {
      const form = new FormData();
      for (const item of files) form.append('fileInput', item.file, item.file.name);

      if (slug === 'watermark-pdf' && options.watermarkType === 'image' && extraFiles.watermarkImage) {
        form.append('watermarkImage', extraFiles.watermarkImage.file, extraFiles.watermarkImage.file.name);
      }

      const fields = buildFields(slug, options);
      for (const [key, value] of Object.entries(fields)) {
        if (Array.isArray(value)) {
          for (const entry of value) form.append(key, String(entry));
        } else if (typeof value === 'boolean') {
          form.append(key, value ? 'true' : 'false');
        } else {
          form.append(key, String(value));
        }
      }

      const response = await runTool(slug, form);
      clearResult();
      resultUrlRef.current = response.url;
      setResult(response);
      setProcessing(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setProcessing(false);
      setError(err instanceof ApiError ? err.message : 'Something went wrong while processing the file. Please try again.');
    }
  };

  const hasOptions = !SIMPLE_CONVERSIONS.has(slug);

  if (result) {
    return (
      <div className="page tool-page">
        <div className="container">
          <ToolHeader tool={tool} />
          <div className="result-layout">
            <ResultPanel result={result} tool={tool} onReset={resetAll} />
          </div>
          <ToolSeoContent tool={tool} />
        </div>
      </div>
    );
  }

  return (
    <div className="page tool-page">
      <div className="container">
        <ToolHeader tool={tool} />

        <div className="tool-layout">
          <section className="workspace-card" aria-label={`${tool.name} workspace`}>
            {processing ? (
              <ProcessingState toolName={tool.name} hint={PROCESSING_HINTS[slug]} />
            ) : (
              <>
                <div className="workspace-section">
                  <StepHeading
                    step={1}
                    title={tool.multiple ? 'Add your files' : 'Select your file'}
                    helper={
                      tool.multiple
                        ? `Add ${tool.minFiles > 1 ? `at least ${tool.minFiles}` : 'one or more'} files, up to ${tool.maxFiles}. ${tool.acceptLabel}, ${formatBytes(maxBytes, 0)} max each.`
                        : `${tool.acceptLabel} · up to ${formatBytes(maxBytes, 0)}.`
                    }
                  />

                  {files.length > 0 ? (
                    <>
                      <FileList
                        files={files}
                        onRemove={removeFile}
                        onReorder={reorderFiles}
                        sortable={tool.multiple}
                        disabled={processing}
                      />
                      {tool.multiple ? (
                        <p className="files-caption">
                          {files.length > 1
                            ? 'Drag rows or use the arrows to set the order — files are processed from top to bottom.'
                            : tool.minFiles > 1
                              ? `Add ${tool.minFiles - files.length} more file${tool.minFiles - 1 === 1 ? '' : 's'} to continue.`
                              : 'Add more files below if you need them.'}
                        </p>
                      ) : null}
                      {tool.multiple && files.length < tool.maxFiles ? (
                        <Dropzone
                          compact
                          accept={tool.accept}
                          acceptLabel={tool.acceptLabel}
                          multiple
                          maxFileSizeMb={maxFileSizeMb}
                          disabled={processing}
                          onFiles={addFiles}
                          title="Add more files"
                        />
                      ) : null}
                      {!tool.multiple ? (
                        <Dropzone
                          compact
                          accept={tool.accept}
                          acceptLabel={tool.acceptLabel}
                          maxFileSizeMb={maxFileSizeMb}
                          disabled={processing}
                          onFiles={addFiles}
                          title="Choose a different file"
                        />
                      ) : null}
                    </>
                  ) : (
                    <Dropzone
                      accept={tool.accept}
                      acceptLabel={tool.acceptLabel}
                      multiple={tool.multiple}
                      maxFileSizeMb={maxFileSizeMb}
                      disabled={processing}
                      onFiles={addFiles}
                    />
                  )}

                  {notice ? (
                    <Callout tone="warning" className="workspace-notice">
                      {notice}
                    </Callout>
                  ) : null}
                </div>

                {hasOptions ? (
                  <div className="workspace-section workspace-section-options">
                    <StepHeading
                      step={2}
                      title="Choose your options"
                      helper={STEP_TWO_HELPERS[slug] || 'Defaults work well for most files.'}
                    />
                    <ToolOptions
                      slug={slug}
                      options={options}
                      setOption={setOption}
                      files={files}
                      extraFiles={extraFiles}
                      setExtraFile={setExtraFile}
                      disabled={processing}
                      maxFileSizeMb={maxFileSizeMb}
                      pageCount={pageCount}
                      pageCountLoading={pageCountLoading}
                    />
                  </div>
                ) : (
                  <div className="workspace-section workspace-section-options">
                    <Callout tone="info">
                      <strong>No options needed.</strong> Your whole file will be converted to PDF with its layout
                      preserved as closely as possible.
                    </Callout>
                  </div>
                )}
              </>
            )}
          </section>

          <ToolAside
            tool={tool}
            actionLabel={tool.buttonLabel}
            onSubmit={submit}
            disabled={!files.length}
            processing={processing}
            error={error}
          >
            {!files.length ? (
              <p className="action-helper">
                <Info size={15} aria-hidden="true" /> Add a file first, then press <strong>{tool.buttonLabel}</strong>.
              </p>
            ) : (
              <p className="action-helper action-helper-ready">
                <FileCheck2 size={15} aria-hidden="true" />
                {files.length === 1 ? 'File added and ready.' : `${files.length} files added and ready.`}
              </p>
            )}
          </ToolAside>
        </div>

        <ToolSeoContent tool={tool} />
      </div>
    </div>
  );
}
