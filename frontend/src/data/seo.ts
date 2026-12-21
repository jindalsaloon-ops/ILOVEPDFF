import { BLOG_BY_SLUG, BLOG_POSTS } from './blog-meta';
import { TOOLS, TOOL_BY_SLUG } from './tools';

export const SITE_URL = (import.meta.env.VITE_SITE_URL || 'https://ilovepdff.pages.dev').replace(/\/+$/, '');
export const SITE_NAME = 'ILOVEPDFF';
export const SUPPORT_EMAIL = 'sanjaynayak931@gmail.com';

export const DEFAULT_TITLE = 'ILOVEPDFF — Every PDF tool you need, in one place';
export const DEFAULT_DESCRIPTION =
  'ILOVEPDFF — every PDF tool you need in one place. Merge, split, compress, convert, sign and protect PDFs privately.';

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
      'How ILOVEPDFF handles uploaded PDFs, temporary storage, visitor statistics, cookies and optional advertising. Read our full Privacy Policy.',
    h1: 'Privacy Policy',
    updated: '21 December 2026',
  },
  'terms-and-conditions': {
    path: '/terms-and-conditions',
    title: 'Terms & Conditions — Using ILOVEPDFF',
    description:
      'Read the terms that apply when you use ILOVEPDFF’s free online PDF tools, including acceptable use, file limits, disclaimers and liability.',
    h1: 'Terms & Conditions',
    updated: '21 December 2026',
  },
  disclaimer: {
    path: '/disclaimer',
    title: 'Disclaimer — Accuracy & Third-Party Services | ILOVEPDFF',
    description:
      'Important information about PDF processing accuracy, user responsibility, external links and ILOVEPDFF’s lack of affiliation with third-party brands.',
    h1: 'Disclaimer',
    updated: '21 December 2026',
  },
  'cookie-policy': {
    path: '/cookie-policy',
    title: 'Cookie Policy & Consent Settings | ILOVEPDFF',
    description:
      'What cookies and local storage ILOVEPDFF uses, how consent works, and how to accept, reject or change analytics and advertising preferences.',
    h1: 'Cookie Policy',
    updated: '21 December 2026',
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

function graph(nodes: Array<Record<string, unknown>>): Record<string, unknown> {
  return { '@context': 'https://schema.org', '@graph': nodes };
}

function websiteNode(): Record<string, unknown> {
  return {
    '@type': 'WebSite',
    '@id': `${SITE_URL}/#website`,
    name: SITE_NAME,
    url: `${SITE_URL}/`,
    description: DEFAULT_DESCRIPTION,
    inLanguage: 'en',
  };
}

function breadcrumbNode(items: Array<{ name: string; path: string }>): Record<string, unknown> {
  return {
    '@type': 'BreadcrumbList',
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
    isPartOf: { '@id': `${SITE_URL}/#website` },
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
      isPartOf: { '@id': `${SITE_URL}/#website` },
      blogPost: BLOG_POSTS.map((post) => ({
        '@type': 'BlogPosting',
        headline: post.title,
        description: post.description,
        url: absoluteUrl(`/blog/${post.slug}`),
        datePublished: post.published,
        dateModified: post.updated,
      })),
    };
    return {
      title: page.title,
      description: page.description,
      path,
      canonical: url,
      robots: 'index, follow, max-image-preview:large',
      ogType: 'website',
      jsonLd: graph([blogNode, crumbs]),
    };
  }

  const pageType =
    key === 'about' ? 'AboutPage' : key === 'contact' ? 'ContactPage' : 'WebPage';
  return {
    title: page.title,
    description: page.description,
    path,
    canonical: url,
    robots: 'index, follow',
    ogType: 'website',
    jsonLd: graph([webPageNode(pageType, page.h1, page.description, path), crumbs]),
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
    isPartOf: { '@id': `${SITE_URL}/#website` },
  };
  return {
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    path: '/',
    canonical: url,
    robots: 'index, follow',
    ogType: 'website',
    jsonLd: graph([websiteNode(), appNode]),
  };
}

function toolSeo(slug: string): ResolvedSeo | null {
  const tool = TOOL_BY_SLUG[slug];
  if (!tool) return null;
  const path = `/tool/${tool.slug}`;
  const title = `${tool.name} — Free Online Tool | ILOVEPDFF`;
  const description = `${tool.description} Free online tool, no signup required.`;
  return {
    title,
    description,
    path,
    canonical: absoluteUrl(path),
    robots: 'index, follow',
    ogType: 'website',
    jsonLd: graph([
      webPageNode('WebPage', `${tool.name} — Free Online Tool`, description, path, {
        mainEntity: {
          '@type': 'WebApplication',
          name: tool.name,
          applicationCategory: 'UtilitiesApplication',
          operatingSystem: 'Any',
          url: absoluteUrl(path),
          offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        },
      }),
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
    datePublished: post.published,
    dateModified: post.updated,
    inLanguage: 'en',
    articleSection: post.category,
    author: { '@type': 'Organization', name: SITE_NAME, url: `${SITE_URL}/` },
    publisher: {
      '@type': 'Organization',
      name: SITE_NAME,
      url: `${SITE_URL}/`,
      logo: { '@type': 'ImageObject', url: absoluteUrl('/brand/logo.png') },
    },
    image: absoluteUrl('/og-image.png'),
    isPartOf: { '@id': `${SITE_URL}/#website` },
  };
  return {
    title: post.seoTitle,
    description: post.description,
    path,
    canonical: url,
    robots: 'index, follow, max-image-preview:large',
    ogType: 'article',
    article: {
      publishedTime: post.published,
      modifiedTime: post.updated,
      section: post.category,
    },
    jsonLd: graph([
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
    jsonLd: null,
  };
}

const NOT_FOUND_SEO = notFoundSeo();

/** Resolve unique title, description, canonical, social type and JSON-LD for a pathname. */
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
