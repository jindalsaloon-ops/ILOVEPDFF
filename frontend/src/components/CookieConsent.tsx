import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { BarChart3, Check, Cookie, Megaphone, ShieldCheck, X } from 'lucide-react';
import { useConsent } from '../context/ConsentContext';
import { ADS_CONFIG } from '../lib/ads';
import { cx } from '../lib/format';

function CookieSettingsDialog() {
  const { consent, settingsOpen, closeSettings, savePreferences, acceptAll, rejectNonEssential } = useConsent();
  const [analytics, setAnalytics] = useState(consent?.analytics ?? false);
  const [advertising, setAdvertising] = useState(consent?.advertising ?? false);
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!settingsOpen) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const focusTimer = window.setTimeout(() => dialogRef.current?.focus(), 30);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeSettings();
        return;
      }
      if (event.key !== 'Tab' || !dialogRef.current) return;
      const focusable = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((element) => element.offsetParent !== null);
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && (document.activeElement === first || document.activeElement === dialogRef.current)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [settingsOpen, closeSettings]);

  if (!settingsOpen) return null;

  return (
    <div className="cookie-modal-backdrop" role="presentation" onMouseDown={closeSettings}>
      <div
        ref={dialogRef}
        className="cookie-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="cookie-settings-title"
        aria-describedby="cookie-settings-desc"
        tabIndex={-1}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="cookie-modal-head">
          <span className="cookie-modal-icon" aria-hidden="true">
            <Cookie size={22} />
          </span>
          <div>
            <h2 id="cookie-settings-title">Cookie Settings</h2>
            <p id="cookie-settings-desc">
              Choose which optional storage ILOVEPDFF may use. Essential storage is always on so the site can
              remember this decision.
            </p>
          </div>
          <button type="button" className="icon-btn cookie-modal-close" aria-label="Close cookie settings" onClick={closeSettings}>
            <X size={19} aria-hidden="true" />
          </button>
        </div>

        <div className="cookie-modal-body">
          <div className="cookie-choice cookie-choice-locked">
            <span className="cookie-choice-icon" aria-hidden="true">
              <ShieldCheck size={19} />
            </span>
            <div className="cookie-choice-copy">
              <strong>Strictly Necessary</strong>
              <p>
                Saves your consent choice in this browser and protects the site from abuse. No advertising or
                analytics identifier is created for this category.
              </p>
            </div>
            <span className="cookie-always">Always active</span>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={analytics}
            className={cx('cookie-choice cookie-choice-toggle', analytics && 'is-on')}
            onClick={() => setAnalytics((value) => !value)}
          >
            <span className="cookie-choice-icon" aria-hidden="true">
              <BarChart3 size={19} />
            </span>
            <span className="cookie-choice-copy">
              <strong>Analytics</strong>
              <span>
                Allows optional analytics storage or third-party analytics scripts if they are added in future. Live
                visitor totals are cookieless and do not depend on this setting. No third-party analytics service is
                active today.
              </span>
            </span>
            <span className="switch" aria-hidden="true">
              <span className="switch-thumb" />
            </span>
          </button>

          <button
            type="button"
            role="switch"
            aria-checked={advertising}
            className={cx('cookie-choice cookie-choice-toggle', advertising && 'is-on')}
            onClick={() => setAdvertising((value) => !value)}
          >
            <span className="cookie-choice-icon" aria-hidden="true">
              <Megaphone size={19} />
            </span>
            <span className="cookie-choice-copy">
              <strong>Advertising</strong>
              <span>
                {ADS_CONFIG.enabled
                  ? 'Allows Google AdSense to load ads and use advertising cookies, including Auto ads where enabled in AdSense. No ad script loads without this permission.'
                  : 'Allows Google AdSense or similar partners to load ads and use advertising cookies when ads are enabled after approval. Advertising is currently disabled on ILOVEPDFF.'}
              </span>
            </span>
            <span className="switch" aria-hidden="true">
              <span className="switch-thumb" />
            </span>
          </button>
        </div>

        <div className="cookie-modal-note">
          <Check size={15} aria-hidden="true" />
          <span>
            You can change or withdraw your choice any time from <Link to="/cookie-policy" onClick={closeSettings}>Cookie Policy</Link>{' '}
            or the Cookie Settings button in the footer.
          </span>
        </div>

        <div className="cookie-modal-actions">
          <button type="button" className="btn btn-ghost btn-sm" onClick={rejectNonEssential}>
            Reject Non-Essential
          </button>
          <button type="button" className="btn btn-ghost btn-sm" onClick={acceptAll}>
            Accept All
          </button>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => savePreferences({ analytics, advertising })}
          >
            Save choices
          </button>
        </div>
      </div>
    </div>
  );
}

export function CookieConsent() {
  const { showBanner, acceptAll, rejectNonEssential, openSettings, closeSettings } = useConsent();

  return (
    <>
      {showBanner ? (
        <div className="cookie-banner" role="region" aria-label="Cookie consent">
          <div className="cookie-banner-inner">
            <span className="cookie-banner-icon" aria-hidden="true">
              <Cookie size={22} />
            </span>
            <div className="cookie-banner-copy">
              <strong>Your privacy, your choice</strong>
              <p>
                We use essential storage to remember this choice. Live visitor totals are cookieless and run without
                optional storage. Analytics and advertising scripts load only if you allow them and they are enabled.
                Read our{' '}
                <Link to="/cookie-policy" onClick={closeSettings}>
                  Cookie Policy
                </Link>
                .
              </p>
            </div>
            <div className="cookie-banner-actions">
              <button type="button" className="btn btn-primary btn-sm" onClick={acceptAll}>
                Accept All
              </button>
              <button type="button" className="btn btn-outline btn-sm" onClick={rejectNonEssential}>
                Reject Non-Essential
              </button>
              <button type="button" className="btn btn-ghost btn-sm" onClick={openSettings}>
                Cookie Settings
              </button>
            </div>
          </div>
        </div>
      ) : null}
      <CookieSettingsDialog />
    </>
  );
}
