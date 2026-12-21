import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, LockKeyhole, ShieldCheck } from 'lucide-react';
import { TOOL_CONTENT } from '../data/tool-content';
import { BLOG_BY_SLUG } from '../data/blog-meta';
import { CATEGORY_BY_ID, TOOL_BY_SLUG, type ToolMeta } from '../data/tools';
import { SITE_NAME } from '../data/seo';

/**
 * Original, tool-specific guidance rendered below the workspace/result on each
 * PDF tool page. Content lives in data/tool-content.ts and is loaded only with
 * tool pages, keeping the home page bundle small.
 */
export function ToolSeoContent({ tool }: { tool: ToolMeta }) {
  const content = TOOL_CONTENT[tool.slug];
  if (!content) return null;

  const related = content.related
    .filter((slug) => slug !== tool.slug)
    .map((slug) => TOOL_BY_SLUG[slug])
    .filter((item): item is ToolMeta => Boolean(item));
  const guide = content.guide ? BLOG_BY_SLUG[content.guide] : undefined;

  return (
    <section className="tool-seo" aria-labelledby="tool-guide-title">
      <div className="tool-seo-layout">
        <div className="tool-seo-main">
            <article className="content-card tool-seo-card">
              <span className="section-eyebrow">PDF tool guide</span>
              <h2 id="tool-guide-title">How to use {tool.name}</h2>
              <p className="tool-seo-intro">{content.intro}</p>

              <h3>Step-by-step instructions</h3>
              <ol className="prose-list prose-list-ordered">
                {content.steps.map((step, index) => (
                  <li key={index}>{step}</li>
                ))}
              </ol>

              <h3>Tips for best results</h3>
              <ul className="prose-list">
                {content.tips.map((tip, index) => (
                  <li key={index}>{tip}</li>
                ))}
              </ul>
            </article>

            <article className="content-card tool-seo-card" aria-labelledby="tool-faq-title">
              <h2 id="tool-faq-title">{tool.name} FAQ</h2>
              <div className="tool-faq-list">
                {content.faqs.map((faq) => (
                  <div className="article-faq-item" key={faq.question}>
                    <h3>{faq.question}</h3>
                    <p>{faq.answer}</p>
                  </div>
                ))}
              </div>
            </article>
          </div>

          <aside className="tool-seo-aside" aria-label={`More about ${tool.name}`}>
            {related.length ? (
              <section className="content-card tool-aside-card tool-related-card" aria-labelledby="related-tools-title">
                <h2 id="related-tools-title">Related PDF tools</h2>
                <p className="tool-aside-lead">Continue with another free tool from {SITE_NAME}.</p>
                <ul className="tool-related-list">
                  {related.map((item) => {
                    const category = CATEGORY_BY_ID[item.category];
                    const Icon = item.icon;
                    return (
                      <li key={item.slug}>
                        <Link to={`/tool/${item.slug}`} className="tool-related-link">
                          <span
                            className="tool-related-icon"
                            style={{ color: category.color, backgroundColor: category.soft }}
                            aria-hidden="true"
                          >
                            <Icon size={17} />
                          </span>
                          <span className="tool-related-copy">
                            <strong>{item.name}</strong>
                            <span>{item.description}</span>
                          </span>
                          <ArrowRight size={15} aria-hidden="true" />
                        </Link>
                      </li>
                    );
                  })}
                </ul>
                <Link to="/#tools" className="tool-aside-more">
                  Browse all {Object.keys(TOOL_BY_SLUG).length} PDF tools <ArrowRight size={14} aria-hidden="true" />
                </Link>
              </section>
            ) : null}

            {guide ? (
              <section className="content-card tool-aside-card tool-guide-card" aria-labelledby="tool-guide-card-title">
                <h2 id="tool-guide-card-title">
                  <BookOpen size={17} aria-hidden="true" /> PDF guide
                </h2>
                <Link to={`/blog/${guide.slug}`} className="tool-guide-link">
                  <span className="blog-category">{guide.category}</span>
                  <strong>{guide.title}</strong>
                  <span>{guide.excerpt}</span>
                  <em>
                    Read the guide <ArrowRight size={14} aria-hidden="true" />
                  </em>
                </Link>
              </section>
            ) : null}

            <section className="content-card tool-aside-card tool-privacy-card" aria-labelledby="tool-privacy-title">
              <h2 id="tool-privacy-title">
                {tool.inBrowser ? (
                  <LockKeyhole size={17} aria-hidden="true" />
                ) : (
                  <ShieldCheck size={17} aria-hidden="true" />
                )}{' '}
                Privacy and file handling
              </h2>
              <p>
                {tool.inBrowser
                  ? `${tool.name} runs entirely in your browser. Your PDF and signature stay on your device and are not uploaded to our server; the signed copy is downloaded directly to you.`
                  : `${tool.name} sends your file through Cloudflare’s network to our own PDF engine for processing. Uploads are held temporarily and removed from our app’s temporary storage after the request; finished results are returned directly to your browser.`}
              </p>
              <div className="tool-privacy-links">
                <Link to="/privacy-policy">Privacy Policy</Link>
                <Link to="/cookie-policy">Cookie Policy</Link>
                <Link to="/blog">All PDF guides</Link>
              </div>
            </section>
          </aside>
      </div>
    </section>
  );
}
