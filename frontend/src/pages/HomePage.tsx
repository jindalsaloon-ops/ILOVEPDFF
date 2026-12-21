import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  Calendar,
  Check,
  CloudOff,
  Download,
  Files,
  Globe,
  Heart,
  LockKeyhole,
  Minimize2,
  MousePointerClick,
  Search,
  Server,
  ShieldCheck,
  Signature,
  UploadCloud,
  Users,
  X,
} from 'lucide-react';
import {
  CATEGORIES,
  CATEGORY_BY_ID,
  TOOLS,
  accentFor,
  toolsInCategory,
  type CategoryId,
  type ToolMeta,
} from '../data/tools';
import { useSite } from '../context/SiteContext';
import { useConsent } from '../context/ConsentContext';
import { ToolCard } from '../components/ToolCard';
import { Faq, type FaqItem } from '../components/Faq';
import { AdSlot } from '../components/AdSlot';
import { cx } from '../lib/format';
import { fetchStats, sendPresence, type SiteStats } from '../lib/api';
import { getVisitorId } from '../lib/consent';

const VALID_CATEGORIES = new Set([...CATEGORIES.map((category) => category.id), 'all']);

const HOW_STEPS = [
  {
    icon: MousePointerClick,
    title: 'Pick a tool',
    text: `Choose from ${TOOLS.length} everyday tools for organizing, converting, editing and protecting PDFs.`,
  },
  {
    icon: UploadCloud,
    title: 'Add your file',
    text: 'Drag and drop it into the browser. Most tools send it to our own PDF engine; Sign PDF stays on your device.',
  },
  {
    icon: Download,
    title: 'Download & go',
    text: 'Save the result to your device. Temporary server uploads are removed after processing, and the result exists only in this browser tab.',
  },
];

const PRIVACY_POINTS = [
  {
    icon: Server,
    title: 'Private PDF engine',
    text: 'Server-side tools run on our own PDF engine. Files are routed through Cloudflare to reach it and are not sent to third-party conversion services.',
  },
  {
    icon: ShieldCheck,
    title: 'No accounts or third-party trackers',
    text: 'No signup and no third-party analytics or advertising scripts today. Optional first-party visitor stats run only with your consent.',
  },
  {
    icon: CloudOff,
    title: 'Temporary by design',
    text: 'Uploads are held only while your file is processed, then removed from our app’s temporary storage. Results are returned to your browser tab.',
  },
  {
    icon: Globe,
    title: 'Works on any device',
    text: 'Use it from your phone, tablet or desktop. No app to install and nothing to configure.',
  },
];

function matchesQuery(tool: ToolMeta, query: string): boolean {
  const category = CATEGORY_BY_ID[tool.category];
  const haystack = [
    tool.name,
    tool.description,
    tool.acceptLabel,
    category.name,
    ...(tool.keywords || []),
  ]
    .join(' ')
    .toLowerCase();
  return query
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((word) => haystack.includes(word));
}

