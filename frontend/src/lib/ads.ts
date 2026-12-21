/**
 * Google AdSense configuration.
 *
 * The publisher ID below is public (it appears in the AdSense script URL) and
 * was supplied by the site owner. Loading remains disabled by default:
 * nothing is requested from Google until ALL of these are true:
 *
 * 1. `VITE_ADSENSE_ENABLED=true` at build time (set only when ads should go live)
 * 2. `VITE_ADSENSE_CLIENT_ID` is a valid `ca-pub-…` id (falls back to the ID below)
 * 3. For manual placements: a numeric slot id exists for that placement
 * 4. The visitor has actively granted the "Advertising" consent category
 *
 * Auto ads use the same loader script as the pasted AdSense snippet and do not
 * need a numeric slot id. Set `VITE_ADSENSE_AUTO_ADS=false` to disable Auto ads
 * and use only manual placements.
 */

export type AdPlacement = 'home' | 'blog' | 'article';

const FALLBACK_CLIENT = 'ca-pub-5194004014793540';

function clean(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

const client = clean(import.meta.env.VITE_ADSENSE_CLIENT_ID) || FALLBACK_CLIENT;

export const ADS_CONFIG = {
  enabled: import.meta.env.VITE_ADSENSE_ENABLED === 'true',
  autoAds: import.meta.env.VITE_ADSENSE_AUTO_ADS !== 'false',
  client,
  validClient: /^ca-pub-\d{10,}$/.test(client),
  slots: {
    home: clean(import.meta.env.VITE_ADSENSE_SLOT_HOME),
    blog: clean(import.meta.env.VITE_ADSENSE_SLOT_BLOG),
    article: clean(import.meta.env.VITE_ADSENSE_SLOT_ARTICLE),
  } satisfies Record<AdPlacement, string>,
};

export function isValidAdSlot(value: string): boolean {
  return /^\d{6,}$/.test(value);
}
