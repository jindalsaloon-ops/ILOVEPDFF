import { useEffect, useRef, useState } from 'react';
import type { PDFDocumentProxy } from '../lib/pdf';
import { isRenderCancellation } from '../lib/pdf';
import { cx } from '../lib/format';

interface PdfPageThumbProps {
  doc: PDFDocumentProxy;
  pageNumber: number;
  /** Target CSS width in px. The height follows the page's aspect ratio. */
  width?: number;
  className?: string;
}

/**
 * Lazily renders a single PDF page to a canvas when it scrolls near the viewport.
 */
export function PdfPageThumb({ doc, pageNumber, width = 150, className }: PdfPageThumbProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [visible, setVisible] = useState(false);
  const [rendered, setRendered] = useState(false);
  const [aspect, setAspect] = useState<string>('0.707');

  useEffect(() => {
    setRendered(false);
    const node = wrapRef.current;
    if (!node) return undefined;
    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return undefined;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: '400px 0px' },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [doc, pageNumber]);

  useEffect(() => {
    if (!visible) return undefined;
    let cancelled = false;
    let task: { cancel?: () => void } | null = null;

    (async () => {
      try {
        const page = await doc.getPage(pageNumber);
        if (cancelled) return;
        const base = page.getViewport({ scale: 1 });
        setAspect(`${base.width} / ${base.height}`);
        const targetWidth = Math.min(width * 1.5, 420);
        const scale = (targetWidth / base.width) * Math.min(window.devicePixelRatio || 1, 2);
        const viewport = page.getViewport({ scale });
        const canvas = canvasRef.current;
        if (!canvas || cancelled) return;
        canvas.width = Math.max(1, Math.floor(viewport.width));
        canvas.height = Math.max(1, Math.floor(viewport.height));
        const context = canvas.getContext('2d', { alpha: false });
        if (!context) return;
        context.fillStyle = '#ffffff';
        context.fillRect(0, 0, canvas.width, canvas.height);
        const renderTask = page.render({ canvasContext: context, viewport } as Parameters<typeof page.render>[0]);
        task = renderTask;
        await renderTask.promise;
        if (!cancelled) setRendered(true);
      } catch (error) {
        if (!isRenderCancellation(error)) {
          /* Leave the placeholder in place if a single page fails to preview. */
        }
      }
    })();

    return () => {
      cancelled = true;
      try {
        task?.cancel?.();
      } catch {
        /* ignore cancellation errors */
      }
    };
  }, [doc, pageNumber, width, visible]);

  return (
    <div ref={wrapRef} className={cx('pdf-thumb', className)} style={{ aspectRatio: aspect }}>
      <canvas ref={canvasRef} className={cx('pdf-thumb-canvas', rendered && 'is-ready')} aria-hidden="true" />
      {!rendered ? (
        <span className="pdf-thumb-skeleton" aria-hidden="true">
          <span />
          <span />
          <span />
        </span>
      ) : null}
    </div>
  );
}
