import { useEffect, useState } from 'react';
import { useConsent } from '../context/ConsentContext';
import { ADS_CONFIG, isValidAdSlot, type AdPlacement } from '../lib/ads';
import { loadAdSenseScript } from '../lib/adsense';
import { cx } from '../lib/format';

/**
 * Consent-gated, responsive manual advertisement slot.
 *
 * Renders nothing unless ads are configured, enabled, a valid slot exists for
 * the placement, and the visitor has granted advertising consent. There are no
 * placeholder or fake ads. Ads are intentionally not placed on tool pages.
 */
export function AdSlot({ placement, className }: { placement: AdPlacement; className?: string }) {
  const { consent } = useConsent();
  const slot = ADS_CONFIG.slots[placement];
  const allowed =
    ADS_CONFIG.enabled &&
    ADS_CONFIG.validClient &&
    isValidAdSlot(slot) &&
    consent?.advertising === true;
  const [status, setStatus] = useState<'loading' | 'ready' | 'failed'>('loading');

  useEffect(() => {
    if (!allowed) return undefined;
    let cancelled = false;
    setStatus('loading');
    loadAdSenseScript(ADS_CONFIG.client)
      .then(() => {
        if (cancelled) return;
        try {
          window.adsbygoogle = window.adsbygoogle || [];
          window.adsbygoogle.push({});
          setStatus('ready');
        } catch {
          setStatus('failed');
        }
      })
      .catch(() => {
        if (!cancelled) setStatus('failed');
      });
    return () => {
      cancelled = true;
    };
  }, [allowed, placement]);

  if (!allowed || status === 'failed') return null;

  return (
    <aside className={cx('ad-slot', `ad-slot-${placement}`, className)} aria-label="Advertisement">
      <span className="ad-label">Advertisement</span>
      <ins
        className="adsbygoogle"
        style={{ display: 'block' }}
        data-ad-client={ADS_CONFIG.client}
        data-ad-slot={slot}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </aside>
  );
}
