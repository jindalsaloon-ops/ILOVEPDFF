import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Check,
  CloudOff,
  Download,
  Files,
  Globe,
  Heart,
  LockKeyhole,
  Minimize2,
  Server,
  ShieldCheck,
  Signature,
  UploadCloud,
} from 'lucide-react';
import { Breadcrumbs, PageHero } from '../components/ContentShell';
import { CATEGORIES, TOOLS, toolsInCategory } from '../data/tools';
import { useSite } from '../context/SiteContext';
import { SUPPORT_EMAIL } from '../data/seo';

const HIGHLIGHTS = [
  {
    icon: Files,
    name: 'Merge PDF',
    slug: 'merge-pdf',
    text: 'Combine several PDFs into one document in the order you choose, with optional bookmarks or a table of contents page.',
  },
  {
    icon: Minimize2,
    name: 'Compress PDF',
    slug: 'compress-pdf',
    text: 'Reduce file size with adjustable compression, optional grayscale and web-view optimisation.',
  },
  {
    icon: ArrowRight,
    name: 'PDF to Word',
    slug: 'pdf-to-word',
    text: 'Turn text-based PDFs into editable DOCX or ODT files you can revise in Word or LibreOffice.',
  },
  {
    icon: UploadCloud,
    name: 'Word to PDF',
    slug: 'word-to-pdf',
    text: 'Convert DOC, DOCX, ODT, RTF and TXT documents into PDFs with a consistent layout.',
  },
  {
    icon: Download,
    name: 'JPG to PDF',
    slug: 'jpg-to-pdf',
    text: 'Combine JPG, PNG, WebP, GIF, BMP or TIFF images into a single PDF with page-fit controls.',
  },
  {
    icon: Globe,
    name: 'PDF to JPG',
    slug: 'pdf-to-jpg',
    text: 'Render pages as JPG or PNG images at a resolution you pick, separately or as one long image.',
  },
  {
    icon: Signature,
    name: 'Sign PDF',
    slug: 'sign-pdf',
    text: 'Add a typed or drawn signature and date right in your browser — the PDF never leaves your device.',
  },
  {
    icon: LockKeyhole,
    name: 'Protect PDF',
    slug: 'protect-pdf',
    text: 'Encrypt a PDF with a password and control printing, copying and editing permissions.',
  },
];

