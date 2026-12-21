import { Link, useParams } from 'react-router-dom';
import { ArrowRight, BookOpen, Calendar, Clock, Wrench } from 'lucide-react';
import { Breadcrumbs } from '../components/ContentShell';
import { Callout } from '../components/ui';
import { InlineText } from '../components/InlineText';
import { AdSlot } from '../components/AdSlot';
import { getBlogPost, getRelatedPosts, type BlogBlock } from '../data/blog';
import { CATEGORY_BY_ID, TOOL_BY_SLUG } from '../data/tools';
import type { TocItem } from '../components/ContentShell';
import { NotFoundPage } from './NotFoundPage';

function formatDate(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function buildHeadings(blocks: BlogBlock[]): { toc: TocItem[]; ids: Map<number, string> } {
  const toc: TocItem[] = [];
  const ids = new Map<number, string>();
  const seen = new Map<string, number>();
  blocks.forEach((block, index) => {
    if (block.type !== 'h2') return;
    const base = slugifyHeading(block.text) || `section-${index + 1}`;
    const count = seen.get(base) || 0;
    seen.set(base, count + 1);
    const id = count === 0 ? base : `${base}-${count + 1}`;
    ids.set(index, id);
    toc.push({ id, label: block.text });
  });
  return { toc, ids };
}

function renderBlock(block: BlogBlock, index: number, headingIds: Map<number, string>) {
  switch (block.type) {
    case 'h2':
      return (
        <h2 id={headingIds.get(index)} key={index}>
          {block.text}
        </h2>
      );
    case 'h3':
      return <h3 key={index}>{block.text}</h3>;
    case 'p':
      return (
        <p key={index}>
          <InlineText text={block.text} />
        </p>
      );
    case 'ul':
      return (
        <ul className="prose-list" key={index}>
          {block.items.map((item, itemIndex) => (
            <li key={itemIndex}>
              <InlineText text={item} />
            </li>
          ))}
        </ul>
      );
    case 'ol':
      return (
        <ol className="prose-list prose-list-ordered" key={index}>
          {block.items.map((item, itemIndex) => (
            <li key={itemIndex}>
              <InlineText text={item} />
            </li>
          ))}
        </ol>
      );
    case 'tip':
      return (
        <div className="article-callout" key={index}>
          <Callout tone={block.tone || 'info'}>
            <strong>{block.title}.</strong> <InlineText text={block.text} />
          </Callout>
        </div>
      );
    case 'tool': {
      const tool = TOOL_BY_SLUG[block.slug];
      if (!tool) return null;
      const category = CATEGORY_BY_ID[tool.category];
      const Icon = tool.icon;
      return (
        <div className="article-tool-card" key={index}>
          <span
            className="article-tool-icon"
            style={{ color: category.color, backgroundColor: category.soft }}
            aria-hidden="true"
          >
            <Icon size={22} />
          </span>
          <div className="article-tool-copy">
            <span className="article-tool-label">Try it in ILOVEPDFF</span>
            <strong>{tool.name}</strong>
            <p>{block.text}</p>
          </div>
          <Link to={`/tool/${tool.slug}`} className="btn btn-primary btn-sm">
            Open {tool.name} <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>
      );
    }
    default:
      return null;
  }
}

export function BlogPostPage() {
  const { slug = '' } = useParams<{ slug: string }>();
  const post = getBlogPost(slug);

  if (!post) return <NotFoundPage />;

  const { toc, ids } = buildHeadings(post.blocks);
  const related = getRelatedPosts(post);
  const mainTool = TOOL_BY_SLUG[post.toolSlugs[0]];
  const toolLinks = post.toolSlugs.map((toolSlug) => TOOL_BY_SLUG[toolSlug]).filter(Boolean);

  return (
    <div className="content-page article-page">
      <div className="container">
        <Breadcrumbs
          items={[
            { label: 'Home', to: '/' },
            { label: 'Blog', to: '/blog' },
            { label: post.title },
          ]}
        />

        <header className="article-header">
          <div className="article-header-top">
            <span className="blog-category">{post.category}</span>
            <span className="article-meta-item">
              <Calendar size={14} aria-hidden="true" />
              <time dateTime={post.published}>{formatDate(post.published)}</time>
            </span>
            <span className="article-meta-item">
              <Clock size={14} aria-hidden="true" /> {post.readMinutes} min read
            </span>
          </div>
          <h1>{post.title}</h1>
          <p className="article-intro">{post.intro}</p>
        </header>

        <div className="article-layout">
          <article className="content-card article-card">
            {post.blocks.map((block, index) => renderBlock(block, index, ids))}

            {post.faqs.length ? (
              <section className="article-faq" aria-labelledby="article-faq-title">
                <h2 id="article-faq-title">Frequently asked questions</h2>
                <div className="article-faq-list">
                  {post.faqs.map((faq) => (
                    <div className="article-faq-item" key={faq.question}>
                      <h3>{faq.question}</h3>
                      <p>{faq.answer}</p>
                    </div>
                  ))}
                </div>
              </section>
            ) : null}

            <div className="article-disclaimer-note">
              <BookOpen size={16} aria-hidden="true" />
              <p>
                This guide is general information, not professional advice. Review every processed file before relying
                on it. See our <Link to="/disclaimer">Disclaimer</Link>.
              </p>
            </div>
          </article>

          <aside className="content-aside article-aside" aria-label="Guide navigation">
            {toc.length ? (
              <nav className="toc-card" aria-label="On this page">
                <span className="toc-title">On this page</span>
                <ul className="toc-list">
                  {toc.map((item) => (
                    <li key={item.id}>
                      <a href={`#${item.id}`}>{item.label}</a>
                    </li>
                  ))}
                </ul>
              </nav>
            ) : null}

            {toolLinks.length ? (
              <div className="aside-card aside-tools">
                <span className="toc-title">Tools in this guide</span>
                {toolLinks.map((tool) => (
                  <Link key={tool.slug} to={`/tool/${tool.slug}`} className="aside-tool-link">
                    <span className="aside-tool-icon" aria-hidden="true">
                      <Wrench size={14} />
                    </span>
                    <span>{tool.name}</span>
                    <ArrowRight size={14} aria-hidden="true" />
                  </Link>
                ))}
              </div>
            ) : null}

            {related.length ? (
              <div className="aside-card aside-related">
                <span className="toc-title">Related guides</span>
                {related.map((item) => (
                  <Link key={item.slug} to={`/blog/${item.slug}`} className="aside-related-link">
                    {item.title}
                  </Link>
                ))}
              </div>
            ) : null}
          </aside>
        </div>

        <AdSlot placement="article" />

        {related.length ? (
          <section className="article-related-section" aria-labelledby="related-guides-title">
            <div className="section-heading">
              <span className="section-eyebrow">Keep reading</span>
              <h2 id="related-guides-title">Related guides</h2>
            </div>
            <div className="blog-grid blog-grid-related">
              {related.map((item) => (
                <article className="blog-card" key={item.slug}>
                  <div className="blog-card-top">
                    <span className="blog-category">{item.category}</span>
                    <span className="blog-read-time">
                      <Clock size={14} aria-hidden="true" /> {item.readMinutes} min read
                    </span>
                  </div>
                  <h3>
                    <Link to={`/blog/${item.slug}`}>{item.title}</Link>
                  </h3>
                  <p>{item.excerpt}</p>
                  <div className="blog-card-foot">
                    <span />
                    <Link to={`/blog/${item.slug}`} className="blog-read-link">
                      Read guide <ArrowRight size={15} aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </section>
        ) : null}

        {mainTool ? (
          <section className="blog-cta-strip article-cta-strip">
            <div>
              <span className="section-eyebrow light">Try it now</span>
              <h2>{mainTool.name}</h2>
              <p>{mainTool.description} Free to use, no signup required.</p>
            </div>
            <div className="blog-cta-actions">
              <Link to={`/tool/${mainTool.slug}`} className="btn btn-light">
                Open {mainTool.name} <ArrowRight size={16} aria-hidden="true" />
              </Link>
              <Link to="/blog" className="btn btn-on-dark">
                All PDF guides
              </Link>
            </div>
          </section>
        ) : null}
      </div>
    </div>
  );
}
