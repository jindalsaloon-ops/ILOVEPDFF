import { BLOG_BY_SLUG, BLOG_POSTS } from './blog-meta';
import { TOOLS, TOOL_BY_SLUG } from './tools';

export const SITE_URL = (import.meta.env.VITE_SITE_URL || 'https://ilovepdff.pages.dev').replace(/\/+$/, '');
export const SITE_NAME = 'ILOVEPDFF';
export const SUPPORT_EMAIL = 'sanjaynayak931@gmail.com';

export const DEFAULT_TITLE = 'ILOVEPDFF — Every PDF tool you need, in one place';
export const DEFAULT_DESCRIPTION =
  'ILOVEPDFF — every PDF tool you need in one place. Merge, split, compress, convert, sign and protect PDFs privately.';

const ORGANIZATION_ID = `${SITE_URL}/#organization`;
const WEBSITE_ID = `${SITE_URL}/#website`;
const LOGO_URL = `${SITE_URL}/brand/logo.png`;
const OG_IMAGE_URL = `${SITE_URL}/og-image.png`;

export type StaticPageKey =
  | 'about'
  | 'contact'
  | 'privacy-policy'
  | 'terms-and-conditions'
  | 'disclaimer'
  | 'cookie-policy'
  | 'blog';

export interface StaticPageInfo {
  path: string;
  /** Use the full value as <title>. */
  title: string;
  description: string;
  h1: string;
  updated?: string;
}

export const STATIC_PAGES: Record<StaticPageKey, StaticPageInfo> = {
  about: {
    path: '/about',
    title: 'About ILOVEPDFF — Free, Private PDF Tools',
    description:
      'Learn about ILOVEPDFF, an independent PDF toolkit with 25 free tools for merging, compressing, converting, signing and protecting documents.',
    h1: 'About ILOVEPDFF',
  },
  contact: {
    path: '/contact',
    title: 'Contact ILOVEPDFF — Support & Feedback',
    description:
      'Contact ILOVEPDFF by email for help with PDF tools, bug reports, feature ideas or privacy questions. Support: sanjaynayak931@gmail.com.',
    h1: 'Contact ILOVEPDFF',
  },
  'privacy-policy': {
    path: '/privacy-policy',
    title: 'Privacy Policy — Files, Data & Cookies | ILOVEPDFF',
    description:
      'How ILOVEPDFF handles uploaded PDFs, temporary storage, cookieless visitor statistics, cookies and optional advertising. Read our full Privacy Policy.',
    h1: 'Privacy Policy',
    updated: '2026-12-21',
  },
  'terms-and-conditions': {
    path: '/terms-and-conditions',
    title: 'Terms & Conditions — Using ILOVEPDFF',
    description:
      'Read the terms that apply when you use ILOVEPDFF’s free online PDF tools, including acceptable use, file limits, disclaimers and liability.',
    h1: 'Terms & Conditions',
    updated: '2026-12-21',
  },
  disclaimer: {
    path: '/disclaimer',
    title: 'Disclaimer — Accuracy & Third-Party Services | ILOVEPDFF',
    description:
      'Important information about PDF processing accuracy, user responsibility, external links and ILOVEPDFF’s lack of affiliation with third-party brands.',
    h1: 'Disclaimer',
    updated: '2026-12-21',
  },
  'cookie-policy': {
    path: '/cookie-policy',
    title: 'Cookie Policy & Consent Settings | ILOVEPDFF',
    description:
      'What cookies and local storage ILOVEPDFF uses, how cookieless visitor counts work, and how to accept, reject or change optional analytics and advertising preferences.',
    h1: 'Cookie Policy',
    updated: '2026-12-21',
  },
  blog: {
    path: '/blog',
    title: 'PDF Guides & Tutorials — ILOVEPDFF Blog',
    description:
      'Practical, original guides for compressing, merging, splitting, converting, signing and protecting PDF files safely with ILOVEPDFF.',
    h1: 'PDF guides and tutorials',
  },
};

const STATIC_BY_PATH: Record<string, StaticPageKey> = Object.fromEntries(
  Object.entries(STATIC_PAGES).map(([key, page]) => [page.path, key as StaticPageKey]),
);

export interface ResolvedSeo {
  title: string;
  description: string;
  /** Site-relative canonical path, or null when the route should not be indexed. */
  path: string | null;
  canonical: string | null;
  robots: string;
  ogType: 'website' | 'article';
  image: string;
  imageAlt: string;
  jsonLd: Record<string, unknown> | null;
  article?: {
    publishedTime: string;
    modifiedTime: string;
    section: string;
  };
}

