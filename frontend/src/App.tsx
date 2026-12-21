import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { LoaderCircle } from 'lucide-react';
import { SiteProvider } from './context/SiteContext';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import { NotFoundPage } from './pages/NotFoundPage';
import { getSeoForPath } from './data/seo';

function setMeta(selector: string, attribute: string, value: string) {
  const element = document.head.querySelector(selector);
  if (element) element.setAttribute(attribute, value);
}

function setOrCreatePropertyMeta(property: string, content: string | null) {
  let element = document.head.querySelector<HTMLMetaElement>(`meta[property="${property}"]`);
  if (content === null) {
    element?.remove();
    return;
  }
  if (!element) {
    element = document.createElement('meta');
    element.setAttribute('property', property);
    document.head.appendChild(element);
  }
  element.setAttribute('content', content);
}

/** Keeps title, description, canonical, social tags and JSON-LD in sync with the route. */
function SeoManager() {
  const { pathname } = useLocation();
  useEffect(() => {
    const seo = getSeoForPath(pathname);
    const image = seo.image;

    document.title = seo.title;
    setMeta('meta[name="description"]', 'content', seo.description);
    setMeta('meta[name="robots"]', 'content', seo.robots);
    setMeta('meta[property="og:title"]', 'content', seo.title);
    setMeta('meta[property="og:description"]', 'content', seo.description);
    setMeta('meta[property="og:type"]', 'content', seo.ogType);
    setMeta('meta[property="og:image"]', 'content', image);
    setMeta('meta[property="og:image:alt"]', 'content', seo.imageAlt);
    setMeta('meta[name="twitter:title"]', 'content', seo.title);
    setMeta('meta[name="twitter:description"]', 'content', seo.description);
    setMeta('meta[name="twitter:image"]', 'content', image);
    setMeta('meta[name="twitter:image:alt"]', 'content', seo.imageAlt);

    const canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (seo.canonical) {
      canonical?.setAttribute('href', seo.canonical);
      setMeta('meta[property="og:url"]', 'content', seo.canonical);
    } else {
      canonical?.removeAttribute('href');
      document.head.querySelector('meta[property="og:url"]')?.removeAttribute('content');
    }
    if (!seo.canonical) {
      document.head.querySelector('meta[property="og:url"]')?.remove();
    } else {
      setOrCreatePropertyMeta('og:url', seo.canonical);
    }

    setOrCreatePropertyMeta('article:published_time', seo.article?.publishedTime ?? null);
    setOrCreatePropertyMeta('article:modified_time', seo.article?.modifiedTime ?? null);
    setOrCreatePropertyMeta('article:section', seo.article?.section ?? null);

    const jsonLd = document.head.querySelector<HTMLScriptElement>('script#site-jsonld');
    if (jsonLd) jsonLd.textContent = seo.jsonLd ? JSON.stringify(seo.jsonLd) : '';
  }, [pathname]);
  return null;
}

// Heavy and secondary pages are split into their own chunks so the home page
// stays fast. Tool pages load PDF.js and pdf-lib only when needed.
const ToolPage = lazy(() => import('./pages/ToolPage').then((module) => ({ default: module.ToolPage })));
const OrganizePage = lazy(() => import('./pages/OrganizePage').then((module) => ({ default: module.OrganizePage })));
const SignPage = lazy(() => import('./pages/SignPage').then((module) => ({ default: module.SignPage })));
const AboutPage = lazy(() => import('./pages/AboutPage').then((module) => ({ default: module.AboutPage })));
const ContactPage = lazy(() => import('./pages/ContactPage').then((module) => ({ default: module.ContactPage })));
const PrivacyPolicyPage = lazy(() =>
  import('./pages/PrivacyPolicyPage').then((module) => ({ default: module.PrivacyPolicyPage })),
);
const TermsPage = lazy(() => import('./pages/TermsPage').then((module) => ({ default: module.TermsPage })));
const DisclaimerPage = lazy(() =>
  import('./pages/DisclaimerPage').then((module) => ({ default: module.DisclaimerPage })),
);
const CookiePolicyPage = lazy(() =>
  import('./pages/CookiePolicyPage').then((module) => ({ default: module.CookiePolicyPage })),
);
const BlogPage = lazy(() => import('./pages/BlogPage').then((module) => ({ default: module.BlogPage })));
const BlogPostPage = lazy(() => import('./pages/BlogPostPage').then((module) => ({ default: module.BlogPostPage })));

function ScrollManager() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (!hash) window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
}

function RouteFallback() {
  return (
    <div className="route-loading" role="status" aria-live="polite">
      <LoaderCircle size={28} className="spin" aria-hidden="true" />
      <span>Loading…</span>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <SiteProvider>
        <ScrollManager />
        <SeoManager />
        <Suspense fallback={<RouteFallback />}>
          <Routes>
            <Route element={<Layout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/tool/sign-pdf" element={<SignPage />} />
              <Route path="/tool/organize-pdf" element={<OrganizePage />} />
              <Route path="/tool/:slug" element={<ToolPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
              <Route path="/terms-and-conditions" element={<TermsPage />} />
              <Route path="/disclaimer" element={<DisclaimerPage />} />
              <Route path="/cookie-policy" element={<CookiePolicyPage />} />
              <Route path="/blog" element={<BlogPage />} />
              <Route path="/blog/:slug" element={<BlogPostPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
        </Suspense>
      </SiteProvider>
    </BrowserRouter>
  );
}
