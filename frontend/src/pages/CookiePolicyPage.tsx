import { Link } from 'react-router-dom';
import { Settings2 } from 'lucide-react';
import { ContentShell, type TocItem } from '../components/ContentShell';
import { useConsent } from '../context/ConsentContext';
import { ADS_CONFIG } from '../lib/ads';
import { SUPPORT_EMAIL } from '../data/seo';

const TOC: TocItem[] = [
  { id: 'what-are-cookies', label: 'What cookies and local storage are' },
  { id: 'current-use', label: 'Our current use at a glance' },
  { id: 'essential', label: 'Essential storage' },
  { id: 'functional', label: 'Functional cookies' },
  { id: 'analytics', label: 'Analytics cookies and storage' },
  { id: 'advertising', label: 'Advertising and Google AdSense' },
  { id: 'third-party', label: 'Third-party cookies' },
  { id: 'consent', label: 'Consent and preferences' },
  { id: 'manage', label: 'Managing or withdrawing consent' },
  { id: 'retention', label: 'How long information stays active' },
  { id: 'contact', label: 'Contact us' },
];

export function CookiePolicyPage() {
  const { openSettings, consent } = useConsent();

  return (
    <ContentShell
      eyebrow="Legal"
      title="Cookie Policy"
      lead={
        ADS_CONFIG.enabled
          ? 'A clear explanation of the cookies and browser storage ILOVEPDFF uses, including consent-gated analytics and Google AdSense advertising.'
          : 'A clear explanation of the cookies and browser storage ILOVEPDFF uses today, how Google AdSense is prepared, and how your consent choices work.'
      }
      updated="21 December 2026"
      breadcrumbs={[
        { label: 'Home', to: '/' },
        { label: 'Cookie Policy' },
      ]}
      toc={TOC}
      asideExtra={
        <div className="aside-card aside-card-consent">
          <span className="toc-title">Your current choice</span>
          <p className="aside-consent-status">
            {consent
              ? `Analytics: ${consent.analytics ? 'On' : 'Off'} · Advertising: ${consent.advertising ? 'On' : 'Off'}`
              : 'No choice saved yet — only essential storage is active.'}
          </p>
          <button type="button" className="btn btn-primary btn-sm btn-block" onClick={openSettings}>
            <Settings2 size={16} aria-hidden="true" /> Cookie Settings
          </button>
        </div>
      }
    >
      <section id="what-are-cookies" className="prose-section">
        <h2>1. What cookies and local storage are</h2>
        <p>
          Cookies are small pieces of data that a website asks your browser to store, and that the browser sends back
          with later requests. Similar technologies include <strong>local storage</strong> and <strong>session storage</strong>,
          which keep information inside your browser without sending it automatically with every request. In this policy
          we use “cookies and similar technologies” to cover all of them.
        </p>
        <p>
          Cookies can be <strong>first-party</strong> (set by the site you are visiting) or <strong>third-party</strong>{' '}
          (set by another service whose content or script is embedded in the page). They can be <strong>session-based</strong>{' '}
          (removed when you close the browser) or <strong>persistent</strong> (kept until they expire or you delete them).
        </p>
      </section>

      <section id="current-use" className="prose-section">
        <h2>2. Our current use at a glance</h2>
        <div className="table-scroll">
          <table className="policy-table">
            <thead>
              <tr>
                <th scope="col">Category</th>
                <th scope="col">Used by ILOVEPDFF today?</th>
                <th scope="col">Details</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">Strictly necessary</th>
                <td>Yes</td>
                <td>Remembers your consent choice in local storage. Always active.</td>
              </tr>
              <tr>
                <th scope="row">Functional</th>
                <td>No</td>
                <td>We do not currently set functional cookies (for example, language or layout preferences).</td>
              </tr>
              <tr>
                <th scope="row">Analytics</th>
                <td>No optional storage</td>
                <td>
                  Live visitor totals (online now, visits today, total visits) use first-party, cookieless counting with
                  no cookies or local storage. No third-party analytics service is active.
                </td>
              </tr>
              <tr>
                <th scope="row">Advertising</th>
                <td>{ADS_CONFIG.enabled ? 'Only with consent' : 'No'}</td>
                <td>
                  {ADS_CONFIG.enabled
                    ? 'Google AdSense, including Auto ads where enabled in the AdSense dashboard, loads only after Advertising consent.'
                    : 'No ads or advertising scripts are loaded. Google AdSense is configured for verification/future use but disabled in this build.'}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          Our application code does not set HTTP cookies and does not create a visitor identifier in local storage for
          analytics. Live visitor counts are cookieless aggregates; see section 5. Cloudflare, which hosts and delivers
          the site, may use strictly necessary security technologies as part of operating its network.
        </p>
      </section>

      <section id="essential" className="prose-section">
        <h2>3. Essential storage</h2>
        <p>
          Essential storage is needed to operate the site and remember your privacy choices. We store your consent
          decision in local storage under the key <code>ILOVEPDFF_consent_v1</code>. It records whether you allowed
          Analytics, whether you allowed Advertising and when you saved the choice.
        </p>
        <p>
          This key does not identify you and is not used for advertising. It stays in your browser until you clear site
          data or it is replaced when you save new settings. Without it, we would have to ask for your consent on every
          page load.
        </p>
      </section>

      <section id="functional" className="prose-section">
        <h2>4. Functional cookies</h2>
        <p>
          Functional cookies remember optional preferences, such as language, theme or layout choices. ILOVEPDFF does not
          currently set any functional cookies. If we add a feature that needs one, we will describe it here and, where
          required, ask for consent before using it.
        </p>
      </section>

      <section id="analytics" className="prose-section">
        <h2>5. Analytics cookies and storage</h2>
        <p>
          We do not currently use Google Analytics, Adobe Analytics or any other third-party analytics service. The home
          page shows <strong>online now</strong>, <strong>visits today</strong> and <strong>total visits</strong> using
          first-party, cookieless counting — it does not rely on cookies or local storage.
        </p>
        <p>Here is exactly how the live counter works for every home-page visitor:</p>
        <ul className="prose-list">
          <li>
            <strong>No browser identifier:</strong> we do not create or read an analytics key in local storage, and we do
            not set a cookie for counting. Older builds stored an <code>ILOVEPDFF_visitor_id</code> value; if one is still
            present, the current site deletes it when it loads.
          </li>
          <li>
            <strong>Heartbeat:</strong> while the home page is visible, the browser sends a small presence request to our
            backend about every 20 seconds.
          </li>
          <li>
            <strong>Temporary server key:</strong> to count a visit only once per 30 minutes, the server combines your IP
            address and browser user-agent with a random secret generated at server start and hashes them with
            HMAC-SHA256. This temporary key exists in memory only — never in our statistics file.
          </li>
          <li>
            <strong>Retention:</strong> “Online now” counts keys seen in the last 50 seconds and is kept in memory only.
            Lifetime and daily visit totals are saved as aggregate numbers without IP addresses, user agents or keys.
          </li>
          <li>
            <strong>Optional Analytics toggle:</strong> the toggle in Cookie Settings is reserved for optional analytics
            storage or third-party analytics scripts if they are added in future. It does not control the cookieless
            counter, and no optional analytics service is loaded today.
          </li>
        </ul>
      </section>

      <section id="advertising" className="prose-section">
        <h2>6. Advertising cookies and Google AdSense</h2>
        {ADS_CONFIG.enabled ? (
          <>
            <p>
              <strong>ILOVEPDFF uses Google AdSense to display ads when you allow Advertising.</strong> This can include
              Auto ads, where Google automatically places ads on eligible pages using the AdSense loader script, as well
              as any manual responsive placements enabled by the site. No AdSense script is loaded until you grant
              Advertising consent; if you reject or withdraw it, the script is removed from the current page and no new
              ads are requested.
            </p>
            <ul className="prose-list">
              <li>
                Google and its partners may set or read third-party cookies and use device identifiers to serve, measure
                and personalise ads, limit how often you see an ad and detect invalid traffic;
              </li>
              <li>
                Google acts as an independent controller for its advertising data, and its use of data is governed by its
                own policies;
              </li>
              <li>
                Auto ads may place ads on informational pages such as the home page, blog and guides. We do not place
                manual ad units on tool pages, and Auto ads settings should exclude <code>/tool/</code> pages so ads stay
                away from upload, download, merge and conversion controls.
              </li>
            </ul>
            <p>
              Withdrawing Advertising consent removes the AdSense script and visible ad slots on the current page. Ads
              already displayed before withdrawal remain subject to Google’s independent logging, so reload the page and
              clear Google cookies in your browser if you want to ensure all ad content is gone.
            </p>
          </>
        ) : (
          <>
            <p>
              <strong>ILOVEPDFF does not display advertisements and does not load Google AdSense today.</strong> A real
              publisher ID belonging to ILOVEPDFF’s AdSense account is configured for verification and future use, and{' '}
              <code>ads.txt</code> authorises Google as a seller, but ad loading is disabled in the current build. No
              advertising script is requested from Google.
            </p>
            <p>
              If ads are enabled after approval, the following will apply: the AdSense loader script (the same script
              used for Auto ads and manual units) will load only after you grant Advertising consent; Google and its
              partners may set or read third-party cookies and use device identifiers to serve, measure and personalise
              ads, limit frequency and detect invalid traffic; and Auto ads placement will exclude <code>/tool/</code>{' '}
              pages so ads stay away from upload, download, merge and conversion controls. We will update this Cookie
              Policy and our Privacy Policy when advertising goes live. Until then, the Advertising toggle records your
              preference in advance but loads nothing.
            </p>
          </>
        )}
        <p>
          For details of Google’s practices, see{' '}
          <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer">
            How Google uses data from sites that use its services
          </a>{' '}
          and{' '}
          <a href="https://policies.google.com/technologies/cookies" target="_blank" rel="noopener noreferrer">
            Google’s cookie information
          </a>
          .
        </p>
      </section>

      <section id="third-party" className="prose-section">
        <h2>7. Third-party cookies</h2>
        <p>
          Third-party cookies are set by services other than ILOVEPDFF. The third parties that may interact with your
          browser in the current setup are:
        </p>
        <ul className="prose-list">
          <li>
            <strong>Cloudflare:</strong> may use strictly necessary security or load-balancing cookies or similar
            technologies when delivering the site and routing requests. These are controlled by Cloudflare and described
            in Cloudflare’s own cookie and privacy policies.
          </li>
          <li>
            <strong>Google AdSense:</strong> {ADS_CONFIG.enabled ? 'loaded only after Advertising consent is granted.' : 'not loaded today; configured for future use and would load only after Advertising consent is granted.'}
          </li>
        </ul>
        <p>
          We do not embed social media pixels, session-recording tools, heatmaps or other third-party trackers. Our
          support email is handled by Gmail when you choose to email us, but email is not a website cookie.
        </p>
      </section>

      <section id="consent" className="prose-section">
        <h2>8. Cookie consent and preferences</h2>
        <p>
          On your first visit, a banner offers three choices: <strong>Accept All</strong>, <strong>Reject Non-Essential</strong>{' '}
          and <strong>Cookie Settings</strong>. No optional analytics or advertising script or storage is activated before
          you make a choice. The cookieless live visitor counter runs without optional storage and is not affected by
          these choices.
        </p>
        <ul className="prose-list">
          <li>
            <strong>Accept All:</strong> allows optional Analytics and Advertising for features that are enabled.
            Advertising still loads nothing until ads are enabled; no third-party analytics service is active today.
          </li>
          <li>
            <strong>Reject Non-Essential:</strong> keeps optional Analytics and Advertising off. Only the essential
            consent record is stored; live visitor totals still work because they are cookieless.
          </li>
          <li>
            <strong>Cookie Settings:</strong> lets you turn optional Analytics and Advertising on or off separately and
            save your choices. You can reopen it at any time from the footer or the button on this page.
          </li>
        </ul>
        <div className="cookie-policy-action">
          <div>
            <strong>Manage your preferences</strong>
            <span>Change or withdraw your choice whenever you like.</span>
          </div>
          <button type="button" className="btn btn-primary btn-sm" onClick={openSettings}>
            <Settings2 size={16} aria-hidden="true" /> Open Cookie Settings
          </button>
        </div>
        <p>
          We aim to honour consent requirements reflected in applicable laws, including the GDPR/ePrivacy rules where
          they apply to you and India’s Digital Personal Data Protection Act, 2023. This policy describes our practices;
          it is not a claim of formal certification.
        </p>
      </section>

      <section id="manage" className="prose-section">
        <h2>9. How to manage or withdraw consent</h2>
        <ul className="prose-list">
          <li>
            <strong>On this site:</strong> open Cookie Settings and toggle optional Analytics or Advertising off, then
            choose <strong>Save choices</strong>. This stops any optional analytics or advertising feature you have
            enabled; it does not switch off the cookieless aggregate counter, which uses no cookies or device storage.
            To object to that aggregate measurement, contact us using the details below.
          </li>
          <li>
            <strong>In your browser:</strong> clear site data or block storage for <code>ilovepdff.pages.dev</code>. If
            you block all storage, the consent banner cannot remember your choice and may appear again.
          </li>
          <li>
            <strong>Third-party controls:</strong> if advertising is enabled in future, you can manage personalised ads
            through Google Ads Settings and your browser’s cookie controls.
          </li>
        </ul>
        <p>
          Withdrawing consent does not affect the lawfulness of processing carried out before withdrawal, and does not
          undo file processing you already requested. See our <Link to="/privacy-policy">Privacy Policy</Link> for how to
          exercise other rights.
        </p>
      </section>

      <section id="retention" className="prose-section">
        <h2>10. How long information stays active</h2>
        <div className="table-scroll">
          <table className="policy-table">
            <thead>
              <tr>
                <th scope="col">Name / technology</th>
                <th scope="col">Category</th>
                <th scope="col">Purpose</th>
                <th scope="col">Typical lifetime</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">
                  <code>ILOVEPDFF_consent_v1</code> (local storage)
                </th>
                <td>Strictly necessary</td>
                <td>Stores your consent choices and timestamp.</td>
                <td>Until you clear site data or save a new choice.</td>
              </tr>
              <tr>
                <th scope="row">Live visitor counter (server memory; no cookie or local storage)</th>
                <td>Cookieless aggregate</td>
                <td>
                  Temporary HMAC key derived from IP address, user-agent and a per-process random secret to count online
                  visitors and de-duplicate visits. Not used for advertising or cross-site tracking.
                </td>
                <td>
                  “Online now” expires after about 50 seconds; de-duplication key kept in memory for at most about 30
                  minutes. No raw IP, user-agent or key is written to the statistics file.
                </td>
              </tr>
              <tr>
                <th scope="row">Aggregate visit totals (disk)</th>
                <td>Cookieless aggregate</td>
                <td>Lifetime total and per-day visit counts.</td>
                <td>Lifetime total kept until reset; daily history capped at 400 days.</td>
              </tr>
              <tr>
                <th scope="row">Cloudflare security cookies (if set)</th>
                <td>Strictly necessary</td>
                <td>Security and network delivery.</td>
                <td>Controlled by Cloudflare; usually short-lived.</td>
              </tr>
              <tr>
                <th scope="row">Google advertising cookies (AdSense)</th>
                <td>Advertising (opt-in)</td>
                <td>Serving, measuring and personalising ads when AdSense is enabled.</td>
                <td>
                  {ADS_CONFIG.enabled
                    ? 'Set and controlled by Google only after Advertising consent.'
                    : 'Inactive while ads are disabled; set and controlled by Google if ads are enabled.'}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          Session-based items disappear when you close your browser. Third-party cookies are governed by the relevant
          provider’s settings and policies, so we cannot specify or change their exact lifetimes.
        </p>
      </section>

      <section id="contact" className="prose-section">
        <h2>11. Contact us</h2>
        <p>
          If you have a question about this Cookie Policy or how your choices are handled, email{' '}
          <a href={`mailto:${SUPPORT_EMAIL}?subject=Cookie%20Policy%20question`}>{SUPPORT_EMAIL}</a>. For more
          information about personal data, read our <Link to="/privacy-policy">Privacy Policy</Link>.
        </p>
      </section>
    </ContentShell>
  );
}