function absoluteUrl(path: string): string {
  if (/^https?:\/\//i.test(path)) return path;
  if (!path || path === '/') return `${SITE_URL}/`;
  return `${SITE_URL}${path.startsWith('/') ? '' : '/'}${path}`;
}

/** Schema.org Article dates should include a timezone. */
function isoDateTime(date: string): string {
  return /T\d{2}:\d{2}/.test(date) ? date : `${date}T00:00:00+05:30`;
}

function graph(nodes: Array<Record<string, unknown>>): Record<string, unknown> {
  return { '@context': 'https://schema.org', '@graph': nodes };
}

/**
 * Organization identity used across the site. Only verifiable information is
 * included: no postal address, phone number, ratings or reviews.
 */
function organizationNode(): Record<string, unknown> {
  return {
    '@type': 'Organization',
    '@id': ORGANIZATION_ID,
    name: SITE_NAME,
    url: `${SITE_URL}/`,
    description:
      'Independent free online PDF toolkit for merging, splitting, compressing, converting, signing and protecting PDF files.',
    logo: {
      '@type': 'ImageObject',
      '@id': `${SITE_URL}/#logo`,
      url: LOGO_URL,
      contentUrl: LOGO_URL,
      width: 360,
      height: 229,
      caption: SITE_NAME,
    },
    email: SUPPORT_EMAIL,
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'customer support',
      email: SUPPORT_EMAIL,
      availableLanguage: ['English', 'Hindi'],
    },
  };
}

function websiteNode(): Record<string, unknown> {
  return {
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    name: SITE_NAME,
    url: `${SITE_URL}/`,
    description: DEFAULT_DESCRIPTION,
    inLanguage: 'en',
    publisher: { '@id': ORGANIZATION_ID },
  };
}

