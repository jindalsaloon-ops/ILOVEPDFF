import { Link } from 'react-router-dom';
import { ContentShell, type TocItem } from '../components/ContentShell';
import { SUPPORT_EMAIL } from '../data/seo';

const TOC: TocItem[] = [
  { id: 'general', label: 'General information' },
  { id: 'accuracy', label: 'PDF processing accuracy' },
  { id: 'responsibility', label: 'Your responsibility' },
  { id: 'signatures', label: 'Signatures and passwords' },
  { id: 'third-parties', label: 'Third-party services' },
  { id: 'external-links', label: 'External links' },
  { id: 'affiliation', label: 'No affiliation with third-party brands' },
  { id: 'liability', label: 'Limitation of liability' },
  { id: 'contact', label: 'Contact us' },
];

export function DisclaimerPage() {
  return (
    <ContentShell
      eyebrow="Legal"
      title="Disclaimer"
      lead="Important information about the limits of automated PDF processing, your responsibilities and ILOVEPDFF’s relationship with third parties."
      updated="21 December 2026"
      breadcrumbs={[
        { label: 'Home', to: '/' },
        { label: 'Disclaimer' },
      ]}
      toc={TOC}
    >
      <section id="general" className="prose-section">
        <h2>1. General information</h2>
        <p>
          The information, tools and guides on ILOVEPDFF (https://ilovepdff.pages.dev) are provided for general
          informational and utility purposes only. While we try to keep the Service working accurately and the guides
          useful, we make no representation or warranty that any content is complete, current, error-free or suitable for
          your particular situation.
        </p>
        <p>
          Nothing on this website is legal, tax, financial, medical, security or other professional advice. You should
          consult a qualified professional before relying on any document or information for an important decision.
        </p>
      </section>

      <section id="accuracy" className="prose-section">
        <h2>2. PDF processing accuracy</h2>
        <p>
          Our tools use automated processing. Output quality varies with the source file, its fonts, layout, images,
          encryption and how it was produced. For example:
        </p>
        <ul className="prose-list">
          <li>format conversions may change fonts, spacing, tables, images or page breaks;</li>
          <li>OCR may misread characters, especially in low-quality scans, handwriting or unusual layouts;</li>
          <li>compression may reduce image sharpness or make small text harder to read;</li>
          <li>repair tools may recover only part of a damaged file;</li>
          <li>redaction, watermarking and page-numbering results depend on the options you choose;</li>
          <li>some files may fail to process or produce no output if the required content is missing.</li>
        </ul>
        <p>
          Always open and review the downloaded result before using it. Keep the original file, and do not rely on a
          processed copy as your only version.
        </p>
      </section>

      <section id="responsibility" className="prose-section">
        <h2>3. Your responsibility for uploaded documents</h2>
        <p>
          You are solely responsible for the files you upload and for ensuring that you have the right to process them.
          Do not upload documents that are illegal, infringe copyright or privacy rights, contain malware, or that you
          are not authorised to access or modify. You are also responsible for deciding whether a document is too
          sensitive to process through an online service.
        </p>
        <p>
          See our <Link to="/privacy-policy">Privacy Policy</Link> for how uploaded files are handled and the limits of
          temporary storage and deletion.
        </p>
      </section>

      <section id="signatures" className="prose-section">
        <h2>4. Signatures and passwords</h2>
        <p>
          <Link to="/tool/sign-pdf">Sign PDF</Link> adds a visual typed or drawn signature and an optional date directly
          in your browser. It is a simple electronic signature, not a certificate-based digital signature, and it does
          not verify your identity or guarantee that a document will be legally binding. For contracts, deeds or filings
          that require verified or qualified signatures, use an appropriate e-signature service or sign in person.
        </p>
        <p>
          Password protection and unlocking work only with the passwords you supply. Only unlock PDFs that you own or
          have permission to modify. We do not log PDF passwords, but they are transmitted as part of the request, and we
          cannot recover a password you forget. Do not reuse high-value passwords.
        </p>
      </section>

      <section id="third-parties" className="prose-section">
        <h2>5. Third-party service disclaimer</h2>
        <p>
          ILOVEPDFF depends on independent providers for hosting, content delivery, network routing, security and email
          — currently Cloudflare and Google. We do not control their systems, and their services may be interrupted,
          changed or subject to their own terms and privacy policies. We are not responsible for the acts, omissions,
          availability or data practices of these providers.
        </p>
        <p>
          Google AdSense and Google Analytics are not active on ILOVEPDFF today. If advertising or third-party analytics
          are introduced later, this page and our Privacy and Cookie Policies will be updated.
        </p>
      </section>

      <section id="external-links" className="prose-section">
        <h2>6. External website links</h2>
        <p>
          The site may link to external websites or resources for convenience or further reading. Those links do not
          mean we endorse or control the destination. We are not responsible for the content, accuracy, availability,
          security or privacy practices of any external site. Use external links at your own risk and review their terms
          before sharing information.
        </p>
      </section>

      <section id="affiliation" className="prose-section">
        <h2>7. No affiliation with third-party brands</h2>
        <p>
          ILOVEPDFF is an independent website. It is not affiliated with, endorsed by, sponsored by or connected to
          Adobe, iLovePDF, Microsoft, Google, Apple, LibreOffice or any other third-party PDF or software brand, unless
          expressly stated in a signed agreement. Names such as PDF, Word, Excel, PowerPoint, Google and Adobe are
          trademarks of their respective owners and are used only to describe file formats, compatibility or services.
        </p>
        <p>
          “Word to PDF”, “PDF to Word”, “Excel to PDF” and similar labels describe the type of conversion offered; they
          do not imply partnership, certification or endorsement by the trademark owner.
        </p>
      </section>

      <section id="liability" className="prose-section">
        <h2>8. Limitation of liability</h2>
        <p>
          The Service is provided “as is” and “as available” without warranties of any kind. To the fullest extent
          permitted by law, ILOVEPDFF and its operator are not liable for any loss or damage — including lost documents,
          lost data, lost profits or business interruption — arising from your use of, or inability to use, the Service
          or any output. Your use of the Service and reliance on any result is at your own risk. The full liability terms
          are set out in our <Link to="/terms-and-conditions">Terms &amp; Conditions</Link>.
        </p>
      </section>

      <section id="contact" className="prose-section">
        <h2>9. Contact us</h2>
        <p>
          If you spot an error on this site or have a question about this Disclaimer, email{' '}
          <a href={`mailto:${SUPPORT_EMAIL}?subject=Disclaimer%20question`}>{SUPPORT_EMAIL}</a>.
        </p>
      </section>
    </ContentShell>
  );
}
