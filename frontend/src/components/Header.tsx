import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronDown, Menu, X } from 'lucide-react';
import { CATEGORIES, TOOLS, toolsInCategory } from '../data/tools';
import { cx } from '../lib/format';
import { Logo } from './Logo';

const NAV_LINKS = [
  { label: 'Organize', to: '/?category=organize#tools' },
  { label: 'Convert', to: '/?category=from-pdf#tools' },
  { label: 'Edit', to: '/?category=edit#tools' },
  { label: 'Security', to: '/?category=security#tools' },
  { label: 'How it works', to: '/#how-it-works' },
  { label: 'Blog', to: '/blog' },
];

export function Header() {
  const location = useLocation();
  const [megaOpen, setMegaOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const closeAll = () => {
    setMegaOpen(false);
    setMobileOpen(false);
  };

  useEffect(() => {
    closeAll();
  }, [location.pathname, location.search, location.hash]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeAll();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return undefined;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [mobileOpen]);

  return (
    <>
      <header className="site-header">
        <div className="container header-inner">
          <Logo onClick={closeAll} />

          <nav className="desktop-nav" aria-label="Primary navigation">
            <button
              type="button"
              className={cx('nav-link nav-trigger', megaOpen && 'is-open')}
              aria-expanded={megaOpen}
              aria-haspopup="true"
              aria-controls="all-tools-menu"
              onClick={() => setMegaOpen((open) => !open)}
            >
              All tools
              <ChevronDown size={16} aria-hidden="true" />
            </button>
            {NAV_LINKS.map((link) => (
              <Link key={link.label} to={link.to} className="nav-link" onClick={closeAll}>
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="header-actions">
            <button
              type="button"
              className="mobile-toggle"
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileOpen}
              aria-controls="mobile-menu"
              onClick={() => setMobileOpen((open) => !open)}
            >
              {mobileOpen ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
            </button>
          </div>
        </div>
      </header>

      {megaOpen ? (
        <>
          <div className="mega-backdrop" onClick={closeAll} aria-hidden="true" />
          <div id="all-tools-menu" className="mega-panel" role="region" aria-label="All tools">
            <div className="mega-grid">
              {CATEGORIES.map((category) => {
                const CategoryIcon = category.icon;
                return (
                  <div className="mega-group" key={category.id}>
                    <div className="mega-group-head">
                      <span
                        className="mega-group-icon"
                        style={{ color: category.color, backgroundColor: category.soft }}
                        aria-hidden="true"
                      >
                        <CategoryIcon size={17} />
                      </span>
                      <div>
                        <strong>{category.name}</strong>
                        <span>{category.description}</span>
                      </div>
                    </div>
                    <ul className="mega-list">
                      {toolsInCategory(category.id).map((tool) => {
                        const Icon = tool.icon;
                        return (
                          <li key={tool.slug}>
                            <Link to={`/tool/${tool.slug}`} onClick={closeAll}>
                              <span
                                className="mega-tool-icon"
                                style={{ color: category.color, backgroundColor: category.soft }}
                                aria-hidden="true"
                              >
                                <Icon size={15} />
                              </span>
                              {tool.name}
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                );
              })}
            </div>
            <div className="mega-footer">
              <span>
                <strong>{TOOLS.length} tools</strong> · private by design · no signup
              </span>
            </div>
          </div>
        </>
      ) : null}

      {mobileOpen ? (
        <div id="mobile-menu" className="mobile-panel">
          <nav className="mobile-nav" aria-label="Mobile navigation">
            <Link to="/#tools" className="mobile-top-link" onClick={closeAll}>
              All tools
            </Link>
            {NAV_LINKS.map((link) => (
              <Link key={link.label} to={link.to} className="mobile-top-link" onClick={closeAll}>
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="mobile-groups">
            {CATEGORIES.map((category) => (
              <section key={category.id} className="mobile-group">
                <h3 style={{ color: category.color }}>{category.name}</h3>
                <div className="mobile-group-links">
                  {toolsInCategory(category.id).map((tool) => (
                    <Link key={tool.slug} to={`/tool/${tool.slug}`} onClick={closeAll}>
                      {tool.name}
                    </Link>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </div>
      ) : null}
    </>
  );
}
