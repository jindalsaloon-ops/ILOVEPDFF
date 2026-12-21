import { Link } from 'react-router-dom';
import { ContentShell, type TocItem } from '../components/ContentShell';
import { SUPPORT_EMAIL } from '../data/seo';

const TOC: TocItem[] = [
  { id: 'acceptance', label: 'Acceptance of these terms' },
  { id: 'service', label: 'The service' },
  { id: 'permitted-use', label: 'Permitted use' },
  { id: 'prohibited-activities', label: 'Prohibited activities' },
  { id: 'your-responsibilities', label: 'Your files and responsibilities' },
  { id: 'processing-limitations', label: 'PDF processing limitations' },
  { id: 'intellectual-property', label: 'Intellectual property' },
  { id: 'third-parties', label: 'Third-party services and links' },
  { id: 'availability', label: 'Service availability and changes' },
  { id: 'termination', label: 'Suspension for misuse' },
  { id: 'disclaimers', label: 'Disclaimers and liability' },
  { id: 'changes', label: 'Changes to these terms' },
  { id: 'general', label: 'Governing law and general terms' },
  { id: 'contact', label: 'Contact us' },
];

export function TermsPage() {
  return (
    <ContentShell
      eyebrow="Legal"
      title="Terms & Conditions"
      lead="The rules for using ILOVEPDFF’s free online PDF tools, including acceptable use, processing limits and liability."
      updated="21 December 2026"
      breadcrumbs={[
        { label: 'Home', to: '/' },
        { label: 'Terms & Conditions' },
      ]}
      toc={TOC}
    >
      <section id="acceptance" className="prose-section">
        <h2>1. Acceptance of these terms</h2>
        <p>
          These Terms &amp; Conditions (“Terms”) govern your access to and use of the ILOVEPDFF website at{' '}
          <strong>https://ilovepdff.pages.dev</strong> and its PDF tools (together, the “Service”). The Service is operated
          by the owner of ILOVEPDFF (“ILOVEPDFF”, “we”, “us” or “our”).
        </p>
        <p>
          By accessing or using the Service, you agree to these Terms, our <Link to="/privacy-policy">Privacy Policy</Link>,{' '}
          <Link to="/cookie-policy">Cookie Policy</Link> and <Link to="/disclaimer">Disclaimer</Link>. If you do not agree,
          please do not use the Service. You must be old enough to form a binding contract in your jurisdiction; if you
          are a minor, use the Service only with the involvement of a parent or guardian.
        </p>
      </section>

      <section id="service" className="prose-section">
        <h2>2. The service</h2>
        <p>
          ILOVEPDFF provides a collection of free online utilities for working with PDF files and other document formats,
          including merging, splitting, compressing, converting, organising, editing, signing, protecting and redacting
          documents. The current list of tools and their options is shown on the website. We may add, change or remove
          tools at any time.
        </p>
        <p>
          The Service is provided free of charge and does not require an account. Unless we state otherwise, server-side
          tools have a default limit of 100 MB per file, may allow only a limited number of files per request, and are
          subject to rate limits, concurrency limits and queue limits. <Link to="/tool/sign-pdf">Sign PDF</Link> runs
          locally in your browser and is subject to the limits of your device and browser.
        </p>
      </section>

      <section id="permitted-use" className="prose-section">
        <h2>3. Permitted use</h2>
        <p>You may use ILOVEPDFF for personal, educational and commercial document tasks, provided that you:</p>
        <ul className="prose-list">
          <li>own the files you upload or have the right and permission to process and share them;</li>
          <li>use the tools only for lawful purposes and in compliance with applicable laws;</li>
          <li>respect the technical limits of the Service and do not attempt to bypass them;</li>
          <li>review every output before relying on it or sending it to someone else.</li>
        </ul>
      </section>

      <section id="prohibited-activities" className="prose-section">
        <h2>4. Prohibited activities</h2>
        <p>You must not use the Service to:</p>
        <ul className="prose-list">
          <li>upload or process content that is illegal, infringing, malicious, defamatory, harassing or exploitative, including material involving the sexual abuse of minors;</li>
          <li>process documents you are not authorised to access, including locked PDFs where you do not know or have permission to use the password;</li>
          <li>remove copyright notices, watermarks or protection from files in order to infringe someone else’s rights;</li>
          <li>upload viruses, malware, corrupted files or code designed to disrupt the Service or any other system;</li>
          <li>probe, scan, attack, overload or attempt to gain unauthorised access to our backend, network, containers or infrastructure;</li>
          <li>use bots, scrapers or automated requests in a way that burdens the Service or evades rate limits;</li>
          <li>resell, mirror or misrepresent the Service as your own, or use it in a way that suggests we endorse you or your products;</li>
          <li>interfere with other users’ access to the Service or use it for any fraudulent or deceptive purpose.</li>
        </ul>
      </section>

      <section id="your-responsibilities" className="prose-section">
        <h2>5. Your files and responsibilities</h2>
        <ul className="prose-list">
          <li>
            <strong>You keep ownership of your files.</strong> You grant us only the limited permission needed to
            transmit, store temporarily and process your file for the tool you requested, and to return the result to
            you. This permission ends when the request is complete, apart from residual copies described in our{' '}
            <Link to="/privacy-policy">Privacy Policy</Link>.
          </li>
          <li>
            <strong>Keep your own backups.</strong> Always retain the original file. The Service is a convenience tool, not
            a document management or backup service.
          </li>
          <li>
            <strong>Protect sensitive information.</strong> Do not upload documents unless you are comfortable processing
            them through an online service. Passwords entered for Protect PDF or Unlock PDF are transmitted with the
            request, and we cannot recover a lost or forgotten PDF password.
          </li>
          <li>
            <strong>Check outputs before use.</strong> You are responsible for reviewing converted, compressed, merged,
            redacted, signed or otherwise processed files before relying on them.
          </li>
          <li>
            <strong>Use secure passwords.</strong> Do not reuse a banking, email or other high-value password as a PDF
            password.
          </li>
        </ul>
      </section>

      <section id="processing-limitations" className="prose-section">
        <h2>6. PDF processing limitations</h2>
        <p>
          Automated document processing is not perfect. Results depend on the input file, its fonts, layout, images,
          encryption and how it was created. In particular:
        </p>
        <ul className="prose-list">
          <li>
            <strong>Formatting may change.</strong> PDF to Word, Excel, PowerPoint and HTML conversions can move text,
            tables, images, headers or page breaks. Complex layouts may need manual correction.
          </li>
          <li>
            <strong>OCR can make mistakes.</strong> Recognised text may contain errors, especially with low-resolution
            scans, handwriting, unusual fonts or mixed languages. Always proofread OCR output.
          </li>
          <li>
            <strong>Compression loses detail.</strong> Heavy compression can blur images or small text. We do not
            guarantee any particular size reduction or quality level.
          </li>
          <li>
            <strong>Some files cannot be processed.</strong> Damaged, unusually structured, password-protected or
            unsupported files may fail, and some tools only work when suitable content exists (for example, tables for
            PDF to Excel).
          </li>
          <li>
            <strong>Signatures are visual.</strong> Sign PDF adds a typed or drawn signature and date. It does not
            create a certificate-based digital signature and does not verify your identity.
          </li>
          <li>
            <strong>No professional advice.</strong> Outputs are not legal, financial, medical or other professional
            advice, and we do not guarantee that a processed document is legally valid or acceptable to any particular
            authority or recipient.
          </li>
        </ul>
        <p>
          See our <Link to="/disclaimer">Disclaimer</Link> for further details.
        </p>
      </section>

      <section id="intellectual-property" className="prose-section">
        <h2>7. Intellectual property</h2>
        <p>
          The ILOVEPDFF name, logo, website design, written guides, interface and original code are owned by or licensed
          to ILOVEPDFF and are protected by applicable intellectual property laws. Open-source components used to build
          the Service remain subject to their own licences. Nothing in these Terms transfers ownership of our
          intellectual property to you.
        </p>
        <p>
          You retain all rights in the documents you process. We claim no ownership over your files or results. If you
          send us feedback or suggestions, you permit us to use them without obligation to you; please do not include
          confidential information in feedback.
        </p>
        <p>
          ILOVEPDFF is an independent service. We are not affiliated with, endorsed by or sponsored by Adobe, iLovePDF,
          Microsoft, Google or any other third-party brand mentioned on the site. All third-party names and trademarks
          belong to their respective owners.
        </p>
      </section>

      <section id="third-parties" className="prose-section">
        <h2>8. Third-party services and links</h2>
        <p>
          The Service relies on third-party providers such as Cloudflare for hosting, content delivery and network
          connectivity, and on Google for our support email inbox. Their services are subject to their own terms and
          policies. We are not responsible for the availability, content or practices of third-party services.
        </p>
        <p>
          If the site links to an external website, that link is provided for convenience only. We do not control
          external sites and do not endorse their content, products or privacy practices. Visiting them is at your own
          risk.
        </p>
      </section>

      <section id="availability" className="prose-section">
        <h2>9. Service availability and changes</h2>
        <p>
          We aim to keep ILOVEPDFF available, but the Service is provided on an “as is” and “as available” basis. The
          backend runs on a computer controlled by the site operator and may be unavailable during maintenance, power or
          internet outages, tunnel failures, software updates, capacity limits or events outside our control.
        </p>
        <p>
          We do not guarantee any uptime, response time, file-size capacity, storage period or continued availability of
          any particular tool. We may modify, suspend or discontinue any part of the Service at any time without
          liability, and we do not promise to retain any data.
        </p>
      </section>

      <section id="termination" className="prose-section">
        <h2>10. Suspension for misuse</h2>
        <p>
          We may block, throttle or suspend access — by IP address, request pattern or technical means — if we
          reasonably believe you are violating these Terms, abusing the Service, attacking our infrastructure, infringing
          others’ rights or creating legal or security risk. Because there are no accounts, this may happen without
          notice. Where appropriate, we may also report unlawful activity to competent authorities.
        </p>
      </section>

      <section id="disclaimers" className="prose-section">
        <h2>11. Disclaimers and limitation of liability</h2>
        <p>
          To the maximum extent permitted by applicable law, the Service is provided without warranties of any kind,
          whether express, implied or statutory, including implied warranties of merchantability, fitness for a
          particular purpose, accuracy, title and non-infringement.
        </p>
        <p>
          To the maximum extent permitted by applicable law, ILOVEPDFF and its operator will not be liable for any
          indirect, incidental, special, consequential, exemplary or punitive damages, or for loss of data, documents,
          profits, revenue, business, goodwill or opportunity, arising out of or related to your use of or inability to
          use the Service — even if we were advised such damages were possible.
        </p>
        <p>
          Because the Service is provided free of charge, our total aggregate liability for all claims relating to the
          Service will not exceed the greater of (a) the amount you paid us to use the Service during the twelve months
          before the claim (which is zero for the free Service) or (b) the minimum amount required by applicable law.
          Nothing in these Terms excludes or limits liability that cannot lawfully be excluded or limited, including
          liability for fraud or for death or personal injury caused by negligence where such laws apply.
        </p>
      </section>

      <section id="changes" className="prose-section">
        <h2>12. Changes to these terms</h2>
        <p>
          We may update these Terms from time to time to reflect changes to the Service, legal requirements or our
          practices. The “Last updated” date shows the latest revision. Updated Terms take effect when posted on this
          page. Your continued use of the Service after changes are posted means you accept the revised Terms. If you do
          not agree, please stop using the Service.
        </p>
      </section>

      <section id="general" className="prose-section">
        <h2>13. Governing law and general terms</h2>
        <p>
          These Terms are governed by the laws of India, without regard to conflict-of-law principles. Subject to any
          mandatory consumer protections in your country of residence, disputes relating to the Service or these Terms
          will be subject to the jurisdiction of the competent courts in India.
        </p>
        <p>
          If any provision of these Terms is found unenforceable, the remaining provisions remain in full effect. A
          failure to enforce a provision is not a waiver. These Terms, together with the Privacy Policy, Cookie Policy
          and Disclaimer, form the entire agreement between you and ILOVEPDFF regarding the Service. We may assign our
          rights or obligations; you may not assign yours without our consent.
        </p>
      </section>

      <section id="contact" className="prose-section">
        <h2>14. Contact us</h2>
        <p>
          Questions about these Terms can be sent to{' '}
          <a href={`mailto:${SUPPORT_EMAIL}?subject=Question%20about%20ILOVEPDFF%20Terms`}>{SUPPORT_EMAIL}</a>. Do not
          include PDF passwords or sensitive documents in your email.
        </p>
      </section>
    </ContentShell>
  );
}
