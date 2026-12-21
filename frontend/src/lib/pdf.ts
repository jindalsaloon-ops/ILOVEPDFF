import * as pdfjsLib from 'pdfjs-dist';
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import type { PDFDocumentLoadingTask, PDFDocumentProxy } from 'pdfjs-dist';

pdfjsLib.GlobalWorkerOptions.workerSrc = workerUrl;

export { pdfjsLib };
export type { PDFDocumentLoadingTask, PDFDocumentProxy };

export interface LoadedPdf {
  doc: PDFDocumentProxy;
  task: PDFDocumentLoadingTask;
}

/** Load a PDF into PDF.js. A copy of the bytes is passed so callers can reuse theirs. */
export async function loadPdfDocument(bytes: ArrayBuffer): Promise<LoadedPdf> {
  const copy = new Uint8Array(bytes.slice(0));
  const task = pdfjsLib.getDocument({ data: copy });
  const doc = await task.promise;
  return { doc, task };
}

export async function getPdfPageCount(file: File): Promise<number> {
  const { doc, task } = await loadPdfDocument(await file.arrayBuffer());
  try {
    return doc.numPages;
  } finally {
    await task.destroy().catch(() => {});
  }
}

export function friendlyPdfError(error: unknown): string {
  const name = (error as { name?: string } | null)?.name || '';
  if (name === 'PasswordException') {
    return 'This PDF is password-protected. Unlock it first with the Unlock PDF tool, then try again.';
  }
  if (name === 'InvalidPDFException' || name === 'FormatError') {
    return "This file doesn't look like a readable PDF. It may be damaged — try Repair PDF first.";
  }
  if (name === 'MissingPDFException') {
    return 'The PDF could not be loaded. Please choose the file again.';
  }
  return 'The preview could not be loaded for this PDF. You can still try the tool, or repair the file first.';
}

/** Convert a PDF.js render error (usually caused by cancellation) into a no-op. */
export function isRenderCancellation(error: unknown): boolean {
  const name = (error as { name?: string } | null)?.name || '';
  return name === 'RenderingCancelledException' || name === 'AbortException';
}
