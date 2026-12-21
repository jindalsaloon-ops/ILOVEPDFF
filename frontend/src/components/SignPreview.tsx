import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent } from 'react';
import type { PDFDocumentProxy } from '../lib/pdf';
import { friendlyPdfError, isRenderCancellation } from '../lib/pdf';
import { cx } from '../lib/format';
import { SIGN_FONTS, formatSignDate, type TypedSignatureFont } from '../lib/sign';

export interface PlacementCss {
  leftPct: number;
  topPct: number;
  rotate: number;
}

export interface SignPreviewProps {
  doc: PDFDocumentProxy;
  pageIndex: number;
  placementCss: PlacementCss | null;
  onPlace: (pdfPoint: { x: number; y: number }, css: PlacementCss) => void;
  disabled?: boolean;
  signatureMode: 'typed' | 'draw';
  typedText: string;
  typedFont: TypedSignatureFont;
  typedColor: string;
  drawnDataUrl: string | null;
  size: number;
  includeDate: boolean;
}

interface ViewInfo {
  width: number;
  height: number;
  pageWidth: number;
  rotate: number;
  viewport: { convertToPdfPoint: (x: number, y: number) => number[] };
}

export function SignPreview({
  doc,
  pageIndex,
  placementCss,
  onPlace,
  disabled = false,
  signatureMode,
  typedText,
  typedFont,
  typedColor,
  drawnDataUrl,
  size,
  includeDate,
}: SignPreviewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [view, setView] = useState<ViewInfo | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return undefined;

    let cancelled = false;
    let renderTask: { cancel?: () => void } | null = null;
    let frame = 0;

    setView(null);
    setError(null);

    const render = async () => {
      const available = container.clientWidth;
      if (!available || available < 40) return;
      const cssWidth = Math.min(Math.floor(available), 720);
      try {
        const page = await doc.getPage(pageIndex + 1);
        if (cancelled) return;
        const base = page.getViewport({ scale: 1 });
        const maxHeight = cssWidth < 520 ? 460 : 580;
        const cssScale = Math.min(cssWidth / base.width, maxHeight / base.height);
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const clickViewport = page.getViewport({ scale: cssScale });
        const renderViewport = page.getViewport({ scale: cssScale * dpr });

        canvas.width = Math.max(1, Math.floor(renderViewport.width));
        canvas.height = Math.max(1, Math.floor(renderViewport.height));
        canvas.style.width = `${clickViewport.width}px`;
        canvas.style.height = `${clickViewport.height}px`;

        const context = canvas.getContext('2d', { alpha: false });
        if (!context) return;
        context.fillStyle = '#ffffff';
        context.fillRect(0, 0, canvas.width, canvas.height);

        try {
          renderTask?.cancel?.();
        } catch {
          /* ignore previous cancellation */
        }
        const task = page.render({
          canvasContext: context,
          viewport: renderViewport,
        } as Parameters<typeof page.render>[0]);
        renderTask = task;
        await task.promise;
        if (cancelled) return;

        setView({
          width: clickViewport.width,
          height: clickViewport.height,
          pageWidth: base.width,
          rotate: Number(page.rotate) || 0,
          viewport: clickViewport as unknown as ViewInfo['viewport'],
        });
        setError(null);
      } catch (err) {
        if (!cancelled && !isRenderCancellation(err)) {
          setError(friendlyPdfError(err));
        }
      }
    };

    render();
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        render();
      });
    });
    observer.observe(container);

    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      try {
        renderTask?.cancel?.();
      } catch {
        /* ignore */
      }
    };
  }, [doc, pageIndex]);

  const normalize = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

  const placeAt = (relativeX: number, relativeY: number) => {
    if (!view || disabled) return;
    const left = normalize(relativeX, 0.02, 0.98);
    const top = normalize(relativeY, 0.04, 0.96);
    const point = view.viewport.convertToPdfPoint(left * view.width, top * view.height);
    onPlace(
      { x: point[0], y: point[1] },
      { leftPct: left * 100, topPct: top * 100, rotate: view.rotate },
    );
  };

  const handleClick = (event: MouseEvent<HTMLDivElement>) => {
    if (!view || disabled) return;
    const rect = event.currentTarget.getBoundingClientRect();
    placeAt((event.clientX - rect.left) / rect.width, (event.clientY - rect.top) / rect.height);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      placeAt(0.5, 0.5);
    }
  };

  const scale = view ? view.width / view.pageWidth : 1;
  const font = SIGN_FONTS.find((item) => item.id === typedFont) || SIGN_FONTS[0];
  const typed = typedText.trim();
  const hasContent = signatureMode === 'typed' ? Boolean(typed) : Boolean(drawnDataUrl);

  return (
    <div className="sign-preview" ref={containerRef}>
      {error ? <div className="sign-preview-error">{error}</div> : null}
      {!view && !error ? (
        <div className="sign-preview-skeleton" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
      ) : null}

      <div
        className={cx('sign-stage', !view && 'is-loading', disabled && 'is-disabled')}
        style={view ? { width: view.width, height: view.height } : undefined}
        role="button"
        tabIndex={view && !disabled ? 0 : -1}
        aria-label="Place your signature. Click anywhere on the page, or press Enter to place it in the centre."
        aria-disabled={disabled}
        onClick={handleClick}
        onKeyDown={handleKeyDown}
      >
        <canvas ref={canvasRef} className="sign-stage-canvas" aria-hidden="true" />

        {view && placementCss ? (
          <div
            className="sign-overlay"
            style={{
              left: `${placementCss.leftPct}%`,
              top: `${placementCss.topPct}%`,
              transform: `translate(-50%, -50%) rotate(${placementCss.rotate}deg)`,
            }}
          >
            {signatureMode === 'typed' ? (
              typed ? (
                <span
                  className="sign-overlay-text"
                  style={{
                    fontFamily: font.family,
                    fontSize: Math.max(12, size * scale),
                    color: typedColor,
                    lineHeight: 1.05,
                  }}
                >
                  {typed}
                </span>
              ) : (
                <span className="sign-overlay-placeholder">Your signature goes here</span>
              )
            ) : drawnDataUrl ? (
              <img
                className="sign-overlay-image"
                src={drawnDataUrl}
                alt="Drawn signature preview"
                draggable={false}
                style={{ width: Math.max(40, size * scale) }}
              />
            ) : (
              <span className="sign-overlay-placeholder">Your signature goes here</span>
            )}

            {includeDate && hasContent ? (
              <span className="sign-overlay-date" style={{ fontSize: Math.max(7, 10 * scale) }}>
                {formatSignDate()}
              </span>
            ) : null}
          </div>
        ) : null}

        {view && !placementCss ? (
          <div className="sign-stage-prompt" aria-hidden="true">
            <span>Click to place your signature</span>
          </div>
        ) : null}
      </div>
    </div>
  );
}
