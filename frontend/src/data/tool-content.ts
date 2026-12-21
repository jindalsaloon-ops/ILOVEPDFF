/**
 * Original, tool-specific on-page guidance for each ILOVEPDFF tool page.
 * Loaded only with tool pages (not the home page bundle).
 *
 * Facts (file limits, options, output formats) mirror backend/src/tools.js and
 * frontend/src/data/tools.ts. Keep this content in sync if a tool changes.
 */

export interface ToolFaq {
  question: string;
  answer: string;
}

export interface ToolContent {
  /** Short, original explanation of what the tool does and its limits. */
  intro: string;
  /** Visible step-by-step instructions (also useful for featured snippets). */
  steps: string[];
  /** Practical, tool-specific advice. */
  tips: string[];
  faqs: ToolFaq[];
  /** Related tool slugs for internal linking (never includes the current tool). */
  related: string[];
  /** Optional related blog guide slug. */
  guide?: string;
}

export const TOOL_CONTENT: Record<string, ToolContent> = {
  'merge-pdf': {
    intro:
      'Merge PDF combines two or more PDF files into one continuous document without retyping or rebuilding pages. Add contracts, scans, reports or appendices, put the files in the order you want and download a single combined PDF. You can merge up to 20 files in one request, with each file up to 100 MB, and optionally add bookmarks or a table of contents page to help readers navigate longer documents.',
    steps: [
      'Open Merge PDF and add between 2 and 20 PDF files.',
      'Drag the file rows or use the arrows to set the order. The first file becomes the start of the merged PDF.',
      'Optionally enable bookmarks or a table of contents page.',
      'Click Merge PDF and wait for processing to finish.',
      'Download the combined PDF and check the joins, page count and last page.',
    ],
    tips: [
      'Unlock password-protected PDFs with their known password first; locked files cannot be merged cleanly.',
      'Remove blank or duplicate pages beforehand with Organize PDF for a tidier result.',
      'Keep the individual originals and save the merged document under a new name.',
      'If the combined file is too large to email, reduce it with Compress PDF.',
    ],
    faqs: [
      {
        question: 'How many PDF files can I merge at once?',
        answer: 'You can combine up to 20 PDF files in one request, with a maximum size of 100 MB per file.',
      },
      {
        question: 'Can I merge password-protected PDFs?',
        answer:
          'Unlock each file first using a password you know, then merge the unlocked copies. A locked PDF cannot be merged directly.',
      },
    ],
    related: ['split-pdf', 'organize-pdf', 'compress-pdf', 'page-numbers'],
    guide: 'merge-multiple-pdf-files',
  },

  'split-pdf': {
    intro:
      'Split PDF divides one PDF into smaller files so you can share a single chapter, separate scanned forms or send sections to different people. Choose page ranges, split every fixed number of pages, create a set number of files or start new files at specific page numbers. A single output downloads as a PDF; when the split produces several files, they are packaged together in one ZIP.',
    steps: [
      'Open Split PDF and upload one PDF up to 100 MB.',
      'Choose a mode: page ranges, every N pages, a fixed number of files, or split points.',
      'Enter values using physical page positions as shown in your PDF reader, not printed page labels.',
      'Click Split PDF. If several files are produced, download the ZIP and unzip it.',
      'Open each part and confirm its first and last pages.',
    ],
    tips: [
      'For example, ranges "1-3, 4-6" on a six-page PDF produce two PDFs inside one ZIP.',
      'Range mode accepts up to 30 ranges in a single request.',
      'Use Organize PDF to reorder or remove pages before splitting, or to tidy a part afterwards.',
      'If the PDF is password-protected, unlock it with the known password before splitting.',
    ],
    faqs: [
      {
        question: 'Why did I receive a ZIP file?',
        answer:
          'When a split creates more than one PDF, all parts are bundled into a single ZIP download. A split that produces one PDF downloads directly as a PDF.',
      },
      {
        question: 'Are page numbers based on the numbers printed on the page?',
        answer:
          'No. Splitting uses physical page positions in the file. If page 1 is an unnumbered cover, the page printed as "1" is position 2 in the PDF.',
      },
    ],
    related: ['merge-pdf', 'organize-pdf', 'compress-pdf', 'rotate-pdf'],
    guide: 'split-pdf-pages',
  },

  'organize-pdf': {
    intro:
      'Organize PDF shows every page of a PDF as a thumbnail so you can rearrange or remove pages before saving a new copy. It is useful for putting scanned batches in order, deleting blank pages or repairing the sequence of a document that arrived out of order. Page previews are generated in your browser; the PDF is only sent to our engine when you press Save organized PDF.',
    steps: [
      'Open Organize PDF and choose one PDF up to 100 MB.',
      'Wait for the page thumbnails to load.',
      'Drag pages into a new order or use the arrow buttons. Use × to remove a page you do not need.',
      'Keep at least one page. Use Reset pages to undo your changes before saving.',
      'Click Save organized PDF, then download the rearranged document.',
    ],
    tips: [
      'Organize pages after merging files or scanning a batch to fix out-of-order pages.',
      'Removing a page never changes the original file on your device; the download is a new PDF.',
      'If previews fail to load, try Repair PDF for damaged files or Unlock PDF first for protected files.',
      'Add Page Numbers after the page order is final so numbering follows the new sequence.',
    ],
    faqs: [
      {
        question: 'Is my file uploaded when I add it to Organize PDF?',
        answer:
          'The page previews are rendered locally in your browser. The PDF is uploaded to our engine only when you click Save organized PDF.',
      },
      {
        question: 'Can I insert pages from a different PDF?',
        answer:
          'Not inside this tool. Merge the two PDFs with Merge PDF first, then use Organize PDF to reorder or remove pages.',
      },
    ],
    related: ['merge-pdf', 'split-pdf', 'rotate-pdf', 'repair-pdf'],
    guide: 'merge-multiple-pdf-files',
  },

  'rotate-pdf': {
    intro:
      'Rotate PDF turns every page in a PDF clockwise by 90°, 180° or 270° and returns a corrected copy. Use it when a scan was saved sideways or a document needs a consistent orientation before printing or sharing. Rotation applies to all pages together; if a file has mixed orientations, split it, rotate the relevant part, then merge the parts again.',
    steps: [
      'Open Rotate PDF and upload one PDF up to 100 MB.',
      'Choose 90°, 180° or 270° clockwise.',
      'Click Rotate PDF.',
      'Download the result and check a few pages in your PDF reader.',
      'For mixed orientations, use Split PDF, rotate the needed part, then Merge PDF to combine them again.',
    ],
    tips: [
      'Check portrait and landscape pages after rotating, since every page receives the same turn.',
      'Unlock a password-protected PDF with its known password before rotating it.',
      'Rotate before adding page numbers or watermarks so they are placed in the correct orientation.',
      'Use Organize PDF if pages also need to be reordered.',
    ],
    faqs: [
      {
        question: 'Which direction does Rotate PDF turn the pages?',
        answer: 'Rotation is clockwise by the angle you choose: 90°, 180° or 270°.',
      },
      {
        question: 'Can I rotate only one page?',
        answer:
          'The tool rotates every page together. For a mixed-orientation PDF, split out the part you need, rotate it, then merge the parts back together.',
      },
    ],
    related: ['organize-pdf', 'split-pdf', 'merge-pdf', 'page-numbers'],
  },

  'compress-pdf': {
    intro:
      'Compress PDF reduces file size so a document is easier to email, upload to a portal or share. It recompresses images and optimises the PDF structure, with adjustable compression strength, optional grayscale conversion, web-view linearisation and normalisation. Scanned pages and photo-heavy files usually shrink the most; text-only PDFs that are already small may only change slightly.',
    steps: [
      'Open Compress PDF and upload a PDF up to 100 MB.',
      'Choose a compression level from 1 to 9. Higher levels save more space but can reduce image detail; 6 is the default.',
      'Optionally convert to grayscale, linearise for web viewing or normalise content.',
      'Click Compress PDF.',
      'Download the result, check the file size and inspect small print, signatures, charts and photos.',
    ],
    tips: [
      'Start from the uncompressed original for every attempt; compressing an already compressed file can stack quality loss.',
      'Keep the original for printing or editing and send the smaller copy when a size limit applies.',
      'For scans, 150–200 DPI is often enough for on-screen reading, while 300 DPI is better for printing.',
      'If the result is still too large, remove blank pages with Organize PDF or split it only if the recipient accepts multiple files.',
    ],
    faqs: [
      {
        question: 'Does compressing a PDF reduce quality?',
        answer:
          'Images and scanned pages can lose detail. Text usually stays sharp because it is not turned into an image. Always check small print and signatures before sending.',
      },
      {
        question: 'Why did my PDF only shrink a little?',
        answer:
          'Text-only PDFs and files that were already optimised contain little redundant data. Files with large photos or high-resolution scans usually show the biggest savings.',
      },
    ],
    related: ['pdf-to-jpg', 'ocr-pdf', 'organize-pdf', 'split-pdf'],
    guide: 'compress-pdf-without-losing-quality',
  },

  'ocr-pdf': {
    intro:
      'OCR PDF adds a searchable, copyable text layer to a scanned PDF by recognising the text inside page images. After processing, you can search, select and copy words, or convert the document to Word with usable text. Recognition works best on clear, straight scans with good contrast; handwriting, unusual fonts and low-resolution images may need proofreading.',
    steps: [
      'Open OCR PDF and upload a scanned PDF up to 100 MB.',
      'Select one or more OCR languages: English, German, French, Portuguese or Simplified Chinese.',
      'Choose an OCR mode: skip-text keeps existing text and only processes pages that need it; force-ocr re-processes every page.',
      'Enable deskew, auto-rotate or clean scan artefacts if your scan needs it.',
      'Click Make searchable, download the result and search for a few words to confirm accuracy.',
    ],
    tips: [
      'Use skip-text for PDFs that already contain some searchable text; force-ocr is useful for mixed documents with image-only pages.',
      'OCR cannot guarantee perfect recognition of handwriting, stamps or very small text. Check names, dates, totals and reference numbers.',
      'After OCR, PDF to Word or PDF to Excel works better on scanned documents because the text layer is available.',
      'OCR adds a text layer; it does not rewrite the page image, so the document still looks like the original scan.',
    ],
    faqs: [
      {
        question: 'Does OCR change how the pages look?',
        answer:
          'OCR adds an invisible text layer while keeping the page images, so the appearance normally stays the same. You may notice the file size increase.',
      },
      {
        question: 'Which OCR languages are available?',
        answer: 'The OCR tool supports English (eng), German (deu), French (fra), Portuguese (por) and Simplified Chinese (chi_sim).',
      },
    ],
    related: ['pdf-to-word', 'pdf-to-text', 'pdf-to-excel', 'repair-pdf'],
    guide: 'convert-pdf-to-word',
  },

  'repair-pdf': {
    intro:
      'Repair PDF attempts to rebuild a damaged or won’t-open PDF by reconstructing its internal file structure and recovering readable objects. It can help with files that stop opening after an interrupted download, an email error or a faulty export. Recovery is not guaranteed: heavily corrupted files, missing objects or damaged embedded images may be only partly restored.',
    steps: [
      'Open Repair PDF and select a damaged PDF up to 100 MB.',
      'Click Repair PDF and wait for the rebuild attempt.',
      'Download the repaired file.',
      'Open it and check the page count, text, images and signatures.',
      'Keep the original damaged file so you can compare results or try another recovery method.',
    ],
    tips: [
      'Keep the damaged original untouched; Repair PDF does not modify it and returns a new copy.',
      'If the PDF is password-protected, unlock it with the password you know before trying to repair it.',
      'A rebuilt PDF may lose forms, comments, bookmarks or attachments, so review it before relying on it.',
      'If the file opens but its pages are scanned images without selectable text, OCR PDF can add a searchable text layer next.',
    ],
    faqs: [
      {
        question: 'Can every damaged PDF be repaired?',
        answer:
          'No. The tool can rebuild many broken structures, but severely corrupted or incomplete files may not be recoverable. Keep your original and check the output carefully.',
      },
      {
        question: 'Will the repaired PDF look exactly like the original?',
        answer:
          'Page content is prioritised, but some features such as forms, annotations or bookmarks may be lost during recovery. Compare the repaired copy with the original if you have it.',
      },
    ],
    related: ['unlock-pdf', 'ocr-pdf', 'pdf-to-pdfa', 'organize-pdf'],
  },

  'pdf-to-word': {
    intro:
      'PDF to Word converts a text-based PDF into an editable DOCX or ODT document so you can reuse paragraphs, update figures or revise a contract in Microsoft Word, Google Docs or LibreOffice. Simple single-column text, lists and tables convert best. Complex layouts, forms, unusual fonts and multi-column designs may shift and need manual tidying.',
    steps: [
      'Open PDF to Word and upload one PDF up to 100 MB.',
      'Choose DOCX for Microsoft Word or ODT for LibreOffice and other open-source editors.',
      'Click Convert to Word.',
      'Download the editable file and open it in your word processor.',
      'Compare it with the original PDF and fix any fonts, tables, images or page breaks that moved.',
    ],
    tips: [
      'If the PDF is a scan with no text layer, run OCR PDF first and then convert the OCR result.',
      'For plain text without formatting, PDF to Text is faster and produces a smaller TXT file.',
      'If fonts change, install the original font or apply a consistent body font and size in your editor.',
      'After editing, use Word to PDF to produce a fixed-layout final copy for sharing.',
    ],
    faqs: [
      {
        question: 'Will the layout stay exactly the same after converting to Word?',
        answer:
          'Simple text documents usually convert closely. Multi-column layouts, forms, unusual fonts and design-heavy pages may need manual adjustments.',
      },
      {
        question: 'Can I convert a scanned PDF to Word?',
        answer:
          'A scanned PDF needs OCR first so it contains recognisable text. Run OCR PDF, then convert the result to Word and proofread it for recognition errors.',
      },
    ],
    related: ['word-to-pdf', 'pdf-to-text', 'ocr-pdf', 'pdf-to-excel'],
    guide: 'convert-pdf-to-word',
  },

  'pdf-to-jpg': {
    intro:
      'PDF to JPG renders every PDF page as an image so you can share a page in chats, add it to slides or view the document on a device without a PDF reader. Choose JPG or PNG, set resolution from 72 to 600 DPI and select colour, greyscale or black-and-white output. Multiple page images are delivered in a ZIP; you can also create one long image containing all pages.',
    steps: [
      'Open PDF to JPG and upload one PDF up to 100 MB.',
      'Choose JPG for photos and general sharing, or PNG for crisp text and diagrams.',
      'Choose separate images for every page or one single long image.',
      'Pick colour, greyscale or black-and-white output and a resolution (150 DPI for screens, 300 DPI for print).',
      'Click Convert to images and download the image or the ZIP of page images.',
    ],
    tips: [
      'PDF to JPG renders whole pages at the chosen DPI; it is not an embedded-photo extractor.',
      'Higher DPI produces sharper images but much larger files. Lower it if you only need quick previews.',
      'Use PNG for text-heavy pages, charts or screenshots, and JPG for photographs.',
      'A large PDF at 600 DPI can produce hundreds of megabytes of images; choose the lowest DPI that meets your need.',
    ],
    faqs: [
      {
        question: 'Does PDF to JPG extract only the photos embedded in the PDF?',
        answer:
          'No. It renders each whole PDF page as an image, including text, borders and background. To reuse embedded pictures alongside editable text, convert the PDF to Word.',
      },
      {
        question: 'Which DPI should I choose?',
        answer:
          'Use 150 DPI for screen sharing and 300 DPI for printing. Values from 72 to 600 DPI can be selected; higher values create larger images.',
      },
    ],
    related: ['jpg-to-pdf', 'pdf-to-word', 'compress-pdf', 'split-pdf'],
    guide: 'extract-images-from-pdf',
  },

  'pdf-to-powerpoint': {
    intro:
      'PDF to PowerPoint turns each page of a PDF into a slide in an editable PPTX, PPT or ODP presentation. It is useful for repurposing a report, handout or PDF slide deck that no longer has its original source file. Text blocks and images are recreated as slide content, though complex layouts, gradients and custom fonts may not match the PDF exactly.',
    steps: [
      'Open PDF to PowerPoint and upload one PDF up to 100 MB.',
      'Choose PPTX for modern PowerPoint, PPT for older versions, or ODP for LibreOffice Impress.',
      'Click Convert to slides.',
      'Download the presentation and open it in your slide editor.',
      'Check slide size, text wrapping, fonts, charts and images, then adjust anything that shifted.',
    ],
    tips: [
      'Choose PPTX unless the recipient specifically needs the older PPT format or ODP.',
      'Review charts and multi-column text; they often need repositioning after conversion.',
      'If the source is a scanned PDF, OCR PDF first when you need selectable text rather than flat page images.',
      'Each PDF page becomes a separate slide, so a 12-page PDF produces a 12-slide presentation.',
    ],
    faqs: [
      {
        question: 'Are the PowerPoint slides editable?',
        answer:
          'Text and images are recreated as slide objects where possible. Complex page designs may look different and need cleanup in your presentation editor.',
      },
      {
        question: 'Does every PDF page become a slide?',
        answer: 'Yes. Each page in the PDF is mapped to one slide in the output presentation.',
      },
    ],
    related: ['pdf-to-word', 'pdf-to-excel', 'powerpoint-to-pdf', 'compress-pdf'],
  },

  'pdf-to-excel': {
    intro:
      'PDF to Excel extracts tables from a PDF into an editable XLSX spreadsheet, so financial statements, price lists and reports can be sorted, filtered or recalculated without manual retyping. Detection works best when the PDF contains real text and visible table lines. Choose strict, balanced or lenient table detection depending on how clearly rows and columns are drawn.',
    steps: [
      'Open PDF to Excel and upload a PDF containing tables, up to 100 MB.',
      'Choose table detection: Balanced is a good default, Strict suits clear grids, and Lenient helps with loosely spaced tables.',
      'Click Convert to Excel.',
      'Download the XLSX and open it in Excel, LibreOffice Calc or Google Sheets.',
      'Compare totals, row counts and column headings with the original PDF.',
    ],
    tips: [
      'Scanned image-only PDFs need OCR PDF first so table text exists for detection.',
      'Merged cells and multi-row headers may need manual cleanup in the spreadsheet.',
      'If no tables are detected, try Lenient mode or check whether the PDF has selectable text.',
      'Keep the original PDF as the source of truth and verify all calculated outputs.',
    ],
    faqs: [
      {
        question: 'Why does PDF to Excel say no tables were detected?',
        answer:
          'The PDF may have no text layer, no clear table structure, or only images. Try OCR PDF first for scans, or retry with Lenient table detection.',
      },
      {
        question: 'What file format does PDF to Excel produce?',
        answer: 'It produces an editable XLSX spreadsheet containing the detected tables.',
      },
    ],
    related: ['pdf-to-word', 'pdf-to-text', 'ocr-pdf', 'excel-to-pdf'],
  },

  'pdf-to-text': {
    intro:
      'PDF to Text extracts the readable text layer from a PDF and saves it as plain TXT or formatted RTF. Use TXT when you need clean text for notes, scripts or search, and RTF when basic formatting such as paragraphs or bold text should be preserved. Columns, tables and exact page layout are not reproduced the way they are in the PDF; the tool is designed for content rather than visual fidelity.',
    steps: [
      'Open PDF to Text and upload one PDF up to 100 MB.',
      'Choose TXT for plain text or RTF for rich text.',
      'Click Extract text.',
      'Download the file and open it in a text editor or word processor.',
      'Check paragraphs and special characters; if the output is empty, run OCR PDF first.',
    ],
    tips: [
      'If the extracted text is empty, the PDF is probably a scan with no text layer. Run OCR PDF and try again.',
      'Use PDF to Word when you need editable formatting, tables and images, not just text.',
      'TXT is ideal for copy-paste and search; RTF keeps basic styling.',
      'Proofread for hyphenated line breaks, page headers and footers that may appear in extracted text.',
    ],
    faqs: [
      {
        question: 'Why is my extracted text file empty?',
        answer:
          'Image-only scanned PDFs have no text layer to extract. Apply OCR PDF first, then run PDF to Text on the searchable result.',
      },
      {
        question: 'Does TXT keep the PDF page layout?',
        answer: 'No. Plain text does not preserve the page layout. Use PDF to Word if you need a document-style copy.',
      },
    ],
    related: ['ocr-pdf', 'pdf-to-word', 'pdf-to-excel', 'pdf-to-pdfa'],
    guide: 'convert-pdf-to-word',
  },

  'pdf-to-pdfa': {
    intro:
      'PDF to PDF/A converts a PDF into archival PDF/A formats (PDF/A-2b, PDF/A-1 or PDF/A-3b) or print-ready PDF/X. PDF/A is designed for long-term archiving by embedding fonts and restricting features that depend on external resources; PDF/X is aimed at professional printing. The tool creates a converted copy for you to review before submitting it to an archive, printer or records system.',
    steps: [
      'Open PDF to PDF/A and upload one PDF up to 100 MB.',
      'Choose an archive standard: PDF/A-2b is a practical general-purpose archive choice; PDF/A-1 and PDF/A-3b are also available, along with PDF/X for print.',
      'Click Convert for archiving.',
      'Download the converted PDF and open it to verify pages, fonts and images.',
      'Check the recipient’s or archive’s requirements before submitting the file.',
    ],
    tips: [
      'PDF/A-2b is a sensible default for most archiving needs; PDF/A-1 is older and stricter.',
      'Choose PDF/X only when a printer asks for a print-ready PDF; it is not a long-term archive format.',
      'Transparency, unusual fonts and signatures may change during conversion, so inspect the output carefully.',
      'Conversion does not guarantee acceptance by a regulator or archive; always follow their specification.',
    ],
    faqs: [
      {
        question: 'Does PDF/A conversion make my PDF legally compliant?',
        answer:
          'No. The tool converts to a selected PDF/A or PDF/X format, but acceptance depends on the document content and the requirements of the receiving authority. Review the output and those requirements.',
      },
      {
        question: 'Which PDF/A standard should I choose?',
        answer:
          'PDF/A-2b suits most general archiving. Use PDF/A-1 or PDF/A-3b if a recipient asks for it, and PDF/X for commercial printing. Follow any instructions you have been given.',
      },
    ],
    related: ['repair-pdf', 'compress-pdf', 'pdf-to-word', 'protect-pdf'],
  },

  'jpg-to-pdf': {
    intro:
      'JPG to PDF turns photos, scans and other images into one tidy PDF. Add up to 50 images in JPG, PNG, WebP, GIF, BMP or TIFF format, put them in the right order, and choose how each image fits the page. It is handy for sending receipts, ID copies, photo documents or scanned forms as a single file that is easy to print and share.',
    steps: [
      'Open JPG to PDF and add 1 to 50 images, each up to 100 MB.',
      'Arrange the images in page order using the move controls.',
      'Choose page fit: fit the image to the page, fit the page to the image, or fill the page.',
      'Choose colour or greyscale, and turn on auto-rotate for sideways photos.',
      'Click Convert to PDF, download the result and check every page.',
    ],
    tips: [
      'Fit image to page keeps the whole image inside a standard page with margins. Fill page looks bolder but may crop edges.',
      'Fit page to image works well for photos and long screenshots because the page takes the image’s shape.',
      'Phone photos can create large PDFs; reduce the finished file with Compress PDF.',
      'Run OCR PDF afterwards if scanned pages need searchable, selectable text.',
    ],
    faqs: [
      {
        question: 'Which image formats can I turn into a PDF?',
        answer: 'JPG, JPEG, PNG, WebP, GIF, BMP and TIFF are supported, with up to 50 images and 100 MB per image.',
      },
      {
        question: 'Can I choose the page order?',
        answer: 'Yes. Add images in the order you want and use the move controls in the file list to reorder them before converting.',
      },
    ],
    related: ['pdf-to-jpg', 'compress-pdf', 'ocr-pdf', 'organize-pdf'],
    guide: 'convert-jpg-to-pdf',
  },

  'word-to-pdf': {
    intro:
      'Word to PDF converts DOC, DOCX, ODT, RTF and TXT files into a PDF with a consistent layout that looks the same on other computers and phones. It is the final step after editing a document in Word or LibreOffice. Formatting, tables, images and headings are carried across, though missing fonts or unusual page setups can cause small differences.',
    steps: [
      'Finish editing and save the document in Word or LibreOffice.',
      'Open Word to PDF and upload your DOC, DOCX, ODT, RTF or TXT file, up to 100 MB.',
      'Click Convert to PDF.',
      'Download the result and open it in a PDF reader.',
      'Check fonts, page breaks, headers, footers, links and the final page before sharing.',
    ],
    tips: [
      'For important documents, compare the PDF with the original. If the layout shifts, adjust the source document and convert again.',
      'DOCX and ODT give the best formatting results; TXT carries only plain text.',
      'If the PDF is too large to email, reduce it with Compress PDF.',
      'Keep the editable source for future changes and send the PDF as the final copy.',
    ],
    faqs: [
      {
        question: 'Why does my converted PDF look slightly different from the Word file?',
        answer:
          'Layout can depend on fonts and page settings. Missing fonts may be substituted or text may reflow. Adjust the source document and convert again if the appearance matters.',
      },
      {
        question: 'Which file types can I convert to PDF?',
        answer: 'DOC, DOCX, ODT, RTF and TXT files are supported, up to 100 MB per file.',
      },
    ],
    related: ['pdf-to-word', 'compress-pdf', 'merge-pdf', 'protect-pdf'],
    guide: 'convert-word-to-pdf',
  },

  'excel-to-pdf': {
    intro:
      'Excel to PDF converts XLS, XLSX, ODS and CSV spreadsheets into a clean PDF for sharing reports, invoices or tables without sending an editable workbook. It is ideal for distributing final figures or printing a snapshot of a sheet. Wide spreadsheets and print areas can break across pages differently than expected, so review the PDF before sending.',
    steps: [
      'Open Excel to PDF and upload an XLS, XLSX, ODS or CSV file, up to 100 MB.',
      'Click Convert to PDF.',
      'Download the PDF and open it.',
      'Check columns, page breaks, headers and totals. If needed, adjust the source spreadsheet and convert again.',
      'Compress the PDF if it is too large for email or upload forms.',
    ],
    tips: [
      'For best results, set the print area and page orientation in the spreadsheet before converting.',
      'Very wide sheets may split columns across pages; use landscape or fit-to-width in the source application first.',
      'CSV contains no formatting, so the PDF will be a simple table.',
      'PDF to Excel works in the opposite direction when you need spreadsheet data from a PDF with tables.',
    ],
    faqs: [
      {
        question: 'Are spreadsheet formulas kept in the PDF?',
        answer: 'No. The PDF contains the displayed values and layout, not live spreadsheet formulas.',
      },
      {
        question: 'Which spreadsheet formats are supported?',
        answer: 'XLS, XLSX, ODS and CSV files are accepted, up to 100 MB per file.',
      },
    ],
    related: ['pdf-to-excel', 'word-to-pdf', 'powerpoint-to-pdf', 'compress-pdf'],
  },

  'powerpoint-to-pdf': {
    intro:
      'PowerPoint to PDF converts PPT, PPTX and ODP presentations into a PDF that is easy to email, print or share without slide-editing software. Each slide becomes a page, preserving text, images and shapes as they appear in the file. Fonts, animations, videos and speaker notes do not carry over the same way, so check important slides before sending.',
    steps: [
      'Open PowerPoint to PDF and upload a PPT, PPTX or ODP file, up to 100 MB.',
      'Click Convert to PDF.',
      'Download the PDF and open it.',
      'Review the slides for font substitution, image placement and page orientation.',
      'Share the PDF, or reduce its size with Compress PDF if needed.',
    ],
    tips: [
      'Use widely available fonts, or embed fonts in the presentation before converting, to reduce substitutions.',
      'Animations and transitions become static pages, so check slides that use builds to reveal content.',
      'For printing, review the slide aspect ratio and margins in the PDF.',
      'If you need editable slides from an existing PDF, use PDF to PowerPoint.',
    ],
    faqs: [
      {
        question: 'Do animations and videos stay in the PDF?',
        answer: 'No. PDF pages are static, so animations, transitions and embedded videos are not preserved.',
      },
      {
        question: 'Which presentation formats are accepted?',
        answer: 'PPT, PPTX and ODP files are supported, up to 100 MB per file.',
      },
    ],
    related: ['pdf-to-powerpoint', 'word-to-pdf', 'excel-to-pdf', 'compress-pdf'],
  },

  'html-to-pdf': {
    intro:
      'HTML to PDF turns a local HTML file, or a ZIP bundle containing HTML and CSS, into a PDF. It is useful for saving a simple webpage, invoice template, documentation page or HTML export as a fixed-layout document. For best results, keep styles and assets local inside the ZIP using relative paths; pages that rely heavily on JavaScript or remote resources may not render the same as in a live browser.',
    steps: [
      'Open HTML to PDF and upload an HTML, HTM or ZIP (HTML + CSS) file, up to 100 MB.',
      'Optionally adjust the zoom if the content should appear larger or smaller.',
      'Click Convert to PDF.',
      'Download the result and inspect page breaks, fonts, tables and images.',
      'If styling is missing, bundle the CSS and assets inside a ZIP with relative paths and retry.',
    ],
    tips: [
      'Use a ZIP with an index.html plus CSS and assets for pages that depend on multiple files.',
      'Avoid JavaScript-dependent layouts; static HTML and CSS render most predictably.',
      'Remote fonts and images may not load. Keep them local in the ZIP when possible.',
      'For long pages, review page breaks and table widths in the PDF.',
    ],
    faqs: [
      {
        question: 'Can I convert a live website URL?',
        answer: 'No. This tool accepts uploaded HTML, HTM or ZIP files, not a URL. Save the page locally first, then upload it.',
      },
      {
        question: 'How do I keep my CSS and images?',
        answer:
          'Bundle the HTML, CSS and assets in a ZIP using relative paths, or use inline styles in a single HTML file. Check the PDF afterwards for missing assets.',
      },
    ],
    related: ['markdown-to-pdf', 'word-to-pdf', 'compress-pdf', 'pdf-to-word'],
  },

  'markdown-to-pdf': {
    intro:
      'Markdown to PDF renders Markdown notes, README files, guides or documentation into a readable PDF with headings, lists, paragraphs and tables. It is convenient for sharing a clean copy of a Markdown document with people who do not use a Markdown editor. Upload a single MD or MARKDOWN file, or a ZIP bundle if the document references local assets.',
    steps: [
      'Open Markdown to PDF and upload an MD, MARKDOWN or ZIP file, up to 100 MB.',
      'Click Convert to PDF.',
      'Download the PDF and open it.',
      'Check headings, lists, tables, code blocks and images.',
      'If assets are missing, bundle the Markdown and images with relative paths in a ZIP and convert again.',
    ],
    tips: [
      'Use standard Markdown syntax for predictable headings, lists and tables.',
      'Bundle local images and assets in a ZIP rather than linking to remote files.',
      'Review wide tables and long code lines; adjust the source formatting if they overflow.',
      'Markdown to PDF performs static rendering, so interactive elements become plain text.',
    ],
    faqs: [
      {
        question: 'Which files can I upload to Markdown to PDF?',
        answer: 'MD, MARKDOWN and ZIP files are accepted, up to 100 MB per file.',
      },
      {
        question: 'Are images included in the PDF?',
        answer:
          'Local assets bundled in a ZIP with relative paths have the best chance of appearing. Check the PDF afterwards and adjust the bundle if images are missing.',
      },
    ],
    related: ['html-to-pdf', 'word-to-pdf', 'pdf-to-text', 'compress-pdf'],
  },

  'sign-pdf': {
    intro:
      'Sign PDF lets you add a typed or hand-drawn signature and an optional date to a PDF without uploading it. The PDF is opened, previewed and signed entirely inside your browser using local processing, and the signed copy is downloaded directly to your device. It is designed for everyday forms and agreements; it creates a visible electronic signature, not a certificate-based digital signature.',
    steps: [
      'Open Sign PDF and choose a PDF up to 100 MB.',
      'Wait for the first page preview to load in your browser.',
      'Type your name and pick a signature style, or switch to Draw and sketch your signature on the pad.',
      'Adjust the signature size and date option, then click the page preview where the signature should appear.',
      'Click Sign PDF, download the signed copy and open it to verify placement.',
    ],
    tips: [
      'Your PDF stays on your device in this tool; nothing is uploaded to our server.',
      'Click another spot on the preview to move the signature before signing.',
      'Use the date option for forms that require a signing date.',
      'For certified, qualified or identity-verified e-signatures, use a dedicated e-signature provider. This tool adds a visual signature and date only.',
    ],
    faqs: [
      {
        question: 'Is my PDF uploaded when I use Sign PDF?',
        answer:
          'No. Sign PDF runs locally in your browser using PDF.js and pdf-lib. The PDF and signature are not sent to our server.',
      },
      {
        question: 'Is this a digital certificate signature?',
        answer:
          'No. It adds a visible typed or drawn signature and optional date. It is not a certificate-based cryptographic digital signature and does not verify your identity.',
      },
    ],
    related: ['protect-pdf', 'redact-pdf', 'watermark-pdf', 'page-numbers'],
    guide: 'protect-pdf-documents',
  },

  'watermark-pdf': {
    intro:
      'Watermark PDF stamps text or an image across every page of a PDF so you can mark drafts, add a company logo or label confidential copies. Adjust font size, colour, rotation, opacity and spacing to keep the watermark visible without making text underneath hard to read. Use a transparent PNG or JPG for image watermarks; flattening pages into images makes a watermark harder to remove but increases file size.',
    steps: [
      'Open Watermark PDF and upload a PDF up to 100 MB.',
      'Choose Text or Image watermark.',
      'For text, enter wording and choose font size, colour, opacity, rotation and spacing. For an image, upload a PNG, JPG or WebP up to 20 MB.',
      'Optionally enable flatten watermark into pages if recipients should not easily remove it.',
      'Click Add watermark, download the result and check the first and last pages.',
    ],
    tips: [
      'Use a low opacity, around 20–35%, so underlying text stays readable.',
      'Test on a copy: visibility depends on whether the page background is light or dark.',
      'A transparent PNG gives the cleanest image watermark.',
      'A watermark is not redaction. Use Redact PDF to remove sensitive text before sharing.',
    ],
    faqs: [
      {
        question: 'What is the difference between a text and image watermark?',
        answer:
          'A text watermark needs wording and style settings. An image watermark requires uploading a PNG, JPG or WebP file up to 20 MB.',
      },
      {
        question: 'Does the watermark appear on every page?',
        answer: 'Yes. The watermark is stamped or tiled across the pages of the PDF.',
      },
    ],
    related: ['page-numbers', 'redact-pdf', 'protect-pdf', 'compress-pdf'],
    guide: 'protect-pdf-documents',
  },

  'page-numbers': {
    intro:
      'Page Numbers adds neat, consistent numbering to a PDF without editing the original document. Choose where numbers appear, pick a font and colour, write a custom format with placeholders such as {n} for the current page and {total} for total pages, and select all pages or specific ranges. It is useful for reports, contracts, course packs and combined PDFs assembled from several files.',
    steps: [
      'Open Page Numbers and upload a PDF up to 100 MB.',
      'Choose position, font (Helvetica, Times or Courier), font size, colour and margin.',
      'Enter a format such as "Page {n} of {total}" or simply "{n}".',
      'Choose pages to number (all or ranges), a starting number and optional zero padding.',
      'Click Add page numbers, download the result and check odd and even pages.',
    ],
    tips: [
      'Add page numbers after merging and organizing pages so the order is final.',
      'Use starting number 1 unless you are continuing numbering from another document.',
      'Zero padding of 3 produces 001, 002 and so on, which keeps filenames and lists aligned.',
      'Review placement on both portrait and landscape pages.',
    ],
    faqs: [
      {
        question: 'Can I use a custom page-number format?',
        answer: 'Yes. In the custom text field, {n} inserts the current page number and {total} inserts the total number of pages.',
      },
      {
        question: 'Can I number only some pages?',
        answer: 'Yes. Choose all pages or enter specific page ranges, along with a starting number.',
      },
    ],
    related: ['merge-pdf', 'organize-pdf', 'watermark-pdf', 'split-pdf'],
    guide: 'merge-multiple-pdf-files',
  },

  'protect-pdf': {
    intro:
      'Protect PDF encrypts a PDF with a password and lets you control printing, copying and editing permissions. Use it when sending contracts, statements, ID copies or other documents that should not be opened by unintended recipients. You can add a permissions (owner) password when restricting printing, copying or editing. Share passwords through a separate channel and keep an unprotected master copy for your own edits.',
    steps: [
      'Open Protect PDF and upload a PDF up to 100 MB.',
      'Enter a document password.',
      'Optionally turn off printing, copying or editing. If you apply restrictions, add a separate permissions (owner) password that differs from the document password.',
      'Click Protect PDF and download the encrypted copy.',
      'Open it with the password to confirm, then send the password separately from the file.',
    ],
    tips: [
      'Use a unique passphrase. Passwords are transmitted with the request and are not logged by our app, but do not reuse a banking or email password.',
      'We cannot recover a forgotten PDF password. Store the password and an unprotected master copy securely.',
      'Password protection does not stop someone who knows the password from taking screenshots or re-sharing the file.',
      'Use Redact PDF to remove sensitive content before sharing rather than relying on a password alone.',
    ],
    faqs: [
      {
        question: 'What happens if I lose the PDF password?',
        answer:
          'ILOVEPDFF does not store your password, and an encrypted PDF cannot be opened without it. Keep a secure copy of the password and an unprotected master file if you may need to edit it later.',
      },
      {
        question: 'What is the difference between the document and permissions password?',
        answer:
          'The document password opens the file. The permissions (owner) password controls printing, copying and editing restrictions, and must be different from the document password when restrictions are applied.',
      },
    ],
    related: ['unlock-pdf', 'redact-pdf', 'watermark-pdf', 'compress-pdf'],
    guide: 'protect-pdf-documents',
  },

  'unlock-pdf': {
    intro:
      'Unlock PDF removes a known password from a PDF you own, or removes printing, copying and editing restrictions using the permissions (owner) password, and returns an unprotected copy. It is useful when you need to merge, compress or edit a document you are authorised to modify. It does not guess or bypass unknown passwords; only use it on files you own or have permission to change.',
    steps: [
      'Open Unlock PDF and upload the protected PDF, up to 100 MB.',
      'Enter the password you know. If the file only has permissions restrictions, enter the permissions (owner) password.',
      'Click Unlock PDF.',
      'Download the unprotected copy and confirm it opens without a password prompt.',
      'Store the unlocked file securely and delete the protected copy if you no longer need it.',
    ],
    tips: [
      'Do not use this tool on files you are not authorised to modify.',
      'If the tool asks for a permissions (owner) password, the opening password alone is not enough. Enter the owner password if you know it.',
      'Unlocking removes protection, so keep the new copy in a secure place.',
      'Once unlocked, the PDF can be compressed, merged or organized with the other tools.',
    ],
    faqs: [
      {
        question: 'Can Unlock PDF crack a password I do not know?',
        answer:
          'No. It requires a password you already know and is intended for PDFs you own or have permission to modify.',
      },
      {
        question: 'Why did Unlock PDF ask for a permissions or owner password?',
        answer:
          'The PDF has printing, copying or editing restrictions. Those restrictions are controlled by the permissions (owner) password, not the opening password alone.',
      },
    ],
    related: ['protect-pdf', 'merge-pdf', 'organize-pdf', 'compress-pdf'],
    guide: 'protect-pdf-documents',
  },

  'redact-pdf': {
    intro:
      'Redact PDF permanently blacks out words, numbers or patterns in a PDF before sharing, so sensitive details are removed rather than simply covered by a drawn box. Enter words or numbers, enable whole-word or case-sensitive matching, use a regular expression for patterns, choose the redaction colour and padding, and optionally flatten pages to images. Always open the redacted file and try selecting sensitive areas to confirm removal.',
    steps: [
      'Open Redact PDF and upload a PDF up to 100 MB.',
      'Enter the words or numbers to redact, or enable Use regular expressions to enter a pattern.',
      'Choose whole-word matching, case sensitivity, redaction colour and padding.',
      'Optionally enable flatten pages to images so hidden text is not left behind as editable content.',
      'Click Redact PDF, download the result and search or select the sensitive areas to confirm they are gone.',
    ],
    tips: [
      'A black rectangle drawn over text may leave the words selectable underneath. Use a real redaction tool instead.',
      'Image-only scanned PDFs need OCR PDF first so the text can be located for redaction.',
      'Test regular expressions on a copy and check that only the intended words are removed.',
      'Inspect PDF metadata, comments and attachments separately before publishing a file.',
    ],
    faqs: [
      {
        question: 'Does redaction really remove hidden text?',
        answer:
          'The tool redacts matching text and can flatten pages into images. Always search and try selecting the redacted areas in the downloaded PDF to confirm the content is gone.',
      },
      {
        question: 'Can I redact a scanned PDF?',
        answer:
          'Run OCR PDF first to add a text layer that can be searched, then redact the OCR result. Recognition errors can cause missed words, so verify the output carefully.',
      },
    ],
    related: ['protect-pdf', 'ocr-pdf', 'watermark-pdf', 'pdf-to-word'],
    guide: 'use-online-pdf-tools-safely',
  },
};
