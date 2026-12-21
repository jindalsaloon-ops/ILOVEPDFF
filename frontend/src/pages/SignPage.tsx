import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Eraser,
  Info,
  LoaderCircle,
  MousePointerClick,
  PenLine,
  Type as TypeIcon,
  X,
} from 'lucide-react';
import { TOOL_BY_SLUG } from '../data/tools';
import { useSite } from '../context/SiteContext';
import { extensionOf, fileStem, formatBytes } from '../lib/format';
import {
  friendlyPdfError,
  loadPdfDocument,
  type PDFDocumentLoadingTask,
  type PDFDocumentProxy,
} from '../lib/pdf';
import {
  SIGN_COLORS,
  SIGN_FONTS,
  SignError,
  formatSignDate,
  signPdf,
  type DrawnSignature,
  type TypedSignatureFont,
} from '../lib/sign';
import { Dropzone } from '../components/Dropzone';
import { FileList, type SelectedFile } from '../components/FileList';
import { ResultPanel } from '../components/ResultPanel';
import { SignPreview, type PlacementCss } from '../components/SignPreview';
import { StepHeading, ToolAside, ToolHeader } from '../components/ToolChrome';
import { ToolSeoContent } from '../components/ToolSeoContent';
import { Callout, Field, RangeField, Segmented, Toggle } from '../components/ui';
import { cx } from '../lib/format';
import type { ProcessResult } from '../lib/api';

const tool = TOOL_BY_SLUG['sign-pdf'];

interface DrawnState extends DrawnSignature {
  dataUrl: string;
  aspect: number;
}

function base64ToArrayBuffer(base64: string): ArrayBuffer {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return bytes.buffer;
}

/* ------------------------------- Draw pad -------------------------------- */

function DrawPad({ onDrawn }: { onDrawn: (signature: DrawnState | null) => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawingRef = useRef(false);
  const lastRef = useRef<{ x: number; y: number } | null>(null);
  const onDrawnRef = useRef(onDrawn);
  const [hasInk, setHasInk] = useState(false);
  onDrawnRef.current = onDrawn;

  const exportTrimmed = () => {
    const source = canvasRef.current;
    if (!source) return;
    const context = source.getContext('2d');
    if (!context) return;
    const { width, height } = source;
    let pixels: ImageData;
    try {
      pixels = context.getImageData(0, 0, width, height);
    } catch {
      return;
    }
    const data = pixels.data;
    let minX = width;
    let minY = height;
    let maxX = -1;
    let maxY = -1;
    const step = 2;
    for (let y = 0; y < height; y += step) {
      for (let x = 0; x < width; x += step) {
        if (data[(y * width + x) * 4 + 3] > 16) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }
    if (maxX < 0) {
      onDrawnRef.current(null);
      return;
    }
    const pad = Math.round(14 * (width / 560));
    minX = Math.max(0, minX - pad);
    minY = Math.max(0, minY - pad);
    maxX = Math.min(width - 1, maxX + pad);
    maxY = Math.min(height - 1, maxY + pad);
    const w = maxX - minX + 1;
    const h = maxY - minY + 1;
    const trimmed = document.createElement('canvas');
    trimmed.width = w;
    trimmed.height = h;
    const trimContext = trimmed.getContext('2d');
    if (!trimContext) return;
    trimContext.drawImage(source, minX, minY, w, h, 0, 0, w, h);
    const dataUrl = trimmed.toDataURL('image/png');
    const base64 = dataUrl.split(',')[1] || '';
    try {
      onDrawnRef.current({ kind: 'drawn', pngBytes: base64ToArrayBuffer(base64), dataUrl, aspect: h / w, color: '#111827' });
    } catch {
      onDrawnRef.current(null);
    }
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    canvas.width = Math.round((rect.width || 560) * dpr);
    canvas.height = Math.round((rect.height || 200) * dpr);
    const context = canvas.getContext('2d');
    if (context) {
      context.lineCap = 'round';
      context.lineJoin = 'round';
      context.strokeStyle = '#111827';
      context.fillStyle = '#111827';
      context.lineWidth = 3.4 * dpr;
    }
    onDrawnRef.current(null);
  }, []);

  const positionOf = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    const canvas = event.currentTarget;
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * (canvas.width / rect.width),
      y: (event.clientY - rect.top) * (canvas.height / rect.height),
    };
  };

  const onPointerDown = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    if (event.button !== undefined && event.button !== 0 && event.pointerType === 'mouse') return;
    event.preventDefault();
    const canvas = event.currentTarget;
    const context = canvas.getContext('2d');
    if (!context) return;
    canvas.setPointerCapture(event.pointerId);
    drawingRef.current = true;
    const point = positionOf(event);
    lastRef.current = point;
    context.beginPath();
    context.arc(point.x, point.y, context.lineWidth / 2, 0, Math.PI * 2);
    context.fill();
    setHasInk(true);
    onDrawnRef.current(null);
  };

  const onPointerMove = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    event.preventDefault();
    const canvas = event.currentTarget;
    const context = canvas.getContext('2d');
    const last = lastRef.current;
    if (!context || !last) return;
    const point = positionOf(event);
    context.beginPath();
    context.moveTo(last.x, last.y);
    context.lineTo(point.x, point.y);
    context.stroke();
    lastRef.current = point;
  };

  const finishStroke = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    lastRef.current = null;
    try {
      event.currentTarget.releasePointerCapture(event.pointerId);
    } catch {
      /* pointer capture may already be released */
    }
    exportTrimmed();
  };

  const clear = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext('2d');
    if (!context) return;
    context.clearRect(0, 0, canvas.width, canvas.height);
    setHasInk(false);
    onDrawnRef.current(null);
  };

  return (
    <div className="draw-pad">
      <div className="draw-pad-head">
        <span className="field-label">Draw your signature</span>
        <button type="button" className="btn btn-ghost btn-xs" onClick={clear} disabled={!hasInk}>
          <Eraser size={14} aria-hidden="true" /> Clear
        </button>
      </div>
      <div className="draw-pad-canvas-wrap">
        <canvas
          ref={canvasRef}
          className="draw-pad-canvas"
          aria-label="Signature drawing area. Draw with your mouse, finger or stylus."
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={finishStroke}
          onPointerCancel={finishStroke}
        />
        {!hasInk ? <span className="draw-pad-placeholder">Sign here</span> : null}
        <span className="draw-pad-baseline" aria-hidden="true" />
      </div>
    </div>
  );
}