function breadcrumbNode(items: Array<{ name: string; path: string }>): Record<string, unknown> {
  const lastPath = items[items.length - 1]?.path || '/';
  return {
    '@type': 'BreadcrumbList',
    '@id': `${absoluteUrl(lastPath)}#breadcrumb`,
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

function webPageNode(
  type: string,
  name: string,
  description: string,
  path: string,
  extra: Record<string, unknown> = {},
): Record<string, unknown> {
  return {
    '@type': type,
    '@id': `${absoluteUrl(path)}#webpage`,
    name,
    description,
    url: absoluteUrl(path),
    inLanguage: 'en',
    isPartOf: { '@id': WEBSITE_ID },
    publisher: { '@id': ORGANIZATION_ID },
    ...extra,
  };
}

function staticSeo(key: StaticPageKey): ResolvedSeo {
  const page = STATIC_PAGES[key];
  const path = page.path;
  const url = absoluteUrl(path);
  const crumbs = breadcrumbNode([
    { name: 'Home', path: '/' },
    { name: key === 'blog' ? 'Blog' : page.h1, path },
  ]);

  if (key === 'blog') {
    const blogNode = {
      '@type': 'Blog',
      '@id': `${url}#blog`,
      name: page.h1,
      description: page.description,
      url,
      inLanguage: 'en',
      isPartOf: { '@id': WEBSITE_ID },
      publisher: { '@id': ORGANIZATION_ID },
      blogPost: BLOG_POSTS.map((post) => ({
        '@type': 'BlogPosting',
        headline: post.title,
        description: post.description,
        url: absoluteUrl(`/blog/${post.slug}`),
        datePublished: isoDateTime(post.published),
        dateModified: isoDateTime(post.updated),
        author: { '@id': ORGANIZATION_ID },
        publisher: { '@id': ORGANIZATION_ID },
      })),
    };
    return {
      title: page.title,
      description: page.description,
      path,
      canonical: url,
      robots: 'index, follow, max-image-preview:large',
      ogType: 'website',
      image: OG_IMAGE_URL,
      imageAlt: `${SITE_NAME} — ${page.h1}`,
      jsonLd: graph([organizationNode(), websiteNode(), blogNode, crumbs]),
    };
  }

  const pageType = key === 'about' ? 'AboutPage' : key === 'contact' ? 'ContactPage' : 'WebPage';
  const extra: Record<string, unknown> = {
    breadcrumb: { '@id': `${url}#breadcrumb` },
    primaryImageOfPage: { '@type': 'ImageObject', url: OG_IMAGE_URL },
  };
  if (page.updated) extra.dateModified = isoDateTime(page.updated);

  return {
    title: page.title,
    description: page.description,
    path,
    canonical: url,
    robots: 'index, follow',
    ogType: 'website',
    image: OG_IMAGE_URL,
    imageAlt: `${SITE_NAME} — ${page.h1}`,
    jsonLd: graph([organizationNode(), websiteNode(), webPageNode(pageType, page.h1, page.description, path, extra), crumbs]),
  };
}

function homeSeo(): ResolvedSeo {
  const url = `${SITE_URL}/`;
  const appNode = {
    '@type': 'WebApplication',
    '@id': `${url}#webapp`,
    name: SITE_NAME,
    url,
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'Any',
    browserRequirements: 'Requires a modern browser with JavaScript enabled.',
    description:
      'Free online PDF toolkit to merge, split, compress, convert, sign, watermark and protect PDF files.',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    featureList: TOOLS.map((tool) => tool.name),
    inLanguage: 'en',
    isPartOf: { '@id': WEBSITE_ID },
    publisher: { '@id': ORGANIZATION_ID },
  };
  return {
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    path: '/',
    canonical: url,
    robots: 'index, follow',
    ogType: 'website',
    image: OG_IMAGE_URL,
    imageAlt: 'ILOVEPDFF — free online PDF tools',
    jsonLd: graph([organizationNode(), websiteNode(), appNode]),
  };
}

function toolSeo(slug: string): ResolvedSeo | null {
  const tool = TOOL_BY_SLUG[slug];
  if (!tool) return null;
  const path = `/tool/${tool.slug}`;
  const url = absoluteUrl(path);
  const title = tool.seoTitle || `${tool.name} — Free Online Tool | ILOVEPDFF`;
  const description = tool.seoDescription || `${tool.description} Free online tool, no signup required.`;
  const appId = `${url}#app`;

  const appNode = {
    '@type': 'WebApplication',
    '@id': appId,
    name: tool.name,
    description: tool.description,
    url,
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'Any',
    browserRequirements: 'Requires a modern browser with JavaScript enabled.',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    isPartOf: { '@id': WEBSITE_ID },
    publisher: { '@id': ORGANIZATION_ID },
  };

  return {
    title,
    description,
    path,
    canonical: url,
    robots: 'index, follow',
    ogType: 'website',
    image: OG_IMAGE_URL,
    imageAlt: `${tool.name} — free online PDF tool from ${SITE_NAME}`,
    jsonLd: graph([
      organizationNode(),
      websiteNode(),
      webPageNode('WebPage', `${tool.name} — Free Online Tool`, description, path, {
        mainEntity: { '@id': appId },
        breadcrumb: { '@id': `${url}#breadcrumb` },
        primaryImageOfPage: { '@type': 'ImageObject', url: OG_IMAGE_URL },
      }),
      appNode,
      breadcrumbNode([
        { name: 'Home', path: '/' },
        { name: 'All tools', path: '/#tools' },
        { name: tool.name, path },
      ]),
    ]),
  };
}

function blogPostSeo(slug: string): ResolvedSeo | null {
  const post = BLOG_BY_SLUG[slug];
  if (!post) return null;
  const path = `/blog/${post.slug}`;
  const url = absoluteUrl(path);
  const articleNode = {
    '@type': 'BlogPosting',
    '@id': `${url}#article`,
    headline: post.title,
    description: post.description,
    url,
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    datePublished: isoDateTime(post.published),
    dateModified: isoDateTime(post.updated),
    inLanguage: 'en',
    articleSection: post.category,
    author: { '@id': ORGANIZATION_ID },
    publisher: { '@id': ORGANIZATION_ID },
    image: OG_IMAGE_URL,
    isPartOf: { '@id': WEBSITE_ID },
  };
  return {
    title: post.seoTitle,
    description: post.description,
    path,
    canonical: url,
    robots: 'index, follow, max-image-preview:large',
    ogType: 'article',
    image: OG_IMAGE_URL,
    imageAlt: post.title,
    article: {
      publishedTime: isoDateTime(post.published),
      modifiedTime: isoDateTime(post.updated),
      section: post.category,
    },
    jsonLd: graph([
      organizationNode(),
      websiteNode(),
      articleNode,
      breadcrumbNode([
        { name: 'Home', path: '/' },
        { name: 'Blog', path: '/blog' },
        { name: post.title, path },
      ]),
    ]),
  };
}

function notFoundSeo(): ResolvedSeo {
  return {
    title: 'Page Not Found | ILOVEPDFF',
    description: 'The page you were looking for could not be found. Browse ILOVEPDFF’s free online PDF tools instead.',
    path: null,
    canonical: null,
    robots: 'noindex, follow',
    ogType: 'website',
    image: OG_IMAGE_URL,
    imageAlt: 'ILOVEPDFF — free online PDF tools',
    jsonLd: null,
  };
}

const NOT_FOUND_SEO = notFoundSeo();

/** Resolve unique title, description, canonical, social metadata and JSON-LD for a pathname. */
export function getSeoForPath(pathname: string): ResolvedSeo {
  const cleaned = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname || '/';

  if (cleaned === '/') return homeSeo();

  const staticKey = STATIC_BY_PATH[cleaned];
  if (staticKey) return staticSeo(staticKey);

  const toolMatch = /^\/tool\/([^/]+)$/.exec(cleaned);
  if (toolMatch) {
    let slug = toolMatch[1];
    try {
      slug = decodeURIComponent(slug);
    } catch {
      /* keep raw slug */
    }
    return toolSeo(slug) || NOT_FOUND_SEO;
  }

  const blogMatch = /^\/blog\/([^/]+)$/.exec(cleaned);
  if (blogMatch) {
    let slug = blogMatch[1];
    try {
      slug = decodeURIComponent(slug);
    } catch {
      /* keep raw slug */
    }
    return blogPostSeo(slug) || NOT_FOUND_SEO;
  }

  return NOT_FOUND_SEO;
}
