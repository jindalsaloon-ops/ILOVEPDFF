import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bug,
  Check,
  Clock,
  Globe,
  Lightbulb,
  Mail,
  MessageCircle,
  ShieldCheck,
  TriangleAlert,
} from 'lucide-react';
import { Breadcrumbs, PageHero } from '../components/ContentShell';
import { SUPPORT_EMAIL } from '../data/seo';

const BUG_BODY = [
  'Hello ILOVEPDFF team,',
  '',
  'I found a problem with a tool.',
  '',
  'Tool: ',
  'What I did (steps): ',
  'What I expected: ',
  'What happened instead: ',
  'Error message (if any): ',
  'Browser and device: ',
  '',
  'I have attached a screenshot or a non-sensitive sample file if helpful.',
  '',
  'Thanks!',
].join('\n');

const SUPPORT_BODY = [
  'Hello ILOVEPDFF team,',
  '',
  'I need help with: ',
  'Tool I was using: ',
  'What I have tried so far: ',
  '',
  'Thanks!',
].join('\n');

const FEEDBACK_BODY = [
  'Hello ILOVEPDFF team,',
  '',
  'My feedback or idea: ',
  '',
  'Thanks!',
].join('\n');

const mailto = (subject: string, body?: string) =>
  `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(subject)}${body ? `&body=${encodeURIComponent(body)}` : ''}`;