export function HomePage() {
  const { config } = useSite();
  const { consent, openSettings } = useConsent();
  const analyticsAllowed = consent?.analytics === true;
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const skipNextScrollRef = useRef(false);
  const [stats, setStats] = useState<SiteStats | null>(null);

  // Public totals are visible to everyone through the read-only /api/stats
  // endpoint. Only visitors who opted in to Analytics send a heartbeat and are
  // counted (one visit per browser every 30 minutes, heartbeat every 20s).
  useEffect(() => {
    let cancelled = false;
    let timer = 0;

    const refreshPublicStats = () => {
      if (document.visibilityState === 'hidden') return;
      fetchStats()
        .then((next) => {
          if (!cancelled) setStats(next);
        })
        .catch(() => {
          /* keep the previous numbers if a request fails */
        });
    };

    let beat: () => void = () => {};

    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        if (analyticsAllowed) beat();
        else refreshPublicStats();
      }
    };

    if (analyticsAllowed) {
      const visitorId = getVisitorId();
      let visitPending = true;
      beat = () => {
        if (document.visibilityState === 'hidden') return;
        sendPresence(visitorId, visitPending)
          .then((next) => {
            visitPending = false;
            if (!cancelled) setStats(next);
          })
          .catch(() => {
            /* keep the previous numbers if a heartbeat fails */
          });
      };
      beat();
      timer = window.setInterval(beat, 20_000);
    } else {
      refreshPublicStats();
      timer = window.setInterval(refreshPublicStats, 30_000);
    }

    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [analyticsAllowed]);

  const rawCategory = searchParams.get('category') || 'all';
  const category = (VALID_CATEGORIES.has(rawCategory) ? rawCategory : 'all') as CategoryId | 'all';
  const query = searchParams.get('q') || '';
  const activeCategory = category === 'all' ? null : CATEGORY_BY_ID[category];
  const trimmedQuery = query.trim();
  const filtering = category !== 'all' || trimmedQuery.length > 0;

  const filteredTools = useMemo(() => {
    return TOOLS.filter((tool) => {
      if (category !== 'all' && tool.category !== category) return false;
      if (trimmedQuery && !matchesQuery(tool, trimmedQuery)) return false;
      return true;
    });
  }, [category, trimmedQuery]);

  // Scroll to hash targets when arriving from another page or the header navigation.
  useEffect(() => {
    if (skipNextScrollRef.current) {
      skipNextScrollRef.current = false;
      return undefined;
    }
    if (!location.hash) return undefined;
    const id = decodeURIComponent(location.hash.slice(1));
    const timer = window.setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 70);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.key]);

  const updateParams = (updates: Record<string, string | null>) => {
    skipNextScrollRef.current = true;
    const next = new URLSearchParams(searchParams);
    for (const [key, value] of Object.entries(updates)) {
      if (value === null || value === '' || (key === 'category' && value === 'all')) next.delete(key);
      else next.set(key, value);
    }
    setSearchParams(next, { replace: true, preventScrollReset: true });
  };

  const selectCategory = (next: CategoryId | 'all') => {
    updateParams({ category: next === 'all' ? null : next });
  };

  const clearFilters = () => {
    updateParams({ category: null, q: null });
  };

  const faqItems: FaqItem[] = [
    {
      question: `Is ${config.siteName} free to use?`,
      answer: `Yes. Every tool on ${config.siteName} is free to use, with no premium tiers, watermarks or artificial usage limits built into the interface.`,
    },
    {
      question: 'Are my files private?',
      answer:
        'Server-side tools send your files through Cloudflare’s network to our own PDF engine. They are held in temporary storage while processing runs and removed from our app’s temporary folder afterwards. We do not send them to third-party conversion services. See our Privacy Policy for the details and limits.',
    },
    {
      question: 'How large can my files be?',
      answer: `Each file can be up to ${config.maxFileSizeMb} MB. That limit applies to every tool.`,
    },
    {
      question: 'Do I need an account?',
      answer:
        'No account, email address or signup is needed. Open the site, pick a tool and process your file. Sign PDF is even more private — it runs entirely in your browser, so the file is never uploaded at all.',
    },
    {
      question: 'Does it work on my phone?',
      answer:
        'Yes. The site is designed for phones, tablets and desktops, and every tool works in a modern browser without installing an app.',
    },
    {
      question: 'What happens to my file after I download it?',
      answer:
        'We do not keep a copy in a document library. The temporary upload is removed after processing, and the finished result is downloaded straight to your device. Read our Privacy Policy for the limits of temporary storage and deletion.',
    },
  ];

  return (
    <div className="home">
      {/* ------------------------------- Hero ------------------------------- */}
      <section className="hero">
        <div className="container hero-inner">
          <div className="hero-copy">
            <span className="hero-badge">
              <ShieldCheck size={15} aria-hidden="true" /> Private by design · No signup needed
            </span>
            <h1>
              Every <span className="hero-highlight">PDF</span> tool you need, in one place.
            </h1>
            <p className="hero-lead">
              Merge, compress, convert, sign and protect your documents in just a few clicks. Server-side tools run on
              our own PDF engine, and Sign PDF works entirely in your browser.
            </p>
            <div className="hero-actions">
              <a href="#tools" className="btn btn-primary btn-lg">
                Explore all tools <ArrowRight size={18} aria-hidden="true" />
              </a>
            </div>
            <ul className="hero-points">
              <li>
                <Check size={15} aria-hidden="true" /> No signup
              </li>
              <li>
                <Check size={15} aria-hidden="true" /> Temporary uploads removed
              </li>
              <li>
                <Check size={15} aria-hidden="true" /> Free to use
              </li>
            </ul>
            <div className="live-stats" aria-live="polite" aria-label="Live site activity">
              <span className="live-chip live-chip-online">
                <span className="live-dot" aria-hidden="true" />
                <strong>{stats ? stats.onlineNow.toLocaleString() : '—'}</strong> online now
              </span>
              <span className="live-chip">
                <Calendar size={15} aria-hidden="true" />
                <strong>{stats ? stats.visitsToday.toLocaleString() : '—'}</strong> visits today
              </span>
              <span className="live-chip">
                <Users size={15} aria-hidden="true" />
                <strong>{stats ? stats.totalVisits.toLocaleString() : '—'}</strong> total visits
              </span>
            </div>
            <p className="live-stats-note">
              {analyticsAllowed ? (
                <>You’re counted in these live totals. You can change this any time in </>
              ) : (
                <>Live totals are visible to everyone, but your visit is not counted until analytics is enabled. </>
              )}
              <button type="button" className="live-stats-settings" onClick={openSettings}>
                {analyticsAllowed ? 'Cookie Settings' : 'Enable analytics'}
              </button>
            </p>
          </div>

          <div className="hero-art" aria-hidden="true">
            <div className="art-glow art-glow-one" />
            <div className="art-glow art-glow-two" />
            <div className="art-dots" />

            <div className="art-sheet art-sheet-back">
              <span className="art-sheet-tag tag-blue">JPG</span>
            </div>
            <div className="art-sheet art-sheet-mid">
              <span className="art-sheet-tag tag-amber">DOCX</span>
            </div>

            <div className="art-doc">
              <div className="art-doc-head">
                <span className="art-pdf-chip">PDF</span>
                <div className="art-doc-name">
                  <strong>Project proposal.pdf</strong>
                  <span>2.4 MB · 12 pages</span>
                </div>
                <span className="art-heart">
                  <Heart size={16} fill="currentColor" />
                </span>
              </div>
              <div className="art-rule" />
              <div className="art-line w-78" />
              <div className="art-line w-92" />
              <div className="art-line w-58" />
              <div className="art-panel">
                <div className="art-chart">
                  <span style={{ height: '38%' }} />
                  <span style={{ height: '64%' }} />
                  <span style={{ height: '48%' }} />
                  <span style={{ height: '86%' }} />
                  <span style={{ height: '70%' }} />
                </div>
                <div className="art-panel-lines">
                  <span className="w-80" />
                  <span className="w-60" />
                  <span className="w-72" />
                  <span className="w-45" />
                </div>
              </div>
              <div className="art-doc-foot">
                <span className="art-avatar">A</span>
                <div className="art-foot-lines">
                  <span className="art-line w-100" />
                  <span className="art-line w-65" />
                </div>
                <span className="art-ready">
                  <Check size={11} strokeWidth={3} /> Ready
                </span>
              </div>
            </div>

            <div className="art-chip art-chip-merge">
              <span className="art-chip-icon coral">
                <Files size={17} />
              </span>
              <div>
                <strong>3 files merged</strong>
                <span>in the right order</span>
              </div>
            </div>

            <div className="art-chip art-chip-compress">
              <span className="art-chip-icon green">
                <Minimize2 size={17} />
              </span>
              <div>
                <strong>−68% size</strong>
                <span>still crystal clear</span>
              </div>
            </div>

            <div className="art-chip art-chip-sign">
              <span className="art-chip-icon violet">
                <Signature size={17} />
              </span>
              <div>
                <strong>Signed</strong>
                <span>right in the browser</span>
              </div>
            </div>

            <div className="art-chip art-chip-lock">
              <span className="art-chip-icon teal">
                <LockKeyhole size={16} />
              </span>
              <div>
                <strong>Protected</strong>
                <span>password + permissions</span>
              </div>
            </div>
          </div>
        </div>

        <div className="container">
          <div className="hero-stats">
            <div className="hero-stat">
              <strong>{TOOLS.length}</strong>
              <span>everyday PDF tools</span>
            </div>
            <div className="hero-stat">
              <strong>{config.maxFileSizeMb} MB</strong>
              <span>per file, all tools</span>
            </div>
            <div className="hero-stat">
              <strong>0</strong>
              <span>accounts or signups</span>
            </div>
            <div className="hero-stat">
              <strong>100%</strong>
              <span>own engine or in-browser</span>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------- Tools ------------------------------ */}
      <section id="tools" className="tools-section">
        <div className="container">
          <div className="section-heading">
            <span className="section-eyebrow">The toolbox</span>
            <h2>What do you want to do with your PDF?</h2>
            <p>
              Pick a tool to get started. Every one is built for speed, keeps your files private, and works great on
              phones and desktops.
            </p>
          </div>

          <div className="tools-toolbar">
            <div className="filter-pills" role="tablist" aria-label="Filter tools by category">
              <button
                type="button"
                role="tab"
                aria-selected={category === 'all'}
                className={cx('filter-pill', category === 'all' && 'is-active')}
                onClick={() => selectCategory('all')}
              >
                All tools <span>{TOOLS.length}</span>
              </button>
              {CATEGORIES.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={category === item.id}
                  className={cx('filter-pill', category === item.id && 'is-active')}
                  style={{ ['--pill-color' as string]: item.color }}
                  onClick={() => selectCategory(item.id)}
                >
                  {item.shortName} <span>{toolsInCategory(item.id).length}</span>
                </button>
              ))}
            </div>

            <div className="tools-search">
              <Search size={18} aria-hidden="true" className="tools-search-icon" />
              <input
                type="search"
                value={query}
                placeholder="Search tools, e.g. “compress” or “Word”"
                aria-label="Search PDF tools"
                onChange={(event) => updateParams({ q: event.target.value })}
              />
              {query ? (
                <button
                  type="button"
                  className="tools-search-clear"
                  aria-label="Clear search"
                  onClick={() => updateParams({ q: null })}
                >
                  <X size={16} aria-hidden="true" />
                </button>
              ) : null}
            </div>
          </div>

          {filtering ? (
            <div className="tool-group tool-group-filtered">
              <div className="tool-group-head">
                {activeCategory ? (
                  <>
                    <span
                      className="tool-group-icon"
                      style={{ color: activeCategory.color, backgroundColor: activeCategory.soft }}
                      aria-hidden="true"
                    >
                      <activeCategory.icon size={20} />
                    </span>
                    <div>
                      <h3>{activeCategory.name}</h3>
                      <p>
                        {trimmedQuery
                          ? `${filteredTools.length} result${filteredTools.length === 1 ? '' : 's'} for “${trimmedQuery}”`
                          : activeCategory.description}
                      </p>
                    </div>
                  </>
                ) : (
                  <div>
                    <h3>Search results</h3>
                    <p>
                      {filteredTools.length} tool{filteredTools.length === 1 ? '' : 's'} matching “{trimmedQuery}”
                    </p>
                  </div>
                )}
                <button type="button" className="btn btn-ghost btn-sm tool-group-clear" onClick={clearFilters}>
                  Clear filters <X size={15} aria-hidden="true" />
                </button>
              </div>

              {filteredTools.length ? (
                <div className="tool-grid">
                  {filteredTools.map((tool) => (
                    <ToolCard key={tool.slug} tool={tool} />
                  ))}
                </div>
              ) : (
                <div className="tools-empty">
                  <span className="tools-empty-icon" aria-hidden="true">
                    <Search size={26} />
                  </span>
                  <h3>No tools match that search</h3>
                  <p>Try a different word, or browse the full toolbox instead.</p>
                  <button type="button" className="btn btn-outline btn-sm" onClick={clearFilters}>
                    Show all tools
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="tool-groups">
              {CATEGORIES.map((item) => {
                const Icon = item.icon;
                const tools = toolsInCategory(item.id);
                return (
                  <div className="tool-group" key={item.id} id={`category-${item.id}`}>
                    <div className="tool-group-head">
                      <span
                        className="tool-group-icon"
                        style={{ color: item.color, backgroundColor: item.soft }}
                        aria-hidden="true"
                      >
                        <Icon size={20} />
                      </span>
                      <div>
                        <h3>{item.name}</h3>
                        <p>{item.description}</p>
                      </div>
                      <span className="tool-group-count">
                        {tools.length} tools
                      </span>
                    </div>
                    <div className="tool-grid">
                      {tools.map((tool) => (
                        <ToolCard key={tool.slug} tool={tool} />
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Responsive ad slot: renders nothing until AdSense is approved, configured and consented. */}
      <AdSlot placement="home" />

      {/* ---------------------------- How it works -------------------------- */}
      <section id="how-it-works" className="how-section">
        <div className="container">
          <div className="section-heading center">
            <span className="section-eyebrow">How it works</span>
            <h2>From messy file to finished PDF in three steps</h2>
            <p>No tutorials, no setup and no accounts. Just a fast, friendly workflow that respects your files.</p>
          </div>
          <div className="how-grid">
            {HOW_STEPS.map((step, index) => {
              const Icon = step.icon;
              return (
                <div className="how-card" key={step.title}>
                  <span className="how-num">{String(index + 1).padStart(2, '0')}</span>
                  <span className="how-icon" aria-hidden="true">
                    <Icon size={24} />
                  </span>
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                  {index < HOW_STEPS.length - 1 ? (
                    <span className="how-arrow" aria-hidden="true">
                      <ArrowRight size={20} />
                    </span>
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ------------------------------ Privacy ----------------------------- */}
      <section id="privacy" className="privacy-section">
        <div className="container">
          <div className="privacy-card">
            <div className="privacy-copy">
              <span className="section-eyebrow light">Private by design</span>
              <h2>Your documents stay private.</h2>
              <p>
                {config.siteName} is a clean, friendly PDF toolkit. Every server-side file is handled by this site’s own
                private PDF engine, so you get the polish of a modern PDF suite without handing your documents to a
                third-party conversion service. Sign PDF runs entirely in your browser.
              </p>
              <div className="privacy-actions">
                <a href="#tools" className="btn btn-light btn-lg">
                  Explore the tools <ArrowRight size={18} aria-hidden="true" />
                </a>
              </div>
            </div>

            <div className="privacy-grid">
              {PRIVACY_POINTS.map((point) => {
                const Icon = point.icon;
                return (
                  <div className="privacy-point" key={point.title}>
                    <span className="privacy-point-icon" aria-hidden="true">
                      <Icon size={20} />
                    </span>
                    <h3>{point.title}</h3>
                    <p>{point.text}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* -------------------------------- FAQ ------------------------------- */}
      <section id="faq" className="faq-section">
        <div className="container faq-layout">
          <div className="faq-intro">
            <span className="section-eyebrow">Good to know</span>
            <h2>Questions, answered</h2>
            <p>Everything you need to know about privacy, file limits and how the tools work.</p>
          </div>
          <Faq items={faqItems} />
        </div>
      </section>

      {/* -------------------------------- CTA ------------------------------- */}
      <section className="cta-section">
        <div className="container">
          <div className="cta-card">
            <div className="cta-copy">
              <h2>Ready to tidy up your next PDF?</h2>
              <p>{TOOLS.length} tools, one clean workspace and no signup. Pick a tool and get it done.</p>
            </div>
            <div className="cta-actions">
              <a href="#tools" className="btn btn-light btn-lg">
                Browse all tools <ArrowRight size={18} aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
