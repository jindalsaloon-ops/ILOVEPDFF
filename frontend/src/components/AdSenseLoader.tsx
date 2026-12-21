import { useEffect } from 'react';
import { useConsent } from '../context/ConsentContext';
import { ADS_CONFIG } from '../lib/ads';
import { loadAdSenseScript, unloadAdSenseScript } from '../lib/adsense';

/**
 * Loads the AdSense / Auto ads script site-wide once advertising consent is
 * granted and ads are enabled. Renders nothing; Auto ads are configured in the
 * AdSense dashboard (Ads -> By site -> Auto ads).
 *
 * Auto ads placement should exclude /tool/* URLs in AdSense so ads never sit
 * next to upload, download, merge or conversion controls.
 */
export function AdSenseLoader() {
  const { consent, ready } = useConsent();
  const allowed =
    ready &&
    ADS_CONFIG.enabled &&
    ADS_CONFIG.autoAds &&
    ADS_CONFIG.validClient &&
    consent?.advertising === true;

  useEffect(() => {
    if (!allowed) return undefined;
    loadAdSenseScript(ADS_CONFIG.client).catch(() => {
      /* ad blockers or network failures: fail silently */
    });
    return () => {
      unloadAdSenseScript();
    };
  }, [allowed]);

  return null;
}
