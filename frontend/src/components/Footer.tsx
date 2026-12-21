import { Link } from 'react-router-dom';
import { Cookie, Mail } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { useConsent } from '../context/ConsentContext';
import { Logo } from './Logo';
import { cx } from '../lib/format';
import { SUPPORT_EMAIL } from '../data/seo';

const COLUMNS: Array<{ title: string; links: Array<{ label: string; to: string }> }> = [
  {
    title: 'Popular tools',
    links: [
      { label: 'Merge PDF', to: '/tool/merge-pdf' },
      { label: 'Split PDF', to: '/tool/split-pdf' },
      { label: 'Compress PDF', to: '/tool/compress-pdf' },
      { label: 'PDF to Word', to: '/tool/pdf-to-word' },
      { label: 'JPG to PDF', to: '/tool/jpg-to-pdf' },
    ],
  },
  {
    title: 'Convert',
    links: [
      { label: 'PDF to JPG', to: '/tool/pdf-to-jpg' },
      { label: 'Word to PDF', to: '/tool/word-to-pdf' },
      { label: 'Excel to PDF', to: '/tool/excel-to-pdf' },
      { label: 'PowerPoint to PDF', to: '/tool/powerpoint-to-pdf' },
      { label: 'HTML to PDF', to: '/tool/html-to-pdf' },
    ],
  },
  {
    title: 'Edit & secure',
    links: [
      { label: 'Sign PDF', to: '/tool/sign-pdf' },
      { label: 'Watermark PDF', to: '/tool/watermark-pdf' },
      { label: 'Protect PDF', to: '/tool/protect-pdf' },
      { label: 'Unlock PDF', to: '/tool/unlock-pdf' },
      { label: 'OCR PDF', to: '/tool/ocr-pdf' },
    ],
  },
];

const COMPANY_LINKS = [
  { label: 'About Us', to: '/about' },
  { label: 'Contact Us', to: '/contact' },
  { label: 'Blog', to: '/blog' },
];

const LEGAL_LINKS = [
  { label: 'Privacy Policy', to: '/privacy-policy' },
  { label: 'Terms & Conditions', to: '/terms-and-conditions' },
  { label: 'Disclaimer', to: '/disclaimer' },
  { label: 'Cookie Policy', to: '/cookie-policy' },
];

export function Footer() {
  const { health, healthChecked, config } = useSite();
  const { openSettings } = useConsent();
  const engineUp = health?.engine?.status === 'up';
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <Logo onDark />
            <p className="footer-tagline">
              Free, independent PDF tools for everyday document tasks. No signup and no file library — just the tools
              you need, when you need them.
            </p>
            <div className={cx('engine-pill', engineUp ? 'is-up' : healthChecked ? 'is-down' : 'is-checking')}>
              <span className="engine-dot" aria-hidden="true" />
              {engineUp ? (
                <span>All tools online</span>
              ) : healthChecked ? (
                <span>Service temporarily unavailable — please try again shortly</span>
              ) : (
                <span>Checking service…</span>
              )}
            </div>
          </div>

          {COLUMNS.map((column) => (
            <div className="footer-col" key={column.title}>
              <h3>{column.title}</h3>
              <ul>
                {column.links.map((link) => (
                  <li key={link.label}>
                    <Link to={link.to}>{link.label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="footer-secondary">
          <div className="footer-col">
            <h3>Company</h3>
            <ul>
              {COMPANY_LINKS.map((link) => (
                <li key={link.label}>
                  <Link to={link.to}>{link.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="footer-col">
            <h3>Legal</h3>
            <ul>
              {LEGAL_LINKS.map((link) => (
                <li key={link.label}>
                  <Link to={link.to}>{link.label}</Link>
                </li>
              ))}
              <li>
                <button type="button" className="footer-link-button" onClick={openSettings}>
                  <Cookie size={14} aria-hidden="true" /> Cookie Settings
                </button>
              </li>
            </ul>
          </div>

          <div className="footer-col footer-support">
            <h3>Support</h3>
            <p>Questions about a tool, a bug or privacy? Email us and we will get back to you.</p>
            <a className="footer-email" href={`mailto:${SUPPORT_EMAIL}`}>
              <Mail size={16} aria-hidden="true" /> {SUPPORT_EMAIL}
            </a>
            <Link to="/contact" className="footer-support-link">
              Contact support →
            </Link>
          </div>
        </div>

        <div className="footer-bottom">
          <span>
            © {year} {config.siteName}. All rights reserved.
          </span>
          <span>
            Independent PDF toolkit — not affiliated with Adobe, iLovePDF, Microsoft or Google.
          </span>
        </div>
      </div>
    </footer>
  );
}