export function AboutPage() {
  const { config } = useSite();

  return (
    <div className="content-page about-page">
      <div className="container">
        <Breadcrumbs
          items={[
            { label: 'Home', to: '/' },
            { label: 'About Us' },
          ]}
        />

        <PageHero
          eyebrow="About ILOVEPDFF"
          title="About ILOVEPDFF"
          lead="PDF tasks, made simple and accessible. ILOVEPDFF is an independent, free PDF toolkit built around one idea: everyday document jobs should take a few clicks, not a subscription or a complicated desktop suite."
        >
          <div className="page-hero-actions">
            <Link to="/#tools" className="btn btn-primary">
              Explore all {TOOLS.length} tools <ArrowRight size={17} aria-hidden="true" />
            </Link>
            <Link to="/blog" className="btn btn-outline">
              Read PDF guides
            </Link>
          </div>
        </PageHero>

        <section className="about-stats" aria-label="ILOVEPDFF at a glance">
          <div className="about-stat">
            <strong>{TOOLS.length}</strong>
            <span>free PDF tools</span>
          </div>
          <div className="about-stat">
            <strong>{config.maxFileSizeMb} MB</strong>
            <span>per file on server tools</span>
          </div>
          <div className="about-stat">
            <strong>1</strong>
            <span>tool that runs fully in your browser</span>
          </div>
          <div className="about-stat">
            <strong>0</strong>
            <span>accounts or signups needed</span>
          </div>
        </section>

        <div className="about-grid">
          <section className="content-card about-story">
            <span className="section-eyebrow">Our story</span>
            <h2>One clean workspace for the PDF jobs people actually do</h2>
            <p>
              Most people do not need a full document-design suite to combine two PDFs, shrink a scan or turn a photo
              into a PDF. They need a clear tool that opens quickly, explains its options and returns a working file.
              ILOVEPDFF was created to make those tasks convenient on any phone, tablet or computer without installing
              software or creating an account.
            </p>
            <p>
              The name is a small expression of that idea: a PDF toolkit made with care. We focus on keeping the
              interface calm and readable, writing honest explanations and covering the full range of common PDF work —
              organising pages, converting formats, compressing, editing and protecting documents.
            </p>
            <p>
              ILOVEPDFF is independent. It is not affiliated with Adobe, iLovePDF or any other third-party brand. You
              can read more about how files are handled in our <Link to="/privacy-policy">Privacy Policy</Link>.
            </p>
          </section>

          <aside className="about-side">
            <div className="content-card about-side-card">
              <span className="section-eyebrow">How it works</span>
              <ol className="about-steps">
                <li>
                  <span className="about-step-icon" aria-hidden="true">
                    <Files size={17} />
                  </span>
                  <div>
                    <strong>Pick a tool</strong>
                    <p>Choose from {TOOLS.length} tools grouped by what you want to do.</p>
                  </div>
                </li>
                <li>
                  <span className="about-step-icon" aria-hidden="true">
                    <UploadCloud size={17} />
                  </span>
                  <div>
                    <strong>Add your file</strong>
                    <p>Most tools process on our own backend; Sign PDF works entirely in your browser.</p>
                  </div>
                </li>
                <li>
                  <span className="about-step-icon" aria-hidden="true">
                    <Download size={17} />
                  </span>
                  <div>
                    <strong>Download the result</strong>
                    <p>Review the result and save it to your device. Uploads are temporary.</p>
                  </div>
                </li>
              </ol>
            </div>

            <div className="content-card about-side-card about-side-cta">
              <span className="about-side-icon" aria-hidden="true">
                <Heart size={18} />
              </span>
              <strong>Have a suggestion or found a bug?</strong>
              <p>Tell us what would make the tools more useful. We read every message.</p>
              <Link to="/contact" className="btn btn-outline btn-sm">
                Contact us <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>
          </aside>
        </div>

        <section className="about-section" aria-labelledby="about-highlights-title">
          <div className="section-heading">
            <span className="section-eyebrow">Popular tools</span>
            <h2 id="about-highlights-title">Some of the things you can do</h2>
            <p>Every tool below is available today and free to use.</p>
          </div>
          <div className="about-highlight-grid">
            {HIGHLIGHTS.map((item) => {
              const Icon = item.icon;
              return (
                <Link to={`/tool/${item.slug}`} className="about-highlight-card" key={item.slug}>
                  <span className="about-highlight-icon" aria-hidden="true">
                    <Icon size={20} />
                  </span>
                  <span className="about-highlight-copy">
                    <strong>{item.name}</strong>
                    <span>{item.text}</span>
                  </span>
                  <ArrowRight size={17} aria-hidden="true" className="about-highlight-arrow" />
                </Link>
              );
            })}
          </div>
        </section>

        <section className="about-section" aria-labelledby="about-all-tools-title">
          <div className="section-heading">
            <span className="section-eyebrow">The full toolbox</span>
            <h2 id="about-all-tools-title">All {TOOLS.length} ILOVEPDFF tools</h2>
            <p>Organised into six practical categories, with no premium-only features or hidden tiers.</p>
          </div>
          <div className="about-category-grid">
            {CATEGORIES.map((category) => {
              const Icon = category.icon;
              const tools = toolsInCategory(category.id);
              return (
                <div className="content-card about-category-card" key={category.id}>
                  <div className="about-category-head">
                    <span
                      className="tool-group-icon"
                      style={{ color: category.color, backgroundColor: category.soft }}
                      aria-hidden="true"
                    >
                      <Icon size={19} />
                    </span>
                    <div>
                      <h3>{category.name}</h3>
                      <p>{category.description}</p>
                    </div>
                  </div>
                  <ul className="about-tool-list">
                    {tools.map((tool) => (
                      <li key={tool.slug}>
                        <Link to={`/tool/${tool.slug}`}>
                          <span>{tool.name}</span>
                          {tool.inBrowser ? <em>In your browser</em> : null}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </section>

        <section className="about-section" aria-labelledby="about-principles-title">
          <div className="section-heading">
            <span className="section-eyebrow">What we value</span>
            <h2 id="about-principles-title">Simple, honest and built to be useful</h2>
          </div>
          <div className="about-principles">
            <div className="content-card about-principle">
              <span className="about-principle-icon" aria-hidden="true">
                <Check size={19} />
              </span>
              <h3>Simple by default</h3>
              <p>
                Clear labels, sensible presets and results you can download straight away. No account walls and no
                unnecessary steps between you and the file.
              </p>
            </div>
            <div className="content-card about-principle">
              <span className="about-principle-icon" aria-hidden="true">
                <ShieldCheck size={19} />
              </span>
              <h3>Privacy with honest limits</h3>
              <p>
                Files go to our own processing engine, not third-party conversion services. Temporary uploads are removed
                after processing, but we do not claim encryption at rest or impossible-to-recover deletion.
              </p>
            </div>
            <div className="content-card about-principle">
              <span className="about-principle-icon" aria-hidden="true">
                <Server size={19} />
              </span>
              <h3>Free, focused tools</h3>
              <p>
                Every tool is free to use and adds no watermark of its own. The site runs on a lean setup that keeps
                costs low and the experience fast.
              </p>
            </div>
          </div>
        </section>

        <section className="about-privacy-strip">
          <span className="about-privacy-icon" aria-hidden="true">
            <CloudOff size={22} />
          </span>
          <div>
            <h2>Your files, your choice</h2>
            <p>
              Sign PDF runs locally in your browser. For the other tools, uploads are processed temporarily by our own
              engine and not kept in a document library. Learn exactly how it works before you upload.
            </p>
          </div>
          <div className="about-privacy-actions">
            <Link to="/privacy-policy" className="btn btn-light btn-sm">
              Privacy Policy
            </Link>
            <Link to="/cookie-policy" className="btn btn-on-dark btn-sm">
              Cookie Policy
            </Link>
          </div>
        </section>

        <section className="about-contact-strip">
          <div>
            <h2>Still have a question?</h2>
            <p>
              Email <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a> for support, bug reports or feedback.
            </p>
          </div>
          <Link to="/contact" className="btn btn-outline">
            Go to Contact Us <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </section>
      </div>
    </div>
  );
}
