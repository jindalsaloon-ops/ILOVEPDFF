import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { LoaderCircle } from 'lucide-react';
import { SiteProvider } from './context/SiteContext';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import { NotFoundPage } from './pages/NotFoundPage';
import { TOOL_BY_SLUG } from './data/tools';

const SITE_URL = (import.meta.env.VITE_SITE_URL || 'https://ilovepdff.pages.dev').replace(/\/+$/, '');
const DEFAULT_TITLE = 'ILOVEPDFF — Every PDF tool you need, in one place';
const DEFAULT_DESCRIPTION =
  'ILOVEPDFF — every PDF tool you need in one place. Merge, split, compress, convert, sign and protect PDFs privately.';

function setMeta(selector: string, attribute: string, value: string) {
  const element = document.head.querySelector(selector);
  if (element) element.setAttribute(attribute, value);
}

/** Keeps the document title, description, canonical URL and social tags in sync with the route. */
function SeoManager() {
  const { pathname } = useLocation();
  useEffect(() => {
    let title = DEFAULT_TITLE;
    let description = DEFAULT_DESCRIPTION;
    let path = '/';
    const match = /^\/tool\/([^/]+)\/?$/.exec(pathname);
    const tool = match ? TOOL_BY_SLUG[decodeURIComponent(match[1])] : undefined;
    if (tool) {
      title = `${tool.name} — Free Online Tool | ILOVEPDFF`;
      description = `${tool.description} Free online tool, no signup required.`;
      path = `/tool/${tool.slug}`;
    }
    const url = `${SITE_URL}${path}`;
    document.title = title;
    setMeta('meta[name="description"]', 'content', description);
    setMeta('meta[property="og:title"]', 'content', title);
    setMeta('meta[property="og:description"]', 'content', description);
    setMeta('meta[property="og:url"]', 'content', url);
    setMeta('meta[name="twitter:title"]', 'content', title);
    setMeta('meta[name="twitter:description"]', 'content', description);
    setMeta('link[rel="canonical"]', 'href', url);
  }, [pathname]);
  return null;
}

// Heavy pages (PDF.js previews and pdf-lib signing) are split into their own
// chunks so the home page loads quickly.
const ToolPage = lazy(() => import('./pages/ToolPage').then((module) => ({ default: module.ToolPage })));
const OrganizePage = lazy(() => import('./pages/OrganizePage').then((module) => ({ default: module.OrganizePage })));
const SignPage = lazy(() => import('./pages/SignPage').then((module) => ({ default: module.SignPage })));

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
      <span>Loading tool…</span>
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
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
        </Suspense>
      </SiteProvider>
    </BrowserRouter>
  );
}