export function ContactPage() {
  return (
    <div className="content-page contact-page">
      <div className="container">
        <Breadcrumbs
          items={[
            { label: 'Home', to: '/' },
            { label: 'Contact Us' },
          ]}
        />

        <PageHero
          eyebrow="Contact Us"
          title="Contact ILOVEPDFF"
          lead="We’re here to help. Found a bug, stuck on a file or have an idea for a tool? Email us and we’ll get back to you. There is no phone line or live chat — email is the fastest way to reach support."
        />

        <div className="contact-layout">
          <div className="contact-main">
            <section className="contact-email-card">
              <span className="contact-email-icon" aria-hidden="true">
                <Mail size={24} />
              </span>
              <div className="contact-email-copy">
                <span className="section-eyebrow">Support email</span>
                <a className="contact-email-address" href={`mailto:${SUPPORT_EMAIL}`}>
                  {SUPPORT_EMAIL}
                </a>
                <p>Click the address to open your email app, or use one of the quick email links below.</p>
              </div>
              <a className="btn btn-primary" href={`mailto:${SUPPORT_EMAIL}`}>
                <Mail size={17} aria-hidden="true" /> Email support
              </a>
            </section>

            <section className="contact-options" aria-label="Ways to contact support">
              <div className="content-card contact-option">
                <span className="contact-option-icon contact-icon-bug" aria-hidden="true">
                  <Bug size={20} />
                </span>
                <div>
                  <h2>Report a bug</h2>
                  <p>
                    Tell us which tool you used and what went wrong. Include the steps you took, the error message you
                    saw, your browser and device, and a screenshot if possible.
                  </p>
                  <a
                    className="btn btn-outline btn-sm"
                    href={mailto('Bug report — ILOVEPDFF', BUG_BODY)}
                  >
                    Start a bug report <ArrowRight size={15} aria-hidden="true" />
                  </a>
                </div>
              </div>

              <div className="content-card contact-option">
                <span className="contact-option-icon contact-icon-help" aria-hidden="true">
                  <MessageCircle size={20} />
                </span>
                <div>
                  <h2>Get help with a file</h2>
                  <p>
                    Not sure which tool or setting to use? Describe what you are trying to do and what the file is like
                    (for example, a scanned PDF or a 30-page report). Do not attach the original if it is confidential.
                  </p>
                  <a
                    className="btn btn-outline btn-sm"
                    href={mailto('Support request — ILOVEPDFF', SUPPORT_BODY)}
                  >
                    Ask for help <ArrowRight size={15} aria-hidden="true" />
                  </a>
                </div>
              </div>

              <div className="content-card contact-option">
                <span className="contact-option-icon contact-icon-idea" aria-hidden="true">
                  <Lightbulb size={20} />
                </span>
                <div>
                  <h2>Share feedback or an idea</h2>
                  <p>
                    We welcome suggestions for new tools, clearer wording or improvements to the site. Tell us what you
                    were trying to do and how the experience could be better.
                  </p>
                  <a
                    className="btn btn-outline btn-sm"
                    href={mailto('Feedback — ILOVEPDFF', FEEDBACK_BODY)}
                  >
                    Send feedback <ArrowRight size={15} aria-hidden="true" />
                  </a>
                </div>
              </div>

              <div className="content-card contact-option">
                <span className="contact-option-icon contact-icon-privacy" aria-hidden="true">
                  <ShieldCheck size={20} />
                </span>
                <div>
                  <h2>Privacy and data requests</h2>
                  <p>
                    For questions about uploaded files, visitor statistics, cookies or your privacy rights, email us with
                    the subject “Privacy request”. See our{' '}
                    <Link to="/privacy-policy">Privacy Policy</Link> for what to expect.
                  </p>
                  <a
                    className="btn btn-outline btn-sm"
                    href={mailto('Privacy request — ILOVEPDFF')}
                  >
                    Contact about privacy <ArrowRight size={15} aria-hidden="true" />
                  </a>
                </div>
              </div>
            </section>

            <section className="content-card contact-guide">
              <h2>How to write a message that gets a quick answer</h2>
              <div className="contact-guide-grid">
                <div>
                  <h3>
                    <Check size={17} aria-hidden="true" /> Please include
                  </h3>
                  <ul className="prose-list">
                    <li>the tool name or page address;</li>
                    <li>what you expected and what happened;</li>
                    <li>the exact error message, if one appeared;</li>
                    <li>your browser, device and operating system;</li>
                    <li>a screenshot or a harmless sample file, if useful.</li>
                  </ul>
                </div>
                <div>
                  <h3>
                    <TriangleAlert size={17} aria-hidden="true" /> Please do not send
                  </h3>
                  <ul className="prose-list">
                    <li>PDF passwords or account passwords;</li>
                    <li>passport, bank or medical documents unless essential;</li>
                    <li>large files when a small sample shows the same issue.</li>
                  </ul>
                </div>
              </div>
              <p className="contact-guide-note">
                ILOVEPDFF does not have a contact form because there is no message-submission system on this site. Email
                is the genuine support channel, so nothing gets lost in a form that cannot send.
              </p>
            </section>
          </div>

          <aside className="contact-aside">
            <div className="content-card contact-aside-card">
              <span className="toc-title">Support details</span>
              <ul className="contact-facts">
                <li>
                  <Mail size={17} aria-hidden="true" />
                  <div>
                    <strong>Email</strong>
                    <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>
                  </div>
                </li>
                <li>
                  <Clock size={17} aria-hidden="true" />
                  <div>
                    <strong>Response time</strong>
                    <span>We aim to reply as soon as reasonably possible. It is an independent project, so busy periods may take a few days.</span>
                  </div>
                </li>
                <li>
                  <Globe size={17} aria-hidden="true" />
                  <div>
                    <strong>Language</strong>
                    <span>Please write in English or Hindi.</span>
                  </div>
                </li>
              </ul>
            </div>

            <div className="content-card contact-aside-card contact-aside-links">
              <span className="toc-title">Before you write</span>
              <Link to="/blog">PDF guides and tutorials <ArrowRight size={14} aria-hidden="true" /></Link>
              <Link to="/cookie-policy">Cookie Policy &amp; settings <ArrowRight size={14} aria-hidden="true" /></Link>
              <Link to="/disclaimer">Disclaimer <ArrowRight size={14} aria-hidden="true" /></Link>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
