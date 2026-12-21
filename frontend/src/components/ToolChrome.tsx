import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  ChevronRight,
  CircleAlert,
  CloudOff,
  LoaderCircle,
  Lock,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import type { CSSProperties } from 'react';
import { CATEGORY_BY_ID, type ToolMeta } from '../data/tools';
import { cx } from '../lib/format';
import { Callout } from './ui';

export function ToolHeader({ tool }: { tool: ToolMeta }) {
  const category = CATEGORY_BY_ID[tool.category];
  const Icon = tool.icon;
  const style = { '--accent': category.color, '--soft': category.soft } as CSSProperties;

  return (
    <div className="tool-header">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <ChevronRight size={14} aria-hidden="true" />
        <Link to="/#tools">All tools</Link>
        <ChevronRight size={14} aria-hidden="true" />
        <span aria-current="page">{tool.name}</span>
      </nav>

      <div className="tool-title-row">
        <span className="tool-hero-icon" style={style} aria-hidden="true">
          <Icon size={30} strokeWidth={2} />
        </span>
        <div className="tool-title-copy">
          <span className="tool-eyebrow" style={{ color: category.color }}>
            {category.name}
          </span>
          <h1>{tool.name}</h1>
          <p>{tool.description}</p>
        </div>
      </div>
    </div>
  );
}

interface ToolAsideProps {
  tool: ToolMeta;
  actionLabel: string;
  onSubmit: () => void;
  disabled?: boolean;
  processing?: boolean;
  error?: string | null;
  children?: ReactNode;
}

export function ToolAside({ tool, actionLabel, onSubmit, disabled, processing, error, children }: ToolAsideProps) {
  return (
    <aside className="tool-aside" aria-label="Actions and privacy information">
      <div className="action-card">
        {children}
        {error ? (
          <Callout tone="error" className="action-error">
            {error}
          </Callout>
        ) : null}
        <button
          type="button"
          className="btn btn-primary btn-lg btn-block"
          disabled={disabled || processing}
          onClick={onSubmit}
        >
          {processing ? (
            <>
              <LoaderCircle size={19} className="spin" aria-hidden="true" /> Processing…
            </>
          ) : (
            <>
              {actionLabel} <ArrowRight size={18} aria-hidden="true" />
            </>
          )}
        </button>
        <p className="action-privacy">
          <ShieldCheck size={15} aria-hidden="true" />{' '}
          {tool.inBrowser
            ? 'Your file stays in this browser — nothing is uploaded.'
            : 'Uploads are processed temporarily and removed from our app’s temporary storage after processing.'}
        </p>
      </div>

      <div className="trust-card">
        <h3>Private by design</h3>
        <ul className="trust-list">
          <li>
            <span className="trust-icon">
              <Lock size={16} aria-hidden="true" />
            </span>
            <div>
              <strong>{tool.inBrowser ? 'Runs in your browser' : 'Our own PDF engine'}</strong>
              <span>
                {tool.inBrowser
                  ? 'PDF and signature never leave your device.'
                  : 'Processed by our own engine, not a third-party conversion service.'}
              </span>
            </div>
          </li>
          <li>
            <span className="trust-icon">
              <Zap size={16} aria-hidden="true" />
            </span>
            <div>
              <strong>No signup, no watermarks</strong>
              <span>Just pick a tool and get the job done.</span>
            </div>
          </li>
          <li>
            <span className="trust-icon">
              <CloudOff size={16} aria-hidden="true" />
            </span>
            <div>
              <strong>{tool.inBrowser ? 'Nothing uploaded' : 'No file library'}</strong>
              <span>
                {tool.inBrowser
                  ? 'Your original PDF is never sent to a server.'
                  : 'Temporary uploads; downloads stay in your browser tab.'}
              </span>
            </div>
          </li>
        </ul>
        <Link to="/privacy-policy" className="trust-link">
          How we handle files <ArrowRight size={14} aria-hidden="true" />
        </Link>
      </div>
    </aside>
  );
}

export function StepHeading({
  step,
  title,
  helper,
  icon,
}: {
  step: number;
  title: string;
  helper?: string;
  icon?: ReactNode;
}) {
  return (
    <div className="step-head">
      <span className="step-number" aria-hidden="true">
        {step}
      </span>
      <div className="step-head-copy">
        <h2>{title}</h2>
        {helper ? <p>{helper}</p> : null}
      </div>
      {icon ? <span className="step-head-icon">{icon}</span> : null}
    </div>
  );
}

export function BackToTools() {
  return (
    <Link to="/#tools" className="back-link">
      <ArrowLeft size={16} aria-hidden="true" /> Back to all tools
    </Link>
  );
}

export function ErrorBanner({ message }: { message: string }) {
  return (
    <div className="error-banner" role="alert">
      <CircleAlert size={18} aria-hidden="true" />
      <span>{message}</span>
    </div>
  );
}

export function cxBtn(...classes: Array<string | false | null | undefined>) {
  return cx(...classes);
}
