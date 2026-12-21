import { Link } from 'react-router-dom';
import { ContentShell, type TocItem } from '../components/ContentShell';
import { ADS_CONFIG } from '../lib/ads';
import { SUPPORT_EMAIL } from '../data/seo';

const TOC: TocItem[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'information', label: 'Information we collect' },
  { id: 'files', label: 'How uploaded PDFs are processed' },
  { id: 'retention', label: 'Storage and deletion' },
  { id: 'cookies', label: 'Cookies and similar technologies' },
  { id: 'analytics', label: 'Visitor statistics and analytics' },
  { id: 'advertising', label: 'Google AdSense and advertising' },
  { id: 'security', label: 'Data security' },
  { id: 'third-parties', label: 'Third-party services' },
  { id: 'rights', label: 'Your privacy rights' },
  { id: 'children', label: "Children's privacy" },
  { id: 'changes', label: 'Changes to this policy' },
  { id: 'contact', label: 'Contact us' },
];

export function PrivacyPolicyPage() {
  return (
    <ContentShell
      eyebrow="Legal"
      title="Privacy Policy"
      lead="What ILOVEPDFF collects, how uploaded PDFs are handled, and the choices you have over analytics and advertising."
      updated="21 December 2026"
      breadcrumbs={[
        { label: 'Home', to: '/' },
        { label: 'Privacy Policy' },
      ]}
      toc={TOC}
    >
      <section id="overview" className="prose-section">
        <h2>1. Overview</h2>
        <p>
          This Privacy Policy explains how ILOVEPDFF (“ILOVEPDFF”, “we”, “us” or “our”) handles information when you
          visit <strong>https://ilovepdff.pages.dev</strong> and use its PDF tools. ILOVEPDFF is an independent website
          run by its owner. You can reach us about any privacy question at{' '}
          <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>.
        </p>
        <p>
          We have written this policy to describe how the service actually works. It is not a claim that we hold any
          certification, that our practices satisfy every law in every country, or that uploaded files are impossible to
          recover after deletion. Where our practices have limits, we say so.
        </p>
        <p>
          By using ILOVEPDFF, you acknowledge the practices described here and in our{' '}
          <Link to="/terms-and-conditions">Terms &amp; Conditions</Link> and <Link to="/cookie-policy">Cookie Policy</Link>.
        </p>
      </section>

      <section id="information" className="prose-section">
        <h2>2. Information we collect</h2>
        <h3>No account required</h3>
        <p>
          ILOVEPDFF does not offer user accounts and does not ask for your name, postal address, phone number or date of
          birth. You do not need to sign in or provide an email address to use any PDF tool.
        </p>

        <h3>Files and options you submit to server-side tools</h3>
        <p>
          Twenty-four of our twenty-five tools run on our backend. When you use one of them, the files you select and the
          options you enter are sent to our server so the tool can run. Depending on the tool, this can include:
        </p>
        <ul className="prose-list">
          <li>the document or image you upload, its filename, format and size;</li>
          <li>processing choices such as page ranges, rotation angle, output format, watermark text, compression level or page numbers;</li>
          <li>
            a PDF password you enter for <Link to="/tool/protect-pdf">Protect PDF</Link> or{' '}
            <Link to="/tool/unlock-pdf">Unlock PDF</Link>, which is used only to carry out that request. Our application
            logs are not designed to record passwords, but the password is transmitted with the request like the rest of
            the form.
          </li>
        </ul>

        <h3>Sign PDF stays in your browser</h3>
        <p>
          <Link to="/tool/sign-pdf">Sign PDF</Link> runs entirely in your browser. The PDF, your signature and the
          finished signed file are not uploaded to our server. They remain on your device unless you choose to share the
          downloaded file.
        </p>

        <h3>Technical and security information</h3>
        <p>
          Like most websites, requests pass through Cloudflare, our hosting and network provider, and reach our backend.
          Technical information such as your IP address, browser and device details, request headers, timestamps and
          requested URLs may be processed to deliver the site, keep it secure, prevent abuse and enforce rate limits.
          Our backend keeps IP-based rate-limit counters in memory only; they expire automatically and are not written
          to the statistics file.
        </p>

        <h3>Operational logs</h3>
        <p>
          Our backend records operational events for each processing request — such as the tool used, whether it
          succeeded, timing, input and output byte counts, status or error codes, and timestamps. These logs are used for
          debugging, capacity planning and abuse prevention. They are not intended to contain your document contents or
          passwords.
        </p>

        <h3>Visitor statistics</h3>
        <p>
          The home page uses first-party, cookieless aggregate counting to show online now, visits today and total
          visits. No cookie or browser-stored visitor identifier is created for this. The technical details and
          retention limits are explained in section 6 below and in our <Link to="/cookie-policy">Cookie Policy</Link>.
        </p>

        <h3>Messages you send us</h3>
        <p>
          If you email support, we receive your email address, your message and any attachments you choose to send. We
          use that information only to respond to your enquiry and keep necessary support records. Our support inbox is
          provided by Google (Gmail), so those emails are also handled under Google’s terms and privacy policy.
        </p>
      </section>

      <section id="files" className="prose-section">
        <h2>3. How uploaded PDFs are processed</h2>
        <p>
          When you use a server-side tool, your browser sends the file over HTTPS to ILOVEPDFF. Cloudflare Pages serves
          the website and routes requests under <code>/api/</code> through a Cloudflare tunnel to our backend, which runs
          on a computer controlled by the site operator. The backend validates the file type, size and options, writes a
          temporary copy in its working directory, and passes the file to a self-hosted PDF processing engine running on
          a private container network on the same machine. The result is streamed directly back to your browser.
        </p>
        <ul className="prose-list">
          <li>We do not send your files to third-party PDF conversion, OCR or storage services.</li>
          <li>We do not use uploaded documents to train machine-learning models, build profiles, or sell or rent data.</li>
          <li>We do not publish, share or inspect your documents for any purpose other than running the requested tool, maintaining security and fixing faults.</li>
          <li>Traffic passes through Cloudflare’s network, so Cloudflare necessarily handles the connection and may process technical metadata under its own policies.</li>
        </ul>
      </section>

      <section id="retention" className="prose-section">
        <h2>4. Storage and deletion</h2>
        <p>
          <strong>We do not keep a document library.</strong> Finished results are sent straight to your browser and are
          not stored by ILOVEPDFF after the response is delivered. The download link in the tool page exists only in your
          browser tab and disappears when you close or refresh it.
        </p>
        <p>
          Temporary upload copies written by our backend are deleted after the request finishes, whether processing
          succeeds or fails. As a safety net for crashes or interrupted requests, a cleanup job runs every 30 minutes and
          removes leftover temporary upload files that are more than two hours old.
        </p>
        <div className="callout callout-warning">
          <div className="callout-body">
            <strong>What we do not promise:</strong> these are reasonable technical measures, not a guarantee of
            forensic erasure. Copies of data can briefly exist in memory, temporary working files used by the processing
            engine, crash dumps, system backups or network buffers. We do not claim end-to-end encryption or encryption
            at rest for temporary processing storage. If a document is too sensitive to risk temporary processing on a
            remote server, please use an offline desktop tool instead.
          </div>
        </div>
      </section>

      <section id="cookies" className="prose-section">
        <h2>5. Cookies and similar technologies</h2>
        <p>
          Our application code does not set HTTP cookies. We use browser local storage only to remember your consent
          choice (strictly necessary). Live visitor totals are cookieless and do not use cookies or browser-stored
          identifiers. Cloudflare may use strictly necessary security or load-balancing technologies when delivering the
          site.
        </p>
        <p>
          Optional analytics and advertising scripts are not activated before you give the matching consent, and no
          third-party analytics or advertising script is loaded today. For the full breakdown, retention periods and
          withdrawal instructions, see our <Link to="/cookie-policy">Cookie Policy</Link>.
        </p>
      </section>

      <section id="analytics" className="prose-section">
        <h2>6. Visitor statistics and analytics</h2>
        <p>
          <strong>We do not currently use Google Analytics or any third-party analytics service.</strong> The home page
          shows first-party, cookieless aggregate counters for online now, visits today and total visits:
        </p>
        <ul className="prose-list">
          <li>
            <strong>How counting works:</strong> while the home page is visible, your browser sends a small heartbeat to
            our backend about every 20 seconds. To avoid counting every refresh as a new visit, the server derives a
            temporary in-memory key using a one-way keyed hash (HMAC-SHA256) of your IP address and browser user-agent,
            combined with a random secret generated when the server starts.
          </li>
          <li>
            <strong>What is kept:</strong> the temporary key exists only in server memory — for about 50 seconds for
            “online now” and at most 30 minutes for visit de-duplication. We do not write IP addresses, user agents or the
            temporary key to the statistics file; only aggregate lifetime and daily counts are saved.
          </li>
          <li>
            <strong>No cookies or browser identifier:</strong> this counting does not set a cookie, read or write local
            storage, or create a persistent visitor ID. It runs for all home-page visitors so live totals are visible
            and accurate without requiring an optional consent click.
          </li>
          <li>
            <strong>What we use it for:</strong> only to display aggregate site activity and understand overall traffic.
            We do not use it for advertising profiles, cross-site tracking or automated decisions. Depending on your
            jurisdiction, we treat this as operational measurement of aggregate traffic based on legitimate interests;
            you may object using the contact details below.
          </li>
          <li>
            <strong>Optional analytics consent:</strong> the Analytics toggle in Cookie Settings is reserved for optional
            analytics storage or third-party analytics scripts if we add them in future. No such service is active
            today, so the toggle currently loads nothing. If we add one, we will update this policy and load it only
            after obtaining any consent required by applicable law.
          </li>
        </ul>
      </section>

      <section id="advertising" className="prose-section">
        <h2>7. Google AdSense and third-party advertising</h2>
        {ADS_CONFIG.enabled ? (
          <>
            <p>
              <strong>ILOVEPDFF uses Google AdSense to display ads when you grant Advertising consent.</strong> The
              AdSense loader script — the same script used for Auto ads and manual ad units — is requested only after
              you allow Advertising. If you reject or withdraw Advertising consent, no ad script is loaded on that page
              and no ads are requested.
            </p>
            <p>
              Google and its partners may use cookies and similar identifiers to serve, measure and personalise ads,
              limit how often you see an ad and detect invalid traffic. Google acts as an independent controller for its
              advertising data. We do not place manual ad units on tool pages; when Auto ads are used, we exclude{' '}
              <code>/tool/</code> pages (our PDF tool pages) in the AdSense settings so ads stay away from upload,
              download, merge and conversion controls. Ads may appear on the home page, blog, guides and other
              informational pages.
            </p>
            <p>
              You can change or withdraw Advertising consent at any time in Cookie Settings. Withdrawing consent removes
              the AdSense script and visible ad slots on the current page; reload the page and clear Google cookies in
              your browser if you want to ensure all ad content is gone. Ads already displayed before withdrawal remain
              subject to Google’s independent logging.
            </p>
          </>
        ) : (
          <>
            <p>
              <strong>ILOVEPDFF does not currently display ads and does not load Google AdSense.</strong> A publisher ID
              belonging to ILOVEPDFF’s AdSense account is configured in the site code and in <code>ads.txt</code> for
              verification and future use, but ad loading is disabled in the current build. No advertising script is
              requested from Google.
            </p>
            <p>
              If advertising is enabled after approval, we will update this policy and load the AdSense script only
              after you grant Advertising consent. No manual ad units are placed on tool pages, and any Auto ads setup
              will exclude <code>/tool/</code> pages so ads stay away from upload, download, merge and conversion
              controls. You will be able to change your choice at any time in Cookie Settings. Until then, the
              Advertising toggle records your preference in advance but loads nothing.
            </p>
          </>
        )}
        <p>
          For more information about how Google uses data when you use partner sites, see{' '}
          <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer">
            Google’s partner sites policy
          </a>{' '}
          and{' '}
          <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">
            Google’s Privacy Policy
          </a>
          .
        </p>
      </section>

      <section id="security" className="prose-section">
        <h2>8. Data security</h2>
        <p>We use reasonable technical and organisational measures to protect the service, including:</p>
        <ul className="prose-list">
          <li>HTTPS/TLS for connections between your browser, Cloudflare and our backend tunnel;</li>
          <li>keeping the backend bound to the local machine and not publishing the PDF engine directly to the internet;</li>
          <li>file type, size and option validation, per-IP rate limits, concurrency limits and a queue cap to reduce abuse;</li>
          <li>limiting administrative access to the site operator.</li>
        </ul>
        <p>
          No website, network or storage system is completely secure. We cannot guarantee that data will never be
          intercepted, lost or accessed without authorisation, and we do not claim end-to-end encryption or encryption at
          rest. Please avoid uploading documents you would not be comfortable sending through an online service, and do
          not reuse important passwords for PDF protection.
        </p>
      </section>

      <section id="third-parties" className="prose-section">
        <h2>9. Third-party services and international processing</h2>
        <ul className="prose-list">
          <li>
            <strong>Cloudflare</strong> provides website hosting, content delivery, network routing, tunnel connectivity
            and security. Requests and technical metadata pass through Cloudflare’s global network.
          </li>
          <li>
            <strong>Google</strong> provides our support email inbox (Gmail). Google AdSense and Google Analytics are
            not active on the site today; if enabled later, they will be listed here and in the Cookie Policy.
          </li>
          <li>
            <strong>Your own providers</strong> — your internet service provider, browser and email provider — also
            process data as part of delivering the internet and email to you.
          </li>
        </ul>
        <p>
          These providers may process information in countries other than the one where you live, including outside
          India. We do not sell your personal information. Third-party services operate under their own privacy policies,
          and we are not responsible for their practices.
        </p>
      </section>

      <section id="rights" className="prose-section">
        <h2>10. Your privacy rights</h2>
        <p>
          Depending on where you live — including, where applicable, the EU/UK General Data Protection Regulation and
          India’s Digital Personal Data Protection Act, 2023 — you may have rights to:
        </p>
        <ul className="prose-list">
          <li>request access to personal data we hold about you;</li>
          <li>ask us to correct inaccurate or incomplete data;</li>
          <li>request deletion of your data, subject to legal or operational limits;</li>
          <li>object to or restrict certain processing, or withdraw consent at any time;</li>
          <li>request portability of data you provided, where applicable;</li>
          <li>complain to your local data protection authority.</li>
        </ul>
        <p>
          You can change or withdraw optional analytics and advertising consent immediately through Cookie Settings. For
          other requests, email <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a> with enough detail for us to
          understand and verify your request. We aim to respond within a reasonable period. Cookie Settings does not
          switch off the cookieless aggregate counters because they do not use cookies or device storage; if you object
          to that aggregate measurement, contact us using the address above. We cannot retrieve documents that were
          processed temporarily and already deleted, and we cannot identify you from aggregate visit counts.
        </p>
      </section>

      <section id="children" className="prose-section">
        <h2>11. Children’s privacy</h2>
        <p>
          ILOVEPDFF is a general-purpose document utility and is not directed to children under 13 (or a higher age if
          required by local law). We do not knowingly collect personal information from children. If you believe a child
          has sent us personal information, contact us and we will take appropriate steps to delete it.
        </p>
      </section>

      <section id="changes" className="prose-section">
        <h2>12. Changes to this policy</h2>
        <p>
          We may update this Privacy Policy when the service, our providers or applicable law changes. The “Last
          updated” date at the top shows when it was last revised. Material changes will be posted clearly on this page,
          and where required we will ask for fresh consent before applying them.
        </p>
      </section>

      <section id="contact" className="prose-section">
        <h2>13. Contact us</h2>
        <p>
          For privacy questions, data requests or concerns about how your information is handled, email{' '}
          <a href={`mailto:${SUPPORT_EMAIL}?subject=Privacy%20question%20about%20ILOVEPDFF`}>{SUPPORT_EMAIL}</a>. Please do
          not send your PDF passwords or unnecessary sensitive documents by email.
        </p>
      </section>
    </ContentShell>
  );
}
