export type BlogCategory = 'Optimize' | 'Organize' | 'Convert' | 'Security' | 'Privacy';

export interface BlogMeta {
  slug: string;
  /** On-page H1 and card title. */
  title: string;
  /** Full <title> for search and social sharing. */
  seoTitle: string;
  /** Meta description (~150 characters). */
  description: string;
  excerpt: string;
  category: BlogCategory;
  published: string;
  updated: string;
  readMinutes: number;
  /** Slugs from data/tools.ts used by this guide. */
  toolSlugs: string[];
  related: string[];
}

export const BLOG_POSTS: BlogMeta[] = [
  {
    slug: 'compress-pdf-without-losing-quality',
    title: 'How to Compress PDF Without Losing Quality',
    seoTitle: 'How to Compress a PDF Without Losing Quality | ILOVEPDFF',
    description:
      'Understand how PDF compression works, which settings keep text and images readable, and how to shrink a PDF without ruining quality.',
    excerpt:
      'A practical guide to shrinking PDFs the right way: what changes during compression, which settings to pick and when to stop.',
    category: 'Optimize',
    published: '2026-12-21',
    updated: '2026-12-21',
    readMinutes: 7,
    toolSlugs: ['compress-pdf', 'pdf-to-jpg', 'ocr-pdf'],
    related: ['reduce-pdf-file-size', 'merge-multiple-pdf-files'],
  },
  {
    slug: 'merge-multiple-pdf-files',
    title: 'How to Merge Multiple PDF Files Online',
    seoTitle: 'How to Merge Multiple PDF Files Online | ILOVEPDFF',
    description:
      'Learn how to combine several PDFs into one clean document, arrange the page order and avoid common merging mistakes.',
    excerpt:
      'Combine contracts, scans and reports into one tidy PDF. Here is how to prepare the files, choose the order and check the result.',
    category: 'Organize',
    published: '2026-12-21',
    updated: '2026-12-21',
    readMinutes: 6,
    toolSlugs: ['merge-pdf', 'organize-pdf', 'page-numbers'],
    related: ['split-pdf-pages', 'reduce-pdf-file-size'],
  },
  {
    slug: 'convert-jpg-to-pdf',
    title: 'How to Convert JPG to PDF',
    seoTitle: 'How to Convert JPG to PDF (Photos & Scans) | ILOVEPDFF',
    description:
      'Turn JPG, PNG and other images into one PDF. Learn how to order pages, choose page fit and keep photo PDFs a sensible size.',
    excerpt:
      'Photos and scanned pages are easy to turn into a shareable PDF when you set the page order and fit correctly. Here is the simple process.',
    category: 'Convert',
    published: '2026-12-21',
    updated: '2026-12-21',
    readMinutes: 6,
    toolSlugs: ['jpg-to-pdf', 'compress-pdf', 'pdf-to-jpg'],
    related: ['extract-images-from-pdf', 'reduce-pdf-file-size'],
  },
  {
    slug: 'convert-pdf-to-word',
    title: 'How to Convert PDF to Word',
    seoTitle: 'How to Convert PDF to Word (DOCX & ODT) | ILOVEPDFF',
    description:
      'Convert a PDF into an editable Word document and learn what converts cleanly, what may shift and how to fix common formatting issues.',
    excerpt:
      'Need to edit a PDF in Word? Learn how PDF to Word conversion works, when DOCX or ODT is the better choice and what to check afterwards.',
    category: 'Convert',
    published: '2026-12-21',
    updated: '2026-12-21',
    readMinutes: 7,
    toolSlugs: ['pdf-to-word', 'pdf-to-text', 'word-to-pdf'],
    related: ['convert-word-to-pdf', 'use-online-pdf-tools-safely'],
  },
  {
    slug: 'split-pdf-pages',
    title: 'How to Split PDF Pages',
    seoTitle: 'How to Split a PDF into Separate Pages | ILOVEPDFF',
    description:
      'Split a PDF by page ranges, fixed page counts or custom split points and choose the right method for your document.',
    excerpt:
      'Extract a single chapter, separate scanned pages or break a large report into smaller files with the split method that fits the job.',
    category: 'Organize',
    published: '2026-12-21',
    updated: '2026-12-21',
    readMinutes: 6,
    toolSlugs: ['split-pdf', 'organize-pdf', 'merge-pdf'],
    related: ['merge-multiple-pdf-files', 'compress-pdf-without-losing-quality'],
  },
  {
    slug: 'reduce-pdf-file-size',
    title: 'How to Reduce PDF File Size',
    seoTitle: 'How to Reduce PDF File Size for Email & Upload | ILOVEPDFF',
    description:
      'A step-by-step checklist to reduce PDF size for email, portals and forms without making the document unreadable.',
    excerpt:
      'When a PDF is too big for email or an upload portal, start with the right fix instead of guessing. Use this checklist to get under the limit.',
    category: 'Optimize',
    published: '2026-12-21',
    updated: '2026-12-21',
    readMinutes: 7,
    toolSlugs: ['compress-pdf', 'pdf-to-jpg', 'split-pdf'],
    related: ['compress-pdf-without-losing-quality', 'extract-images-from-pdf'],
  },
  {
    slug: 'protect-pdf-documents',
    title: 'How to Protect PDF Documents',
    seoTitle: 'How to Password-Protect a PDF Document | ILOVEPDFF',
    description:
      'Learn how to add a password to a PDF, restrict printing or copying, and use redaction when sensitive information must be removed.',
    excerpt:
      'A password stops casual access; redaction removes the words for good. Learn which protection to use for contracts, statements and ID copies.',
    category: 'Security',
    published: '2026-12-21',
    updated: '2026-12-21',
    readMinutes: 7,
    toolSlugs: ['protect-pdf', 'unlock-pdf', 'redact-pdf'],
    related: ['use-online-pdf-tools-safely', 'merge-multiple-pdf-files'],
  },
  {
    slug: 'convert-word-to-pdf',
    title: 'How to Convert Word Documents to PDF',
    seoTitle: 'How to Convert Word to PDF (DOCX, DOC, ODT) | ILOVEPDFF',
    description:
      'Convert DOC, DOCX, ODT, RTF and TXT files into PDFs, and learn how to check fonts, page breaks and layout before sending.',
    excerpt:
      'Sending a PDF keeps your layout consistent on other devices. Here is how to convert a Word document and what to check before you send it.',
    category: 'Convert',
    published: '2026-12-21',
    updated: '2026-12-21',
    readMinutes: 6,
    toolSlugs: ['word-to-pdf', 'pdf-to-word', 'compress-pdf'],
    related: ['convert-pdf-to-word', 'protect-pdf-documents'],
  },
  {
    slug: 'extract-images-from-pdf',
    title: 'How to Extract Images from PDF',
    seoTitle: 'How to Extract Images from a PDF | ILOVEPDFF',
    description:
      'Find out how to save PDF pages as JPG or PNG images, when to use page rendering instead of embedded-image extraction, and how to keep quality.',
    excerpt:
      'Need a picture out of a PDF? Learn the difference between saving whole pages as images and extracting embedded pictures at full resolution.',
    category: 'Convert',
    published: '2026-12-21',
    updated: '2026-12-21',
    readMinutes: 6,
    toolSlugs: ['pdf-to-jpg', 'pdf-to-word', 'compress-pdf'],
    related: ['convert-jpg-to-pdf', 'reduce-pdf-file-size'],
  },
  {
    slug: 'use-online-pdf-tools-safely',
    title: 'How to Use Online PDF Tools Safely',
    seoTitle: 'How to Use Online PDF Tools Safely: 10 Checks | ILOVEPDFF',
    description:
      'A practical privacy checklist for online PDF tools: what to check before uploading, how to redact correctly and how to protect sensitive files.',
    excerpt:
      'Online PDF tools save time, but not every document belongs on every website. Use this 10-point checklist before you upload anything sensitive.',
    category: 'Privacy',
    published: '2026-12-21',
    updated: '2026-12-21',
    readMinutes: 7,
    toolSlugs: ['protect-pdf', 'redact-pdf', 'sign-pdf'],
    related: ['protect-pdf-documents', 'compress-pdf-without-losing-quality'],
  },
];

export const BLOG_BY_SLUG: Record<string, BlogMeta> = Object.fromEntries(
  BLOG_POSTS.map((post) => [post.slug, post]),
);

export const BLOG_CATEGORIES: Array<{ id: 'all' | BlogCategory; label: string }> = [
  { id: 'all', label: 'All guides' },
  { id: 'Optimize', label: 'Optimize' },
  { id: 'Organize', label: 'Organize' },
  { id: 'Convert', label: 'Convert' },
  { id: 'Security', label: 'Security' },
  { id: 'Privacy', label: 'Privacy' },
];
