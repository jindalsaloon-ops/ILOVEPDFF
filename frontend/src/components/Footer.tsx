import { Link } from 'react-router-dom';
import { useSite } from '../context/SiteContext';
import { Logo } from './Logo';
import { cx } from '../lib/format';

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

export function Footer() {
  const { health, healthChecked, config } = useSite();
  const engineUp = health?.engine?.status === 'up';
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <Logo onDark />
            <p className="footer-tagline">
              Every PDF tool you need, in one private place. No signup, no watermarks and no third-party uploads.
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

        <div className="footer-bottom">
          <span>
            © {year} {config.siteName}. All rights reserved.
          </span>
          <span>
            {config.siteName} · Independent interface, not affiliated with iLovePDF.
          </span>
        </div>
      </div>
    </footer>
  );
}
