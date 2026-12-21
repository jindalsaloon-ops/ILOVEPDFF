import { Link } from 'react-router-dom';
import { ArrowLeft, Search } from 'lucide-react';

export function NotFoundPage() {
  return (
    <div className="page not-found-page">
      <div className="container not-found-inner">
        <span className="not-found-icon" aria-hidden="true">
          <Search size={34} />
        </span>
        <span className="not-found-code">404</span>
        <h1>We couldn&apos;t find that page</h1>
        <p>
          The tool or page you were looking for may have moved. Head back home and pick from all of our PDF tools.
        </p>
        <div className="not-found-actions">
          <Link to="/" className="btn btn-primary btn-lg">
            <ArrowLeft size={18} aria-hidden="true" /> Back to home
          </Link>
          <Link to="/#tools" className="btn btn-outline btn-lg">
            Browse all tools
          </Link>
        </div>
      </div>
    </div>
  );
}
