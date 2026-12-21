import fontkit from '@pdf-lib/fontkit';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';

export type TypedSignatureFont = 'caveat' | 'helvetica' | 'times';

export interface TypedSignature {
  kind: 'typed';
  text: string;
  font: TypedSignatureFont;
  color: string;
}

export interface DrawnSignature {
  kind: 'drawn';
  pngBytes: ArrayBuffer;
  color: string;
}

export type SignatureStyle = TypedSignature | DrawnSignature;

export interface SignaturePlacement {
  /** Zero-based page index. */
  pageIndex: number;
  /** Page coordinates in PDF user space (origin bottom-left). */
  x: number;
  y: number;
}

export interface SignOptions {
  bytes: ArrayBuffer;
  signature: SignatureStyle;
  placement: SignaturePlacement;
  /** Font size in points for typed signatures, or width in points for drawn ones. */
  size: number;
  includeDate: boolean;
  fontBytes?: ArrayBuffer;
}

export const SIGN_FONTS: Array<{ id: TypedSignatureFont; label: string; family: string; sample: string }> = [
  { id: 'caveat', label: 'Handwritten', family: '"Caveat", cursive', sample: 'Signature' },
  { id: 'times', label: 'Classic', family: '"Times New Roman", Times, serif', sample: 'Signature' },
  { id: 'helvetica', label: 'Clean', family: 'Helvetica, Arial, sans-serif', sample: 'Signature' },
];

export const SIGN_COLORS = [
  { value: '#111827', label: 'Ink black' },
  { value: '#1D4ED8', label: 'Royal blue' },
  { value: '#B91C1C', label: 'Deep red' },
];

function hexToRgb(hex: string) {
  const match = /^#?([0-9a-f]{6})$/i.exec(hex || '');
  const value = match ? match[1] : '111827';
  return rgb(
    parseInt(value.slice(0, 2), 16) / 255,
    parseInt(value.slice(2, 4), 16) / 255,
    parseInt(value.slice(4, 6), 16) / 255,
  );
}

export function formatSignDate(date = new Date()): string {
  return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}

export class SignError extends Error {}

export async function signPdf(options: SignOptions): Promise<Uint8Array> {
  const { bytes, signature, placement, size, includeDate, fontBytes } = options;

  let pdfDoc;
  try {
    pdfDoc = await PDFDocument.load(bytes, { ignoreEncryption: false, updateMetadata: false });
  } catch (error) {
    const name = (error as { name?: string } | null)?.name || '';
    if (name === 'EncryptedPDFError' || /encrypt/i.test(String((error as Error)?.message))) {
      throw new SignError('This PDF is password-protected. Unlock it first with Unlock PDF, then sign it.');
    }
    throw new SignError("This PDF couldn't be opened for signing. It may be damaged — try Repair PDF first.");
  }

  const pages = pdfDoc.getPages();
  const page = pages[placement.pageIndex];
  if (!page) throw new SignError('The selected page could not be found in this PDF.');

  const color = hexToRgb(signature.color);
  let width = 0;
  let height = 0;

  if (signature.kind === 'typed') {
    const text = signature.text.trim();
    if (!text) throw new SignError('Type your name or signature first.');
    if (!Number.isFinite(size) || size < 8 || size > 200) throw new SignError('Choose a signature size between 8 and 200.');

    let font;
    if (signature.font === 'caveat') {
      if (!fontBytes) throw new SignError('The handwriting font could not be loaded. Reload the page and try again.');
      pdfDoc.registerFontkit(fontkit);
      font = await pdfDoc.embedFont(fontBytes, { subset: true });
    } else if (signature.font === 'times') {
      font = await pdfDoc.embedFont(StandardFonts.TimesRomanItalic);
    } else {
      font = await pdfDoc.embedFont(StandardFonts.Helvetica);
    }

    width = font.widthOfTextAtSize(text, size);
    height = font.heightAtSize(size);
    page.drawText(text, {
      x: placement.x - width / 2,
      y: placement.y - height * 0.42,
      size,
      font,
      color,
    });
  } else {
    if (!signature.pngBytes || signature.pngBytes.byteLength === 0) {
      throw new SignError('Draw your signature first.');
    }
    if (!Number.isFinite(size) || size < 40 || size > 500) throw new SignError('Choose a signature width between 40 and 500.');
    const image = await pdfDoc.embedPng(signature.pngBytes);
    const aspect = image.height / image.width;
    width = size;
    height = width * aspect;
    page.drawImage(image, {
      x: placement.x - width / 2,
      y: placement.y - height / 2,
      width,
      height,
    });
  }

  if (includeDate) {
    const dateFont = await pdfDoc.embedFont(StandardFonts.Helvetica);
    const dateText = formatSignDate();
    const dateSize = 10;
    const dateWidth = dateFont.widthOfTextAtSize(dateText, dateSize);
    let dateY = placement.y - height / 2 - 16;
    // Keep the date inside the page when the signature sits close to the bottom edge.
    if (dateY < 14) dateY = placement.y + height / 2 + 8;
    page.drawText(dateText, {
      x: placement.x - dateWidth / 2,
      y: dateY,
      size: dateSize,
      font: dateFont,
      color: rgb(0.32, 0.36, 0.42),
    });
  }

  return pdfDoc.save();
}
