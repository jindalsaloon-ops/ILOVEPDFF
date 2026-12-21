import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { LoaderCircle } from 'lucide-react';
import { SiteProvider } from './context/SiteContext';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import { NotFoundPage } from './pages/NotFoundPage';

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
