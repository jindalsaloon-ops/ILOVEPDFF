import { useEffect, useRef, useState, type DragEvent } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  GripVertical,
  LoaderCircle,
  RotateCcw,
  X,
} from 'lucide-react';
import { TOOL_BY_SLUG } from '../data/tools';
import { useSite } from '../context/SiteContext';
import { ApiError, runTool, type ProcessResult } from '../lib/api';
import { extensionOf, formatBytes } from '../lib/format';
import {
  friendlyPdfError,
  loadPdfDocument,
  type PDFDocumentLoadingTask,
  type PDFDocumentProxy,
} from '../lib/pdf';
import { Dropzone } from '../components/Dropzone';
import { FileList, type SelectedFile } from '../components/FileList';
import { PdfPageThumb } from '../components/PdfPageThumb';
import { ResultPanel } from '../components/ResultPanel';
import { StepHeading, ToolAside, ToolHeader } from '../components/ToolChrome';
import { ToolSeoContent } from '../components/ToolSeoContent';
import { Callout, ProcessingState } from '../components/ui';
import { cx } from '../lib/format';

const tool = TOOL_BY_SLUG['organize-pdf'];

export function OrganizePage() {
  const { config } = useSite();
  const maxFileSizeMb = config.maxFileSizeMb;
  const maxBytes = maxFileSizeMb * 1024 * 1024;

  const [file, setFile] = useState<SelectedFile | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [doc, setDoc] = useState<PDFDocumentProxy | null>(null);
  const [numPages, setNumPages] = useState(0);
  const [pageOrder, setPageOrder] = useState<number[]>([]);
  const [docLoading, setDocLoading] = useState(false);
  const [docError, setDocError] = useState<string | null>(null);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [overIndex, setOverIndex] = useState<number | null>(null);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ProcessResult | null>(null);
  const resultUrlRef = useRef<string | null>(null);

  useEffect(() => {
    return () => {
      if (resultUrlRef.current) URL.revokeObjectURL(resultUrlRef.current);
    };
  }, []);

  // Load the PDF into PDF.js whenever the selected file changes.
  useEffect(() => {
    if (!file) {
      setDoc(null);
      setNumPages(0);
      setPageOrder([]);
      setDocError(null);
      setDocLoading(false);
      setDragIndex(null);
      setOverIndex(null);
      return undefined;
    }
    let cancelled = false;
    let task: PDFDocumentLoadingTask | null = null;
    setDoc(null);
    setDocLoading(true);
    setDocError(null);
    setPageOrder([]);

    (async () => {
      try {
        const bytes = await file.file.arrayBuffer();
        const loaded = await loadPdfDocument(bytes);
        task = loaded.task;
        if (cancelled) {
          loaded.task.destroy().catch(() => {});
          return;
        }
        setDoc(loaded.doc);
        setNumPages(loaded.doc.numPages);
        setPageOrder(Array.from({ length: loaded.doc.numPages }, (_, index) => index + 1));
        setDocLoading(false);
      } catch (err) {
        if (!cancelled) {
          setDocError(friendlyPdfError(err));
          setDocLoading(false);
        }
      }
    })();

    return () => {
      cancelled = true;
      if (task) task.destroy().catch(() => {});
    };
  }, [file]);

  const pickFile = (incoming: File[]) => {
    const next = incoming[0];
    if (!next) return;
    if (extensionOf(next.name) !== 'pdf') {
      setNotice(`"${next.name}" isn't a PDF. Choose a .pdf file.`);
      return;
    }
    if (next.size === 0) {
      setNotice(`"${next.name}" is empty.`);
      return;
    }
    if (next.size > maxBytes) {
      setNotice(`"${next.name}" is ${formatBytes(next.size)} — the limit is ${formatBytes(maxBytes, 0)}.`);
      return;
    }
    setNotice(null);
    setError(null);
    setFile({ id: `${Date.now()}-${next.name}`, file: next });
  };

  const initialOrder = Array.from({ length: numPages }, (_, index) => index + 1);
  const changed = pageOrder.join(',') !== initialOrder.join(',');
  const removedCount = numPages - pageOrder.length;

  const movePage = (from: number, to: number) => {
    if (to < 0 || to >= pageOrder.length || from === to) return;
    setPageOrder((previous) => {
      const next = [...previous];
      const [moved] = next.splice(from, 1);
      if (moved === undefined) return previous;
      next.splice(to, 0, moved);
      return next;
    });
    setError(null);
  };

  const removePageAt = (index: number) => {
    setPageOrder((previous) => previous.filter((_, position) => position !== index));
    setError(null);
  };

  const restoreAll = () => {
    setPageOrder(initialOrder);
    setError(null);
  };

  const onDragStart = (event: DragEvent<HTMLLIElement>, index: number) => {
    setDragIndex(index);
    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData('text/plain', String(index));
  };
  const onDragOver = (event: DragEvent<HTMLLIElement>, index: number) => {
    if (dragIndex === null) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
    if (overIndex !== index) setOverIndex(index);
  };
  const onDrop = (event: DragEvent<HTMLLIElement>, index: number) => {
    event.preventDefault();
    if (dragIndex !== null) movePage(dragIndex, index);
    setDragIndex(null);
    setOverIndex(null);
  };
  const onDragEnd = () => {
    setDragIndex(null);
    setOverIndex(null);
  };

  const submit = async () => {
    if (!file || !doc) {
      setError('Add a PDF and wait for the page previews to finish loading.');
      return;
    }
    if (!pageOrder.length) {
      setError('Keep at least one page in the PDF.');
      return;
    }
    setError(null);
    setProcessing(true);
    try {
      const form = new FormData();
      form.append('fileInput', file.file, file.file.name);
      form.append('pageNumbers', pageOrder.join(','));
      const response = await runTool('organize-pdf', form);
      if (resultUrlRef.current) URL.revokeObjectURL(resultUrlRef.current);
      resultUrlRef.current = response.url;
      setResult(response);
      setProcessing(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setProcessing(false);
      setError(err instanceof ApiError ? err.message : 'Something went wrong while organizing the PDF. Please try again.');
    }
  };

  const resetAll = () => {
    if (resultUrlRef.current) {
      URL.revokeObjectURL(resultUrlRef.current);
      resultUrlRef.current = null;
    }
    setResult(null);
    setFile(null);
    setNotice(null);
    setError(null);
    setProcessing(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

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

  const asideError =
    error ||
    (!file && notice ? notice : null);

  return (
    <div className="page tool-page organize-page">
      <div className="container">
        <ToolHeader tool={tool} />

        <div className="tool-layout">
          <section className="workspace-card" aria-label="Organize PDF workspace">
            {processing ? (
              <ProcessingState
                toolName="Organize PDF"
                hint="Rebuilding your PDF with the new page order."
              />
            ) : !file ? (
              <div className="workspace-section">
                <StepHeading
                  step={1}
                  title="Select your PDF"
                  helper={`A PDF file · up to ${formatBytes(maxBytes, 0)}.`}
                />
                <Dropzone
                  accept={['.pdf']}
                  acceptLabel="A PDF file"
                  maxFileSizeMb={maxFileSizeMb}
                  onFiles={pickFile}
                />
                {notice ? (
                  <Callout tone="warning" className="workspace-notice">
                    {notice}
                  </Callout>
                ) : null}
                <div className="organize-intro">
                  <div className="organize-intro-item">
                    <span>1</span>
                    <div>
                      <strong>See every page</strong>
                      <p>Thumbnails of all pages load right here — nothing is uploaded until you press Save.</p>
                    </div>
                  </div>
                  <div className="organize-intro-item">
                    <span>2</span>
                    <div>
                      <strong>Drag, drop, remove</strong>
                      <p>Drag pages into the perfect order, or remove the ones you don&apos;t need.</p>
                    </div>
                  </div>
                  <div className="organize-intro-item">
                    <span>3</span>
                    <div>
                      <strong>Save your new PDF</strong>
                      <p>The reordered document is built on your private PDF engine and downloaded instantly.</p>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <>
                <div className="workspace-section organize-top">
                  <StepHeading
                    step={1}
                    title="Your file"
                    helper={
                      doc
                        ? `${numPages} page${numPages === 1 ? '' : 's'} detected · ${formatBytes(file.file.size)}`
                        : `${formatBytes(file.file.size)} · reading pages…`
                    }
                  />
                  <FileList
                    files={[file]}
                    onRemove={() => {
                      setFile(null);
                      setError(null);
                    }}
                    disabled={processing}
                  />
                  {notice ? (
                    <Callout tone="warning" className="workspace-notice">
                      {notice}
                    </Callout>
                  ) : null}
                </div>

                <div className="workspace-section organize-board-section">
                  <div className="organize-board-head">
                    <StepHeading
                      step={2}
                      title="Reorder or remove pages"
                      helper="Drag a page to move it. Use the arrows or × to adjust pages one at a time."
                    />
                    {doc && changed ? (
                      <button type="button" className="btn btn-ghost btn-sm organize-reset" onClick={restoreAll}>
                        <RotateCcw size={15} aria-hidden="true" /> Reset pages
                      </button>
                    ) : null}
                  </div>

                  {docLoading ? (
                    <div className="organize-loading" role="status">
                      <LoaderCircle size={22} className="spin" aria-hidden="true" />
                      <span>Loading page previews…</span>
                    </div>
                  ) : null}

                  {docError ? (
                    <Callout tone="warning">
                      {docError} You can&apos;t reorder this file until it can be read, but you can still try{' '}
                      <a href="/tool/repair-pdf">Repair PDF</a> or <a href="/tool/unlock-pdf">Unlock PDF</a> first.
                    </Callout>
                  ) : null}

                  {doc && pageOrder.length === 0 ? (
                    <div className="organize-empty">
                      <strong>Every page has been removed.</strong>
                      <span>Restore the pages to keep working on your PDF.</span>
                      <button type="button" className="btn btn-outline btn-sm" onClick={restoreAll}>
                        <RotateCcw size={15} aria-hidden="true" /> Restore all pages
                      </button>
                    </div>
                  ) : null}

                  {doc && pageOrder.length > 0 ? (
                    <ol className="page-grid" aria-label="PDF pages in their new order">
                      {pageOrder.map((pageNumber, index) => {
                        const active = dragIndex === index;
                        const over = overIndex === index && dragIndex !== index;
                        const moved = pageNumber !== index + 1;
                        return (
                          <li
                            key={`${pageNumber}-${index === 0 ? 'first' : 'page'}-${pageOrder.indexOf(pageNumber)}`}
                            className={cx('page-card', active && 'is-dragging', over && 'is-over')}
                            draggable
                            onDragStart={(event) => onDragStart(event, index)}
                            onDragOver={(event) => onDragOver(event, index)}
                            onDrop={(event) => onDrop(event, index)}
                            onDragEnd={onDragEnd}
                          >
                            <div className="page-card-grip" aria-hidden="true" title="Drag to reorder">
                              <GripVertical size={16} />
                            </div>
                            {moved ? <span className="page-card-moved">Position {index + 1}</span> : null}
                            <div className="page-card-preview">
                              <PdfPageThumb doc={doc} pageNumber={pageNumber} width={156} />
                            </div>
                            <div className="page-card-bar">
                              <span className="page-card-num">
                                Page {pageNumber}
                                <small>#{index + 1}</small>
                              </span>
                              <div className="page-card-actions">
                                <button
                                  type="button"
                                  className="icon-btn icon-btn-sm"
                                  aria-label={`Move page ${pageNumber} earlier`}
                                  disabled={index === 0}
                                  onClick={() => movePage(index, index - 1)}
                                >
                                  <ChevronLeft size={16} aria-hidden="true" />
                                </button>
                                <button
                                  type="button"
                                  className="icon-btn icon-btn-sm"
                                  aria-label={`Move page ${pageNumber} later`}
                                  disabled={index === pageOrder.length - 1}
                                  onClick={() => movePage(index, index + 1)}
                                >
                                  <ChevronRight size={16} aria-hidden="true" />
                                </button>
                                <button
                                  type="button"
                                  className="icon-btn icon-btn-sm page-card-remove"
                                  aria-label={`Remove page ${pageNumber}`}
                                  onClick={() => removePageAt(index)}
                                >
                                  <X size={16} aria-hidden="true" />
                                </button>
                              </div>
                            </div>
                          </li>
                        );
                      })}
                    </ol>
                  ) : null}
                </div>
              </>
            )}
          </section>

          <ToolAside
            tool={tool}
            actionLabel="Save organized PDF"
            onSubmit={submit}
            disabled={!file || !doc || pageOrder.length === 0 || docLoading}
            processing={processing}
            error={asideError}
          >
            {doc ? (
              <div className="organize-summary">
                <div className="organize-summary-row">
                  <span>Pages kept</span>
                  <strong>
                    {pageOrder.length} <small>of {numPages}</small>
                  </strong>
                </div>
                <div className="organize-summary-row">
                  <span>Pages removed</span>
                  <strong>{removedCount}</strong>
                </div>
                <div className="organize-summary-row">
                  <span>Page order</span>
                  <strong className={changed ? 'is-changed' : ''}>{changed ? 'Custom' : 'Original'}</strong>
                </div>
              </div>
            ) : (
              <p className="action-helper">
                <LoaderCircle size={15} aria-hidden="true" className={file ? 'spin' : ''} />
                {file ? 'Reading your PDF…' : 'Add a PDF first, then arrange its pages.'}
              </p>
            )}
          </ToolAside>
        </div>

        <ToolSeoContent tool={tool} />
      </div>
    </div>
  );
}