/* ------------------------------- Sign page -------------------------------- */

interface PlacementState {
  pdf: { x: number; y: number };
  css: PlacementCss;
}

export function SignPage() {
  const { config } = useSite();
  const maxFileSizeMb = config.maxFileSizeMb;
  const maxBytes = maxFileSizeMb * 1024 * 1024;

  const [file, setFile] = useState<SelectedFile | null>(null);
  const [bytes, setBytes] = useState<ArrayBuffer | null>(null);
  const [doc, setDoc] = useState<PDFDocumentProxy | null>(null);
  const [numPages, setNumPages] = useState(0);
  const [loading, setLoading] = useState(false);
  const [docError, setDocError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [pageIndex, setPageIndex] = useState(0);
  const [placement, setPlacement] = useState<PlacementState | null>(null);

  const [signatureMode, setSignatureMode] = useState<'typed' | 'draw'>('typed');
  const [typedText, setTypedText] = useState('');
  const [typedFont, setTypedFont] = useState<TypedSignatureFont>('caveat');
  const [typedColor, setTypedColor] = useState(SIGN_COLORS[0].value);
  const [drawn, setDrawn] = useState<DrawnState | null>(null);
  const [size, setSize] = useState(44);
  const [includeDate, setIncludeDate] = useState(true);
  const [fontBytes, setFontBytes] = useState<ArrayBuffer | null>(null);

  const [signing, setSigning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ProcessResult | null>(null);
  const resultUrlRef = useRef<string | null>(null);

  useEffect(() => {
    return () => {
      if (resultUrlRef.current) URL.revokeObjectURL(resultUrlRef.current);
    };
  }, []);

  // Handwriting font used both for CSS previews and for embedding into the PDF.
  useEffect(() => {
    let cancelled = false;
    fetch('/fonts/Caveat-Regular.ttf')
      .then((response) => {
        if (!response.ok) throw new Error('Font request failed');
        return response.arrayBuffer();
      })
      .then((buffer) => {
        if (!cancelled) setFontBytes(buffer);
      })
      .catch(() => {
        /* The fallback message appears only if the user picks this style. */
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Read the selected PDF in the browser for previews and for pdf-lib signing.
  useEffect(() => {
    if (!file) {
      setDoc(null);
      setNumPages(0);
      setBytes(null);
      setLoading(false);
      setDocError(null);
      return undefined;
    }
    let cancelled = false;
    let task: PDFDocumentLoadingTask | null = null;
    setDoc(null);
    setNumPages(0);
    setBytes(null);
    setDocError(null);
    setLoading(true);

    (async () => {
      try {
        const raw = await file.file.arrayBuffer();
        const loaded = await loadPdfDocument(raw);
        task = loaded.task;
        if (cancelled) {
          loaded.task.destroy().catch(() => {});
          return;
        }
        setBytes(raw);
        setDoc(loaded.doc);
        setNumPages(loaded.doc.numPages);
        setLoading(false);
      } catch (err) {
        if (!cancelled) {
          setDocError(friendlyPdfError(err));
          setLoading(false);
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
    setPlacement(null);
    setPageIndex(0);
    setFile({ id: `${Date.now()}-${next.name}`, file: next });
  };

  const goToPage = (next: number) => {
    if (next < 0 || next >= numPages || next === pageIndex) return;
    setPageIndex(next);
    setPlacement(null);
    setError(null);
  };

  const changeMode = (mode: 'typed' | 'draw') => {
    setSignatureMode(mode);
    setDrawn(null);
    setSize(mode === 'draw' ? 170 : 44);
    setError(null);
  };

  const handlePlace = (pdfPoint: { x: number; y: number }, css: PlacementCss) => {
    setPlacement({ pdf: pdfPoint, css });
    setError(null);
  };

  const sign = async () => {
    if (!file || !doc || !bytes) {
      setError('Add a PDF first and wait for the page preview to load.');
      return;
    }
    if (!placement) {
      setError('Click anywhere on the page preview to choose where your signature goes.');
      return;
    }
    if (signatureMode === 'typed') {
      if (!typedText.trim()) {
        setError('Type your name or signature in step 3 first.');
        return;
      }
      if (typedFont === 'caveat' && !fontBytes) {
        setError('The handwriting style is still loading. Wait a moment and try again.');
        return;
      }
    } else if (!drawn) {
      setError('Draw your signature in the box in step 3 first.');
      return;
    }

    setError(null);
    setSigning(true);
    const started = Date.now();
    try {
      const output = await signPdf({
        bytes: bytes.slice(0),
        signature:
          signatureMode === 'typed'
            ? { kind: 'typed', text: typedText.trim(), font: typedFont, color: typedColor }
            : { kind: 'drawn', pngBytes: drawn!.pngBytes, color: drawn!.color },
        placement: { pageIndex, x: placement.pdf.x, y: placement.pdf.y },
        size,
        includeDate,
        fontBytes: typedFont === 'caveat' ? fontBytes || undefined : undefined,
      });
      const blob = new Blob([output as unknown as BlobPart], { type: 'application/pdf' });
      if (resultUrlRef.current) URL.revokeObjectURL(resultUrlRef.current);
      const url = URL.createObjectURL(blob);
      resultUrlRef.current = url;
      setResult({
        blob,
        url,
        filename: `${fileStem(file.file.name)}_signed.pdf`,
        size: blob.size,
        originalSize: file.file.size,
        processingMs: Date.now() - started,
        outputCount: null,
      });
      setSigning(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setSigning(false);
      setError(err instanceof SignError ? err.message : "The PDF couldn't be signed. It may be damaged or protected.");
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
    setSigning(false);
    setPlacement(null);
    setPageIndex(0);
    setDrawn(null);
    setTypedText('');
    setSignatureMode('typed');
    setSize(44);
    setIncludeDate(true);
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

  const activeFont = SIGN_FONTS.find((item) => item.id === typedFont) || SIGN_FONTS[0];

  return (
    <div className="page tool-page sign-page">
      <div className="container">
        <ToolHeader tool={tool} />

        <div className="tool-layout">
          <section className="workspace-card" aria-label="Sign PDF workspace">
            {!file ? (
              <div className="workspace-section">
                <StepHeading
                  step={1}
                  title="Select your PDF"
                  helper={`A PDF file · up to ${formatBytes(maxBytes, 0)}. Signing happens entirely in your browser — the file never leaves your device.`}
                />
                <Dropzone accept={['.pdf']} acceptLabel="A PDF file" maxFileSizeMb={maxFileSizeMb} onFiles={pickFile} />
                {notice ? (
                  <Callout tone="warning" className="workspace-notice">
                    {notice}
                  </Callout>
                ) : null}
                <div className="sign-intro-grid">
                  <div className="sign-intro-card">
                    <span className="sign-intro-icon" aria-hidden="true">
                      <TypeIcon size={19} />
                    </span>
                    <strong>Type it</strong>
                    <p>Choose a handwritten or classic style and type your name.</p>
                  </div>
                  <div className="sign-intro-card">
                    <span className="sign-intro-icon" aria-hidden="true">
                      <PenLine size={19} />
                    </span>
                    <strong>Or draw it</strong>
                    <p>Use your mouse, finger or stylus to sign in your own handwriting.</p>
                  </div>
                  <div className="sign-intro-card">
                    <span className="sign-intro-icon" aria-hidden="true">
                      <MousePointerClick size={19} />
                    </span>
                    <strong>Click to place it</strong>
                    <p>Pick the page and position, add today&apos;s date, then download.</p>
                  </div>
                </div>
              </div>
            ) : (
              <>
                <div className="workspace-section sign-file-section">
                  <StepHeading
                    step={1}
                    title="Your document"
                    helper={
                      doc
                        ? `${numPages} page${numPages === 1 ? '' : 's'} · ${formatBytes(file.file.size)} · signing stays on this device`
                        : `${formatBytes(file.file.size)} · opening your PDF…`
                    }
                  />
                  <FileList
                    files={[file]}
                    onRemove={() => {
                      setFile(null);
                      setPlacement(null);
                      setPageIndex(0);
                      setError(null);
                    }}
                    disabled={signing}
                  />
                  {notice ? (
                    <Callout tone="warning" className="workspace-notice">
                      {notice}
                    </Callout>
                  ) : null}
                </div>

                <div className="workspace-section sign-workspace-section">
                  <StepHeading
                    step={2}
                    title="Place your signature"
                    helper="Click anywhere on the page to set where your signature will appear. Use the arrows to switch pages."
                  />

                  {loading ? (
                    <div className="organize-loading" role="status">
                      <LoaderCircle size={22} className="spin" aria-hidden="true" />
                      <span>Opening your PDF…</span>
                    </div>
                  ) : null}

                  {docError ? (
                    <Callout tone="warning">
                      {docError} You can&apos;t sign this file until it can be opened.
                    </Callout>
                  ) : null}

                  {doc ? (
                    <div className="sign-stage-wrap">
                      <div className="sign-page-nav">
                        <button
                          type="button"
                          className="icon-btn"
                          aria-label="Previous page"
                          disabled={pageIndex === 0}
                          onClick={() => goToPage(pageIndex - 1)}
                        >
                          <ChevronLeft size={18} aria-hidden="true" />
                        </button>
                        <span className="sign-page-label">
                          Page <strong>{pageIndex + 1}</strong> of {numPages}
                        </span>
                        <button
                          type="button"
                          className="icon-btn"
                          aria-label="Next page"
                          disabled={pageIndex >= numPages - 1}
                          onClick={() => goToPage(pageIndex + 1)}
                        >
                          <ChevronRight size={18} aria-hidden="true" />
                        </button>
                        {placement ? (
                          <button
                            type="button"
                            className="btn btn-ghost btn-xs sign-remove-placement"
                            onClick={() => setPlacement(null)}
                          >
                            <X size={13} aria-hidden="true" /> Remove placement
                          </button>
                        ) : null}
                      </div>

                      <SignPreview
                        doc={doc}
                        pageIndex={pageIndex}
                        placementCss={placement?.css || null}
                        onPlace={handlePlace}
                        disabled={signing}
                        signatureMode={signatureMode}
                        typedText={typedText}
                        typedFont={typedFont}
                        typedColor={typedColor}
                        drawnDataUrl={drawn?.dataUrl || null}
                        size={size}
                        includeDate={includeDate}
                      />

                      <p className="sign-stage-hint">
                        <MousePointerClick size={15} aria-hidden="true" />
                        {placement
                          ? `Signature placed on page ${pageIndex + 1}. Click again to move it.`
                          : 'Click anywhere on the page to choose where your signature goes.'}
                      </p>
                    </div>
                  ) : null}
                </div>

                <div className="workspace-section sign-controls-section">
                  <StepHeading
                    step={3}
                    title="Create your signature"
                    helper="Type your name or draw it — your signature is embedded into the PDF on this device."
                  />

                  <Segmented
                    value={signatureMode}
                    onChange={changeMode}
                    ariaLabel="Signature method"
                    disabled={signing}
                    options={[
                      { value: 'typed', label: 'Type', icon: <TypeIcon size={16} aria-hidden="true" /> },
                      { value: 'draw', label: 'Draw', icon: <PenLine size={16} aria-hidden="true" /> },
                    ]}
                  />

                  {signatureMode === 'typed' ? (
                    <div className="sign-controls-grid">
                      <Field label="Your name or signature" htmlFor="sign-text" className="sign-text-field">
                        <input
                          id="sign-text"
                          className="input input-sign-text"
                          type="text"
                          maxLength={60}
                          placeholder="e.g. Alex Morgan"
                          autoComplete="off"
                          spellCheck={false}
                          style={{ fontFamily: activeFont.family }}
                          value={typedText}
                          disabled={signing}
                          onChange={(event) => {
                            setTypedText(event.target.value);
                            setError(null);
                          }}
                        />
                      </Field>

                      <div className="field">
                        <span className="field-label">Style</span>
                        <div className="sign-font-options" role="group" aria-label="Signature style">
                          {SIGN_FONTS.map((fontOption) => (
                            <button
                              key={fontOption.id}
                              type="button"
                              className={cx('sign-font-btn', typedFont === fontOption.id && 'is-selected')}
                              style={{ fontFamily: fontOption.family }}
                              aria-pressed={typedFont === fontOption.id}
                              disabled={signing}
                              onClick={() => setTypedFont(fontOption.id)}
                            >
                              {fontOption.sample}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="field">
                        <span className="field-label">Ink colour</span>
                        <div className="sign-colors" role="group" aria-label="Ink colour">
                          {SIGN_COLORS.map((color) => (
                            <button
                              key={color.value}
                              type="button"
                              className={cx('sign-color-btn', typedColor === color.value && 'is-selected')}
                              aria-label={color.label}
                              aria-pressed={typedColor === color.value}
                              disabled={signing}
                              onClick={() => setTypedColor(color.value)}
                            >
                              <span style={{ backgroundColor: color.value }} aria-hidden="true" />
                            </button>
                          ))}
                        </div>
                      </div>

                      <RangeField
                        label="Signature size"
                        value={size}
                        onChange={setSize}
                        min={20}
                        max={96}
                        suffix=" pt"
                        disabled={signing}
                      />
                    </div>
                  ) : (
                    <div className="sign-draw-area">
                      <DrawPad onDrawn={setDrawn} />
                      <div className="sign-draw-side">
                        <RangeField
                          label="Signature width"
                          value={size}
                          onChange={setSize}
                          min={70}
                          max={300}
                          suffix=" pt"
                          disabled={signing}
                        />
                        <p className="inline-hint">
                          Your drawing is trimmed to its edges and placed where you clicked on the page.
                        </p>
                      </div>
                    </div>
                  )}

                  <Toggle
                    checked={includeDate}
                    onChange={setIncludeDate}
                    label="Add today's date under the signature"
                    description={formatSignDate()}
                    disabled={signing}
                  />
                </div>
              </>
            )}
          </section>

          <ToolAside
            tool={tool}
            actionLabel="Sign & download PDF"
            onSubmit={sign}
            disabled={!file || !doc || signing}
            processing={signing}
            error={error}
          >
            {doc ? (
              placement ? (
                <p className="action-helper action-helper-ready">
                  <MousePointerClick size={15} aria-hidden="true" /> Signature will appear on page {pageIndex + 1}.
                </p>
              ) : (
                <p className="action-helper">
                  <MousePointerClick size={15} aria-hidden="true" /> Click the page preview to choose a spot.
                </p>
              )
            ) : (
              <p className="action-helper">
                <Info size={15} aria-hidden="true" /> Add a PDF first, then create and place your signature.
              </p>
            )}
          </ToolAside>
        </div>

        <ToolSeoContent tool={tool} />
      </div>
    </div>
  );
}
