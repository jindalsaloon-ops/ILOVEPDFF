import { BLOG_BY_SLUG, BLOG_CATEGORIES, BLOG_POSTS, type BlogCategory, type BlogMeta } from './blog-meta';

export type BlogBlock =
  | { type: 'p'; text: string }
  | { type: 'h2'; text: string }
  | { type: 'h3'; text: string }
  | { type: 'ul' | 'ol'; items: string[] }
  | { type: 'tip'; tone?: 'info' | 'warning' | 'success'; title: string; text: string }
  | { type: 'tool'; slug: string; text: string };

export interface BlogFaq {
  question: string;
  answer: string;
}

export interface BlogPost extends BlogMeta {
  intro: string;
  blocks: BlogBlock[];
  faqs: BlogFaq[];
}

interface BlogContent {
  intro: string;
  blocks: BlogBlock[];
  faqs: BlogFaq[];
}

const CONTENT: Record<string, BlogContent> = {
  'compress-pdf-without-losing-quality': {
    intro:
      'Compression is always a trade-off between file size and detail. The good news is that most PDFs shrink a lot before anyone notices a difference — as long as you choose the strength for the right reason and check the pages that matter.',
    blocks: [
      { type: 'h2', text: 'What PDF compression actually changes' },
      {
        type: 'p',
        text: 'A PDF can be large for several reasons, and compression targets the heaviest ones first. Text and vector lines usually take very little space; photos, scanned pages and embedded fonts are what make a file heavy.',
      },
      {
        type: 'ul',
        items: [
          '**Images are resampled or recompressed.** Photos may be stored at a lower resolution or with stronger JPEG compression.',
          '**Unnecessary data is removed.** Duplicate resources, unused objects and redundant structure can be cleaned up.',
          '**Pages can be linearised.** A linearised PDF is arranged so the first page can display before the whole file finishes downloading.',
          '**Colour can be converted to grayscale.** This can save space, but only choose it when colour is not important.',
        ],
      },
      {
        type: 'p',
        text: 'Plain text normally stays sharp because it is not turned into an image. If a PDF is mostly typed text and already small, compression may barely change its size — and that is normal.',
      },
      { type: 'h2', text: 'Choose the right compression strength' },
      {
        type: 'ul',
        items: [
          '**Light compression:** best for contracts, portfolios and anything with logos or photos that must stay crisp. The saving is smaller, but quality is close to the original.',
          '**Medium compression:** a sensible default for email attachments, invoices and reports. Images are reduced enough to notice the size drop without looking rough.',
          '**Maximum compression:** useful for large scanned batches where readability matters more than photo detail. Always inspect small print afterwards.',
        ],
      },
      {
        type: 'tool',
        slug: 'compress-pdf',
        text: 'Upload a PDF, pick a compression level and download the smaller file. The original on your device is never modified.',
      },
      { type: 'h2', text: 'A safe step-by-step workflow' },
      {
        type: 'ol',
        items: [
          '**Keep the original file.** Work on a copy so you can go back if the result looks too soft.',
          '**Start with a lighter setting.** If the new file is still too large, compress again from the original with a stronger setting — not from the already compressed copy.',
          '**Compare the important pages.** Zoom in on small print, signatures, stamps, charts and QR codes.',
          '**Check the page count and file size.** A smaller file is only useful if every page is still there and readable.',
          '**Rename the result clearly.** For example, use "invoice-compressed.pdf" so you do not send the wrong version.',
        ],
      },
      {
        type: 'tip',
        tone: 'warning',
        title: 'Keep the original',
        text: 'Compression discards detail. Keep the uncompressed original for printing, editing or future use, and send the compressed copy only when a size limit or faster sharing calls for it.',
      },
      { type: 'h2', text: 'When compression will not help much' },
      {
        type: 'p',
        text: 'A text-only PDF that is already a few hundred kilobytes has little to give. Password-protected PDFs also need to be unlocked (using the password you know) before many tools can optimise them. If a scan is huge because it is 600 DPI, stronger compression or a lower-resolution scan will help far more than repeating light compression.',
      },
      { type: 'h2', text: 'Quality checklist before you send' },
      {
        type: 'ul',
        items: [
          'View the result at 100% and 200% zoom, not just page-fit view.',
          'Check the smallest text: footnotes, terms, totals and dates.',
          'Look at photos and charts for blocky artefacts or blurred edges.',
          'Open the last page to confirm nothing was cut off.',
          'If you need a quick visual check, [PDF to JPG](/tool/pdf-to-jpg) can render pages as images so you can inspect them on any device.',
        ],
      },
      {
        type: 'p',
        text: 'If the compressed PDF is a scan that still has no selectable text, [OCR PDF](/tool/ocr-pdf) can add a searchable text layer first. Do that before compressing, then compress the searchable version.',
      },
    ],
    faqs: [
      {
        question: 'Does compressing a PDF reduce its quality?',
        answer:
          'It can, mainly in images and scanned pages. Text usually stays sharp. Light settings preserve more detail; strong settings save more space. Always check small print before sending.',
      },
      {
        question: 'Why did my PDF only shrink a little?',
        answer:
          'Text-heavy PDFs that are already well produced have little redundant data. Files shrink most when they contain large photos or high-resolution scans.',
      },
    ],
  },

  'merge-multiple-pdf-files': {
    intro:
      'Merging is one of the simplest ways to make a stack of PDFs easier to send and read. A little preparation beforehand prevents the usual problems: mixed page sizes, missing pages and a combined file that is suddenly too large for email.',
    blocks: [
      { type: 'h2', text: 'Prepare your files first' },
      {
        type: 'ul',
        items: [
          '**Put every file in the order you want.** Merge follows the order in which you add or arrange the files.',
          '**Unlock password-protected PDFs** with the password you know before merging. A locked file cannot be combined cleanly.',
          '**Remove blank or duplicate pages** from each source document if you do not need them. [Organize PDF](/tool/organize-pdf) lets you reorder or remove pages visually.',
          '**Check page orientation.** Mixing landscape and portrait pages is fine, but the result will alternate sizes unless you make them consistent first.',
        ],
      },
      { type: 'h2', text: 'Merge your PDFs step by step' },
      {
        type: 'ol',
        items: [
          'Open [Merge PDF](/tool/merge-pdf) and add between two and twenty PDF files. Each file can be up to 100 MB.',
          'Arrange the files in the order you want them to appear. The first file becomes the start of the combined document.',
          'Optionally add bookmarks or a table of contents page so readers can jump between sections.',
          'Run the merge, then download the finished PDF to your device.',
        ],
      },
      {
        type: 'tool',
        slug: 'merge-pdf',
        text: 'Combine up to 20 PDFs in the order you choose, with optional bookmarks and a table of contents page.',
      },
      { type: 'h2', text: 'How page order works' },
      {
        type: 'p',
        text: 'If you add a cover letter, an agreement and an annexure, the merged PDF is arranged as cover letter first, agreement second and annexure last. Each document keeps its own internal page order. Use the move controls in the file list to correct the sequence before merging; it is much easier than fixing page order afterwards.',
      },
      { type: 'h2', text: 'Polish the combined document' },
      {
        type: 'ul',
        items: [
          '**Fix page order after merging:** [Organize PDF](/tool/organize-pdf) shows thumbnails so you can move or remove individual pages.',
          '**Add page numbers:** [Page Numbers](/tool/page-numbers) places numbering in the position, font and format you choose — useful for long combined files.',
          '**Shrink the result:** if the merged file is too large to send, run it through [Compress PDF](/tool/compress-pdf).',
        ],
      },
      {
        type: 'tip',
        tone: 'info',
        title: 'Keep a copy of each original',
        text: 'Save the merged PDF under a new name so the individual source files stay available for future edits.',
      },
      { type: 'h2', text: 'Before you share the merged PDF' },
      {
        type: 'p',
        text: 'Open the result and check the joins between documents: confirm the page count is the sum of the originals, no cover page is missing and page sizes look right. If the PDF contains confidential material, review who you are sending it to and consider [Protect PDF](/tool/protect-pdf) with a password.',
      },
    ],
    faqs: [
      {
        question: 'How many PDFs can I merge at once?',
        answer: 'Up to 20 PDFs can be combined in one go, with a maximum of 100 MB per file.',
      },
      {
        question: 'Can I merge password-protected PDFs?',
        answer:
          'Unlock each file with its known password first, then merge the unlocked copies. Locked files cannot be merged directly.',
      },
    ],
  },

  'convert-jpg-to-pdf': {
    intro:
      'Images are convenient for photos and scans, but a folder of loose JPGs is awkward to send and easy to mix up. Turning them into a single PDF keeps pages in order, works on almost every device and is much easier to print.',
    blocks: [
      { type: 'h2', text: 'When JPG to PDF is the right move' },
      {
        type: 'ul',
        items: [
          '**Scanned paperwork:** receipts, signed forms and ID copies in one neat file.',
          '**Photo documents:** photographed whiteboards, notes or pages that need to be shared as a document.',
          '**Portfolios and listings:** several photos arranged as pages in a set order.',
          '**Forms that require a PDF:** many portals and offices accept PDF uploads but not loose image files.',
        ],
      },
      { type: 'h2', text: 'Convert images to PDF step by step' },
      {
        type: 'ol',
        items: [
          'Open [JPG to PDF](/tool/jpg-to-pdf) and add up to 50 images. JPG, PNG, WebP, GIF, BMP and TIFF are supported.',
          'Put the images in the order you want the pages to appear.',
          'Choose a page-fit option: fit the image to a page, fit the page to the image, or fill the page.',
          'Pick colour or greyscale, and turn on auto-rotate if some photos were taken sideways.',
          'Convert, then download the finished PDF.',
        ],
      },
      {
        type: 'tool',
        slug: 'jpg-to-pdf',
        text: 'Combine up to 50 JPG, PNG, WebP, GIF, BMP or TIFF images into one PDF with page fit and rotation controls.',
      },
      { type: 'h2', text: 'Pick the right page fit' },
      {
        type: 'ul',
        items: [
          '**Fit image to page (default):** the whole image sits inside a standard page with margins. Best for documents and scans.',
          '**Fit page to image:** the PDF page takes the shape of the image. Good for photos and long screenshots.',
          '**Fill page:** the image covers the whole page. This looks bold, but edges may be cropped.',
        ],
      },
      { type: 'h2', text: 'Keep the PDF a sensible size' },
      {
        type: 'p',
        text: 'Phone photos can be several megabytes each, so a 20-image PDF may be large. Convert the images first, then reduce the finished file with [Compress PDF](/tool/compress-pdf). If you only need one page from a multi-page PDF later, [PDF to JPG](/tool/pdf-to-jpg) works in the other direction.',
      },
      { type: 'h2', text: 'Get better results from photos and scans' },
      {
        type: 'ul',
        items: [
          'Photograph pages straight on, with even light and no shadows across the text.',
          'Keep the whole page in frame; cropping text before converting is hard to undo.',
          'Use auto-rotate when shooting by hand so landscape pages do not end up sideways.',
          'If the PDF needs selectable or searchable text, run [OCR PDF](/tool/ocr-pdf) after converting.',
        ],
      },
      {
        type: 'tip',
        tone: 'info',
        title: 'Check before you send',
        text: 'Flip through every page of the new PDF. Confirm the order is right, nothing is cropped and the file is under the recipient’s upload limit.',
      },
    ],
    faqs: [
      {
        question: 'Which image formats can I turn into a PDF?',
        answer: 'JPG, PNG, WebP, GIF, BMP and TIFF images are accepted, up to 50 images and 100 MB per image.',
      },
      {
        question: 'Can I put photos in a specific order?',
        answer: 'Yes. Add them in the order you want, then use the move controls in the file list to reorder them before converting.',
      },
    ],
  },

  'convert-pdf-to-word': {
    intro:
      'PDFs are designed to look the same everywhere, not to be easy to edit. When you need to update a contract, reuse a paragraph or change figures in a report, converting the PDF to an editable Word document can save you from retyping the whole thing.',
    blocks: [
      { type: 'h2', text: 'What PDF to Word can and cannot do' },
      {
        type: 'p',
        text: 'Conversion tries to rebuild the document as editable paragraphs, tables and images. Simple, single-column text converts well. Complex layouts — magazines, forms, multi-column brochures and documents with unusual fonts — can shift or break.',
      },
      {
        type: 'ul',
        items: [
          '**Text** usually becomes editable paragraphs.',
          '**Tables** may become Word tables, though merged cells and borders can change.',
          '**Images and logos** are generally carried across, sometimes as separate objects.',
          '**Scanned PDFs** have no text layer to convert. Run [OCR PDF](/tool/ocr-pdf) first so the page contains recognisable text.',
        ],
      },
      { type: 'h2', text: 'Convert a PDF to Word step by step' },
      {
        type: 'ol',
        items: [
          'Open [PDF to Word](/tool/pdf-to-word) and upload one PDF, up to 100 MB.',
          'Choose **DOCX** for Microsoft Word or **ODT** for LibreOffice and other open-source editors.',
          'Run the conversion and download the editable file.',
          'Open it in your word processor and review the first few pages before making changes.',
        ],
      },
      {
        type: 'tool',
        slug: 'pdf-to-word',
        text: 'Turn a text-based PDF into an editable DOCX or ODT file, then make your edits and export back to PDF when finished.',
      },
      { type: 'h2', text: 'DOCX or ODT?' },
      {
        type: 'p',
        text: 'Use DOCX if you work in Microsoft Word, Google Docs or most office suites. Use ODT if you use LibreOffice and want to keep the file in its native editable format. If you only need the words without formatting, [PDF to Text](/tool/pdf-to-text) produces a plain TXT file or formatted RTF instead.',
      },
      { type: 'h2', text: 'Fix common formatting issues' },
      {
        type: 'ol',
        items: [
          '**Fonts changed:** install the original font or select the body text and apply a consistent font and size.',
          '**Line breaks appear in odd places:** turn on paragraph marks to find manual line breaks and remove them.',
          '**Tables look uneven:** adjust column widths and merged cells, or rebuild small tables from scratch.',
          '**Headers, footers and page numbers shifted:** reapply them using Word’s header and footer tools.',
          '**Images moved:** check anchor settings and wrap text, then drag images back into position.',
        ],
      },
      {
        type: 'p',
        text: 'Once you have finished editing, [Word to PDF](/tool/word-to-pdf) turns the document back into a PDF so the layout stays consistent for recipients.',
      },
      {
        type: 'tip',
        tone: 'warning',
        title: 'Always compare with the original',
        text: 'For important documents, open the original PDF and the converted Word file side by side. Conversion is helpful, but it is not a perfect clone — check numbers, signatures, tables and page breaks.',
      },
    ],
    faqs: [
      {
        question: 'Can I convert a scanned PDF to Word?',
        answer:
          'A scanned PDF needs a text layer first. Run OCR PDF to make it searchable, then convert the OCR result to Word and check the recognised text for errors.',
      },
      {
        question: 'Will the layout stay exactly the same?',
        answer:
          'Not always. Simple text documents convert closely; multi-column layouts, forms and unusual fonts may need manual adjustment in Word.',
      },
    ],
  },

  'split-pdf-pages': {
    intro:
      'A long PDF is hard to email, print or review one section at a time. Splitting lets you pull out only the pages you need — a single chapter, an invoice from a statement, or a batch of scanned forms — without retyping anything.',
    blocks: [
      { type: 'h2', text: 'Choose the split method that fits the job' },
      {
        type: 'ul',
        items: [
          '**Page ranges:** extract exact sections such as pages 1–3 and 7–10. Each range becomes its own PDF; more than one range is delivered as a ZIP.',
          '**Every N pages:** split a long document into equal chunks, for example every 10 pages. Useful for printing or distributing batches.',
          '**A fixed number of files:** divide a document into a chosen number of parts, such as 4 files. Good for sharing workload across a team.',
          '**Split at page numbers:** start a new file at points you choose, such as 5, 12, 20. Handy when sections begin at known pages.',
        ],
      },
      { type: 'h2', text: 'Split a PDF step by step' },
      {
        type: 'ol',
        items: [
          'Open [Split PDF](/tool/split-pdf) and upload one PDF, up to 100 MB.',
          'Pick a split mode from the list above.',
          'Enter the ranges, page count, number of files or split points. Use page numbers as they appear in a PDF reader — the physical page position, not the printed page label.',
          'Run the tool. One output downloads as a PDF; multiple outputs download as a ZIP.',
          'Unzip the file, open each part and confirm the page boundaries are correct.',
        ],
      },
      {
        type: 'tool',
        slug: 'split-pdf',
        text: 'Extract page ranges, split every N pages, create a fixed number of files or split at chosen page numbers.',
      },
      { type: 'h2', text: 'Three worked examples' },
      {
        type: 'ol',
        items: [
          '**A 200-page report for three reviewers:** choose page ranges and enter `1-70, 71-140, 141-200`. You get three PDFs in one ZIP.',
          '**A stack of two-page scanned forms:** choose every 2 pages to create a separate PDF per form.',
          '**A course pack with one chapter to remove:** enter the ranges before and after the chapter, such as `1-18, 47-120`.',
        ],
      },
      { type: 'h2', text: 'Common split mistakes to avoid' },
      {
        type: 'ul',
        items: [
          '**Using printed page labels instead of physical positions.** A cover page or roman-numeral preface shifts every later page by one or more positions.',
          '**Leaving gaps or overlaps between ranges.** Check that the ranges cover every page you need and do not repeat a page in two files.',
          '**Forgetting that many outputs arrive as a ZIP.** Unzip the download before sending individual PDFs to different people.',
          '**Splitting a locked PDF.** Unlock it first with the password you know, then split the unlocked copy.',
        ],
      },
      { type: 'h2', text: 'After splitting' },
      {
        type: 'p',
        text: 'If a page lands in the wrong file or a blank page slipped in, [Organize PDF](/tool/organize-pdf) can reorder or remove pages visually. To put two parts back together, use [Merge PDF](/tool/merge-pdf). And if the split files are still too large to send, [Compress PDF](/tool/compress-pdf) reduces them individually.',
      },
      {
        type: 'tip',
        tone: 'info',
        title: 'Check the first and last page of every part',
        text: 'Range mistakes usually show up at the edges. Confirm each file starts and ends where you expect before sending it on.',
      },
    ],
    faqs: [
      {
        question: 'Why did I get a ZIP file?',
        answer:
          'When your split produces more than one PDF, the files are packaged in a single ZIP download. A single range or single output downloads directly as a PDF.',
      },
      {
        question: 'Are page numbers based on printed labels?',
        answer:
          'No. The tool uses physical page positions in the file. If page 1 is an unnumbered cover, the page printed as “1” is position 2 in the PDF.',
      },
    ],
  },

  'reduce-pdf-file-size': {
    intro:
      'An upload form rejects your PDF for being 2 MB over the limit, or your email provider refuses to attach it. Before you give up and send screenshots, work through the likely causes — most oversized PDFs can be reduced substantially without losing the text you need.',
    blocks: [
      { type: 'h2', text: 'Find out why the PDF is large' },
      {
        type: 'ul',
        items: [
          '**High-resolution scans and photos:** the most common cause. A few 600 DPI phone scans can weigh tens of megabytes.',
          '**Many pages:** a 300-page manual will be larger than a 5-page letter even with the same settings.',
          '**Embedded fonts and images:** logos, maps and charts add weight, especially when repeated on every page.',
          '**Already-optimised files:** a small text-only PDF has little left to remove, so expect only modest savings.',
        ],
      },
      { type: 'h2', text: 'Try these fixes in order' },
      {
        type: 'ol',
        items: [
          '**Compress with a moderate setting first.** Use [Compress PDF](/tool/compress-pdf) on the original, check the size and inspect the pages.',
          '**Go one step stronger if needed.** Start again from the original file, not from the compressed copy, to avoid stacking quality loss.',
          '**Switch to grayscale for text scans.** If colour is not needed, grayscale can reduce size noticeably and keeps black text readable.',
          '**Optimise for web viewing.** Linearising the PDF can help it open sooner in a browser, though the size saving varies.',
          '**Remove blank or duplicated pages.** [Organize PDF](/tool/organize-pdf) lets you delete pages before compressing again.',
          '**Split only when allowed.** If the recipient accepts several files, [Split PDF](/tool/split-pdf) can break a large report into smaller parts.',
        ],
      },
      {
        type: 'tool',
        slug: 'compress-pdf',
        text: 'Shrink a PDF with adjustable compression, optional grayscale conversion and web-view optimisation.',
      },
      { type: 'h2', text: 'What size do you actually need?' },
      {
        type: 'p',
        text: 'Many email services allow attachments up to about 20–25 MB, while job portals and government forms often set limits between 1 MB and 10 MB. Check the exact limit and leave a little headroom. If a form only accepts PDF, do not upload a ZIP — compress the PDF itself.',
      },
      { type: 'h2', text: 'Keep the document readable' },
      {
        type: 'ul',
        items: [
          'Zoom to 200% and read the smallest text: terms, footnotes, account numbers and dates.',
          'Check signatures, stamps, barcodes and QR codes. Strong compression can blur fine lines.',
          'Keep scans around 200–300 DPI for printing. Screen-only documents can often go lower.',
          'For image-heavy files, [PDF to JPG](/tool/pdf-to-jpg) at a chosen DPI shows how much detail remains at different resolutions.',
        ],
      },
      {
        type: 'tip',
        tone: 'warning',
        title: 'Do not compress the same file twice',
        text: 'Each compression pass can remove more detail. If the first attempt is not small enough, return to the uncompressed original and use a stronger setting once.',
      },
    ],
    faqs: [
      {
        question: 'How do I get a PDF under 2 MB?',
        answer:
          'Compress from the original with a stronger setting and grayscale if colour is not needed. If it is still too large, remove blank pages or split it only if the recipient allows multiple files. Very long scans may not reach 2 MB without becoming unreadable.',
      },
      {
        question: 'Why is my PDF still large after compression?',
        answer:
          'PDFs with many high-resolution scans or photos hold the most data. Text-only PDFs barely shrink. Check whether you compressed the original and whether the content itself is large.',
      },
    ],
  },

  'protect-pdf-documents': {
    intro:
      'A PDF can contain anything from a public flyer to a signed contract or a passport scan. Matching the protection to the sensitivity of the document is more useful than adding a password to everything and hoping for the best.',
    blocks: [
      { type: 'h2', text: 'Know which protection you need' },
      {
        type: 'ul',
        items: [
          '**Password protection** stops someone opening the PDF unless they know the password.',
          '**Permission controls** can restrict printing, copying or editing, but they are not a substitute for a strong password.',
          '**Redaction** removes or blacks out specific words, numbers or patterns before the file is shared.',
          '**Electronic signatures** add a visible signature and date. They are not the same as a certificate-based digital signature.',
        ],
      },
      { type: 'h2', text: 'Add a password to a PDF' },
      {
        type: 'ol',
        items: [
          'Open [Protect PDF](/tool/protect-pdf) and upload the PDF.',
          'Enter a strong password and confirm it. A longer passphrase is easier to remember and harder to guess than a short word.',
          'Choose the printing, copying and editing permissions you want, if offered.',
          'Run the tool and download the protected PDF. The original unprotected copy stays on your device.',
          'Share the password through a separate channel — for example, by phone or a password manager rather than in the same email as the PDF.',
        ],
      },
      {
        type: 'tool',
        slug: 'protect-pdf',
        text: 'Encrypt a PDF with a password and control printing, copying and editing permissions.',
      },
      { type: 'h2', text: 'What password protection can and cannot do' },
      {
        type: 'p',
        text: 'Encryption makes the PDF unreadable without the password. It does not stop someone who already has the password from taking screenshots or re-sharing the file, and it does not control what happens after delivery. Treat the password as sensitive: we do not log it, but it is transmitted with the request so the processing engine can encrypt the file. Do not reuse an important banking or email password for a PDF.',
      },
      {
        type: 'p',
        text: 'If you lose the password, we cannot recover it for you. Keep an unlocked master copy in a secure place if you will need to edit the document later.',
      },
      { type: 'h2', text: 'Remove a password from a file you own' },
      {
        type: 'p',
        text: 'Use [Unlock PDF](/tool/unlock-pdf) when you know the password and want to save an unprotected copy for your own use. If a PDF restricts printing or editing without asking for an opening password, it may require the owner or permissions password instead. Only unlock documents you are authorised to modify.',
      },
      { type: 'h2', text: 'Black out sensitive content properly' },
      {
        type: 'p',
        text: 'Drawing a black rectangle over text does not necessarily remove the words underneath — someone may be able to copy the hidden text. Use [Redact PDF](/tool/redact-pdf) to black out words, numbers or patterns before sharing. Afterwards, open the file and try selecting the redacted area to confirm the content is gone.',
      },
      { type: 'h2', text: 'Signing is not the same as encrypting' },
      {
        type: 'p',
        text: 'Our [Sign PDF](/tool/sign-pdf) tool lets you add a typed or drawn signature and date entirely in your browser, so the file is never uploaded. That is convenient for everyday forms, but it is a visual electronic signature rather than a certified digital signature. For documents that require legal attestation or identity verification, use a qualified e-signature service or a digital certificate.',
      },
      {
        type: 'tip',
        tone: 'info',
        title: 'Share less, protect more',
        text: 'Before sending a protected PDF, ask whether the recipient needs the whole document. Removing unnecessary pages is often the strongest privacy protection of all.',
      },
    ],
    faqs: [
      {
        question: 'Can I recover a PDF password I forgot?',
        answer:
          'No. The password is not stored by ILOVEPDFF, and encrypted PDFs cannot be opened without it. Keep an unprotected master copy somewhere secure if you may need to edit the document later.',
      },
      {
        question: 'Is an electronic signature legally binding?',
        answer:
          'It depends on the document, jurisdiction and applicable law. ILOVEPDFF’s Sign PDF adds a visual signature and date; it is not a certificate-based digital signature or a qualified e-signature. Use a qualified service when formal verification is required.',
      },
    ],
  },

  'convert-word-to-pdf': {
    intro:
      'A Word document can reflow when it is opened on another computer, especially if fonts are missing. Converting the final version to PDF locks the layout so the recipient sees the pages you designed.',
    blocks: [
      { type: 'h2', text: 'What you can convert' },
      {
        type: 'p',
        text: '[Word to PDF](/tool/word-to-pdf) accepts DOC, DOCX, ODT, RTF and TXT files, up to 100 MB each. DOCX and ODT give the best results because they keep formatting, tables, headers and images. Plain text keeps only the words, so do not expect styling to appear from a TXT file.',
      },
      { type: 'h2', text: 'Convert a Word document to PDF step by step' },
      {
        type: 'ol',
        items: [
          'Finish your edits in Word or LibreOffice first and save the file normally.',
          'Open [Word to PDF](/tool/word-to-pdf), add the document and convert it.',
          'Download the PDF and open it in a PDF reader.',
          'Compare it with the editable original before sending it to anyone.',
        ],
      },
      {
        type: 'tool',
        slug: 'word-to-pdf',
        text: 'Turn DOC, DOCX, ODT, RTF and TXT files into PDFs, then review the layout in any PDF reader.',
      },
      { type: 'h2', text: 'Prepare the Word file for a cleaner result' },
      {
        type: 'ul',
        items: [
          '**Use built-in heading and list styles.** They keep structure consistent and make the PDF easier to read and navigate.',
          '**Keep images at a sensible resolution.** Very large photos inflate the PDF; images that are too small look blurry in print.',
          '**Set the page size and margins first.** A document designed for A4 can look cramped if the recipient expects US Letter.',
          '**Embed or standardise fonts.** Unusual fonts are more likely to be substituted, so choose widely available typefaces for important documents.',
        ],
      },
      { type: 'h2', text: 'Check these before sending' },
      {
        type: 'ul',
        items: [
          '**Fonts:** confirm the PDF uses the typefaces you intended. Missing fonts may be substituted.',
          '**Page breaks:** make sure headings are not stranded at the bottom of a page and tables do not split awkwardly.',
          '**Headers and footers:** check page numbers, dates and document titles.',
          '**Images and charts:** verify they are sharp and not cropped.',
          '**Links:** click a few hyperlinks to confirm they still work in the PDF.',
          '**Last page:** make sure no trailing blank page or cut-off signature line slipped in.',
        ],
      },
      {
        type: 'p',
        text: 'If something looks wrong, the most reliable fix is usually to adjust the source document and convert again. For a critical contract or design-heavy document, also compare with an export from your own word processor before sending.',
      },
      { type: 'h2', text: 'Finish the PDF for sharing' },
      {
        type: 'ul',
        items: [
          '**Too large for email?** Run the PDF through [Compress PDF](/tool/compress-pdf).',
          '**Contains confidential terms?** Add a password with [Protect PDF](/tool/protect-pdf).',
          '**Need to add an annexure?** Combine the files with [Merge PDF](/tool/merge-pdf).',
          '**Need to edit an existing PDF instead?** Use [PDF to Word](/tool/pdf-to-word).',
        ],
      },
      {
        type: 'tip',
        tone: 'info',
        title: 'Keep both versions',
        text: 'Keep the editable Word document for future changes and send the PDF as the final copy. That gives recipients a stable layout and gives you a file that is easy to update.',
      },
    ],
    faqs: [
      {
        question: 'Which file types can I convert to PDF?',
        answer: 'DOC, DOCX, ODT, RTF and TXT are supported, up to 100 MB per file.',
      },
      {
        question: 'Why does my converted PDF look different from Word?',
        answer:
          'Word layout can depend on fonts and printer settings on the computer that created it. Conversion may substitute missing fonts or reflow text. Adjust the source document and convert again if the layout matters.',
      },
    ],
  },

  'extract-images-from-pdf': {
    intro:
      '“Get the image out of this PDF” can mean two different jobs: turning a whole page into a picture so it can be viewed or shared anywhere, or recovering the original photographs and graphics embedded inside the document. Picking the right method saves time and preserves more quality.',
    blocks: [
      { type: 'h2', text: 'Know which result you need' },
      {
        type: 'ul',
        items: [
          '**A picture of a whole page:** ideal for sharing a poster, slide or flyer as an image. The page is rendered at the resolution you choose.',
          '**Embedded photos or graphics at their own resolution:** useful for reusing a photo from a brochure. This is different from rendering the page.',
          '**An editable document that still contains the images:** helpful when you need the pictures alongside editable text.',
        ],
      },
      { type: 'h2', text: 'Method 1: Save PDF pages as JPG or PNG' },
      {
        type: 'ol',
        items: [
          'Open [PDF to JPG](/tool/pdf-to-jpg) and upload your PDF.',
          'Choose JPG for photos and general sharing, or PNG for sharp text, diagrams and screenshots.',
          'Pick colour, greyscale or black-and-white output.',
          'Set the resolution. 150 DPI is fine for screens; 300 DPI is better for printing; higher values produce larger files.',
          'Choose multiple images (one per page, delivered as a ZIP when there are several pages) or one single long image.',
          'Download and unzip if needed.',
        ],
      },
      {
        type: 'tool',
        slug: 'pdf-to-jpg',
        text: 'Render PDF pages as JPG or PNG images at a chosen DPI, as separate files or one long image.',
      },
      { type: 'h2', text: 'Method 2: Move embedded images into an editable document' },
      {
        type: 'p',
        text: 'If you need the photos contained inside a report or brochure, convert the PDF with [PDF to Word](/tool/pdf-to-word). Images and logos are generally carried into the DOCX or ODT file alongside editable text. Layouts with overlapping images, background graphics or unusual frames may need manual tidying.',
      },
      {
        type: 'p',
        text: 'Keep in mind that PDF to Word is a document conversion, not a dedicated embedded-image extractor. For perfect original assets at their native resolution, ask the sender for the source file or use a desktop PDF editor that supports exporting embedded images.',
      },
      { type: 'h2', text: 'Method 3: Go back to the source when you can' },
      {
        type: 'p',
        text: 'If the PDF came from a website, a designer or a colleague, the original image may exist elsewhere at higher quality. A single email asking for the source photo can save you from trying to upscale a compressed thumbnail.',
      },
      { type: 'h2', text: 'Choose settings that keep images sharp' },
      {
        type: 'ul',
        items: [
          'Use **PNG** for line art, charts, icons and text-heavy pages; use **JPG** for photographs.',
          'Render at **150 DPI** for web posts and slides, **300 DPI** for printing.',
          'Keep the colour mode that matches the job: greyscale is smaller; colour is better for charts and photos.',
          'Very high DPI settings can make a 50-page PDF produce hundreds of megabytes of images. Render only the pages you need if size becomes a problem.',
        ],
      },
      {
        type: 'tip',
        tone: 'warning',
        title: 'Check permissions and privacy',
        text: 'Only extract images you have the right to use. Documents can also contain personal information in the background of a picture, so inspect screenshots and photos before sharing them.',
      },
    ],
    faqs: [
      {
        question: 'Does PDF to JPG extract only the embedded photos?',
        answer:
          'No. PDF to JPG renders each whole PDF page as an image at your chosen DPI, including text, borders and background. To reuse embedded photos with editable text, convert the PDF to Word instead.',
      },
      {
        question: 'What DPI should I use for extracting a page as an image?',
        answer:
          'Use 150 DPI for screen sharing and 300 DPI for printing. Higher settings preserve more detail but create larger files.',
      },
    ],
  },

  'use-online-pdf-tools-safely': {
    intro:
      'Online PDF tools can save an enormous amount of time, but they are not all built the same way. Before uploading a contract, medical letter or ID document, it is worth spending two minutes checking how the tool handles your file — and whether you should be uploading that file at all.',
    blocks: [
      { type: 'h2', text: 'A 10-point checklist before you upload' },
      {
        type: 'ol',
        items: [
          '**Identify who runs the site.** Look for an About page, a support email and a privacy policy that names real practices. A site with no way to contact anyone is a risk.',
          '**Read where files are processed.** Some tools process in your browser; others upload to a server or a third-party API. Know which one you are using.',
          '**Remove what you do not need to send.** Delete blank or irrelevant pages and redact personal details that are not required for the task.',
          '**Do not upload documents you are not authorised to share.** This includes other people’s ID documents, confidential client files or copyrighted material.',
          '**Check the retention wording carefully.** “Deleted automatically” should be explained, not just claimed. Look for details about temporary storage and cleanup.',
          '**Use a trusted HTTPS address.** Check the padlock and the domain before uploading. Avoid links from random messages or search ads that imitate a familiar brand.',
          '**Handle passwords separately.** If a tool needs a PDF password, use one you do not reuse elsewhere, and send the password to the recipient through a different channel.',
          '**Test with a non-sensitive file first.** Run a sample document through an unfamiliar tool to see the output quality and whether it downloads what it promises.',
          '**Keep the original and verify the result.** Never delete your only copy. Open the downloaded file, check the page count and confirm nothing was altered unexpectedly.',
          '**Review consent and advertising choices.** Accept only the optional cookies or storage you are comfortable with. No website should switch on advertising or analytics storage before you agree.',
        ],
      },
      { type: 'h2', text: 'Covering text is not redaction' },
      {
        type: 'p',
        text: 'A black rectangle placed over a name or account number can hide it visually while leaving the text underneath. Anyone who can select or copy the page may recover it. Use a real redaction tool such as [Redact PDF](/tool/redact-pdf), then try selecting the sensitive area in the finished PDF to confirm it is truly gone.',
      },
      { type: 'h2', text: 'Remember hidden document data' },
      {
        type: 'p',
        text: 'PDFs can carry metadata such as author names, software details, comments and revision history. Not every PDF tool removes all of this. If metadata could reveal something sensitive, inspect the file properties in a desktop PDF editor before publishing it publicly.',
      },
      { type: 'h2', text: 'How ILOVEPDFF handles files' },
      {
        type: 'p',
        text: 'We try to keep the workflow easy to understand. There are no accounts, and most tools do not ask for an email address. Uploaded files travel through Cloudflare’s network to our own processing engine, are held temporarily while the request is processed and are removed from our app’s temporary storage after processing. Results are returned straight to your browser tab. [Sign PDF](/tool/sign-pdf) is different: it runs entirely in your browser, so the PDF is never uploaded.',
      },
      {
        type: 'p',
        text: 'Our [Privacy Policy](/privacy-policy) and [Cookie Policy](/cookie-policy) explain the details, including the limits of temporary storage and the visitor counters. Optional visitor analytics run only after you opt in. No advertising script is loaded today.',
      },
      { type: 'h2', text: 'A safer routine for sensitive files' },
      {
        type: 'ul',
        items: [
          'Redact or remove anything the recipient does not need before you start.',
          'Use [Sign PDF](/tool/sign-pdf) locally in the browser when you only need to add a signature.',
          'For password-protected sharing, protect the PDF with [Protect PDF](/tool/protect-pdf) and send the password separately.',
          'Keep the original in a secure folder and check the downloaded copy before forwarding it.',
        ],
      },
      {
        type: 'tip',
        tone: 'info',
        title: 'When in doubt, do not upload',
        text: 'If a document is extremely sensitive and you are not sure about a website’s practices, use an offline desktop tool you trust or ask the recipient to accept a different secure transfer method.',
      },
    ],
    faqs: [
      {
        question: 'Are ILOVEPDFF uploads encrypted?',
        answer:
          'Traffic between your browser and the site uses HTTPS, including transport through Cloudflare’s network to our backend. We do not claim end-to-end encryption or encryption at rest for temporary processing files. See the Privacy Policy for details.',
      },
      {
        question: 'Does ILOVEPDFF keep my PDFs?',
        answer:
          'We do not keep a file library of your documents. Uploaded files are stored temporarily for processing, removed from the app’s temporary folder after the request and leftover files are swept periodically. See the Privacy Policy for the full explanation and limitations.',
      },
    ],
  },
};

export const BLOG_DETAILS: Record<string, BlogPost> = Object.fromEntries(
  Object.entries(BLOG_BY_SLUG).map(([slug, meta]) => [
    slug,
    {
      ...meta,
      intro: CONTENT[slug]?.intro || '',
      blocks: CONTENT[slug]?.blocks || [],
      faqs: CONTENT[slug]?.faqs || [],
    },
  ]),
);

export function getBlogPost(slug: string): BlogPost | undefined {
  return BLOG_DETAILS[slug];
}

export function getRelatedPosts(post: BlogPost): BlogMeta[] {
  return post.related.map((slug) => BLOG_BY_SLUG[slug]).filter((item): item is BlogMeta => Boolean(item));
}

export function getPostsByCategory(category: 'all' | BlogCategory): BlogMeta[] {
  return category === 'all' ? BLOG_POSTS : BLOG_POSTS.filter((post) => post.category === category);
}

export { BLOG_CATEGORIES, BLOG_POSTS, BLOG_BY_SLUG };
export type { BlogMeta, BlogCategory };
