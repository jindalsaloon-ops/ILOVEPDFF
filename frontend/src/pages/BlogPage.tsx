import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Clock, Layers } from 'lucide-react';
import { Breadcrumbs, PageHero } from '../components/ContentShell';
import { AdSlot } from '../components/AdSlot';
import { BLOG_CATEGORIES, BLOG_POSTS, getPostsByCategory, type BlogCategory } from '../data/blog';
import { cx } from '../lib/format';

export function BlogPage() {
  const [category, setCategory] = useState<'all' | BlogCategory>('all');
  const posts = getPostsByCategory(category);

  return (
    <div className="content-page blog-page">
      <div className="container">
        <Breadcrumbs
          items={[
            { label: 'Home', to: '/' },
            { label: 'Blog' },
          ]}
        />

        <PageHero
          eyebrow="ILOVEPDFF Blog"
          title="PDF guides and tutorials"
          lead="Practical, plain-English guides for compressing, merging, splitting, converting, signing and protecting PDF files — with honest advice on quality, privacy and when a tool is the right fit."
        >
          <div className="blog-hero-points">
            <span>
              <BookOpen size={15} aria-hidden="true" /> {BLOG_POSTS.length} original guides
            </span>
            <span>
              <Layers size={15} aria-hidden="true" /> Linked to the exact ILOVEPDFF tool
            </span>
            <span>
              <Clock size={15} aria-hidden="true" /> 6–7 minute reads
            </span>
          </div>
        </PageHero>

        <section className="blog-section" aria-labelledby="blog-guides-title">
          <div className="blog-toolbar">
            <div>
              <h2 id="blog-guides-title">Browse the guides</h2>
              <p aria-live="polite">
                Showing {posts.length} {posts.length === 1 ? 'guide' : 'guides'}
                {category === 'all' ? ' across all topics' : ` in ${category}`}.
              </p>
            </div>
            <div className="filter-pills blog-filter-pills" role="group" aria-label="Filter guides by category">
              {BLOG_CATEGORIES.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={cx('filter-pill', category === item.id && 'is-active')}
                  aria-pressed={category === item.id}
                  onClick={() => setCategory(item.id)}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="blog-grid">
            {posts.map((post) => (
              <article className="blog-card" key={post.slug}>
                <div className="blog-card-top">
                  <span className="blog-category">{post.category}</span>
                  <span className="blog-read-time">
                    <Clock size={14} aria-hidden="true" /> {post.readMinutes} min read
                  </span>
                </div>
                <h3>
                  <Link to={`/blog/${post.slug}`}>{post.title}</Link>
                </h3>
                <p>{post.excerpt}</p>
                <div className="blog-card-foot">
                  <time dateTime={post.published}>
                    {new Date(`${post.published}T00:00:00Z`).toLocaleDateString('en-GB', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                      timeZone: 'UTC',
                    })}
                  </time>
                  <Link to={`/blog/${post.slug}`} className="blog-read-link" aria-label={`Read guide: ${post.title}`}>
                    Read guide <ArrowRight size={15} aria-hidden="true" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>

        <AdSlot placement="blog" />

        <section className="blog-cta-strip">
          <div>
            <span className="section-eyebrow light">Put the advice to work</span>
            <h2>Ready to try a tool?</h2>
            <p>All 25 ILOVEPDFF tools are free to use, with no signup and no watermark added by us.</p>
          </div>
          <div className="blog-cta-actions">
            <Link to="/#tools" className="btn btn-light">
              Browse all tools <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <Link to="/tool/compress-pdf" className="btn btn-on-dark">
              Compress a PDF
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
