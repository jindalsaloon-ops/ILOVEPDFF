import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Calendar, ChevronRight, Mail } from 'lucide-react';

export interface Crumb {
  label: string;
  to?: string;
}

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <nav className="breadcrumb page-breadcrumb" aria-label="Breadcrumb">
      {items.map((item, index) => {
        const last = index === items.length - 1;
        return (
          <span className="page-breadcrumb-item" key={`${item.label}-${index}`}>
            {index > 0 ? <ChevronRight size={14} aria-hidden="true" /> : null}
            {item.to && !last ? (
              <Link to={item.to}>{item.label}</Link>
            ) : (
              <span aria-current={last ? 'page' : undefined}>{item.label}</span>
            )}
          </span>
        );
      })}
    </nav>
  );
}

export function PageHero({
  eyebrow,
  title,
  lead,
  children,
}: {
  eyebrow: string;
  title: string;
  lead: ReactNode;
  children?: ReactNode;
}) {
  return (
    <header className="page-hero">
      <span className="section-eyebrow">{eyebrow}</span>
      <h1>{title}</h1>
      <div className="page-hero-lead">{typeof lead === 'string' ? <p>{lead}</p> : lead}</div>
      {children}
    </header>
  );
}

export interface TocItem {
  id: string;
  label: string;
}

export function ContentShell({
  eyebrow,
  title,
  lead,
  updated,
  breadcrumbs,
  toc,
  children,
  asideExtra,
}: {
  eyebrow: string;
  title: string;
  lead: string;
  updated?: string;
  breadcrumbs: Crumb[];
  toc?: TocItem[];
  children: ReactNode;
  asideExtra?: ReactNode;
}) {
  const hasAside = Boolean(toc?.length || asideExtra);
  return (
    <div className="content-page">
      <div className="container">
        <Breadcrumbs items={breadcrumbs} />
        <PageHero eyebrow={eyebrow} title={title} lead={lead}>
          {updated ? (
            <p className="page-hero-meta">
              <Calendar size={15} aria-hidden="true" />
              <span>Last updated: {updated}</span>
              <span className="page-hero-dot" aria-hidden="true">
                ·
              </span>
              <Link to="/contact">Questions? Contact us</Link>
            </p>
          ) : null}
        </PageHero>

        <div className={hasAside ? 'content-layout' : 'content-layout content-layout-single'}>
          <article className="content-card">{children}</article>

          {hasAside ? (
            <aside className="content-aside" aria-label="Page navigation">
              {toc?.length ? (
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

              {asideExtra}

              <div className="aside-card aside-card-links">
                <span className="toc-title">Explore ILOVEPDFF</span>
                <Link to="/#tools" className="aside-link">
                  <BookOpen size={16} aria-hidden="true" /> All PDF tools <ArrowRight size={14} aria-hidden="true" />
                </Link>
                <Link to="/blog" className="aside-link">
                  <BookOpen size={16} aria-hidden="true" /> PDF guides <ArrowRight size={14} aria-hidden="true" />
                </Link>
                <Link to="/contact" className="aside-link">
                  <Mail size={16} aria-hidden="true" /> Contact support <ArrowRight size={14} aria-hidden="true" />
                </Link>
              </div>
            </aside>
          ) : null}
        </div>
      </div>
    </div>
  );
}
