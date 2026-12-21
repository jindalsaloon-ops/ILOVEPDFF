/**
 * Cookie / storage consent helpers.
 *
 * ILOVEPDFF does not set its own HTTP cookies and does not create an analytics
 * identifier in your browser. The only browser storage we write is:
 * - `ILOVEPDFF_consent_v1` (strictly necessary: remembers this choice)
 *
 * Live visitor totals are cookieless aggregate counts handled by our backend.
 * Optional analytics and advertising scripts stay blocked until their consent
 * category is enabled (and will only load if such services are configured).
 */

export const CONSENT_STORAGE_KEY = 'ILOVEPDFF_consent_v1';
/** Older builds stored a random analytics id here; it is removed on load. */
export const LEGACY_VISITOR_STORAGE_KEY = 'ILOVEPDFF_visitor_id';
export const CONSENT_VERSION = 1;

export interface ConsentPreferences {
  version: typeof CONSENT_VERSION;
  necessary: true;
  analytics: boolean;
  advertising: boolean;
  updatedAt: string;
}

export interface ConsentDraft {
  analytics: boolean;
  advertising: boolean;
}

/** Read the saved preference. Returns null when no valid choice exists yet. */
export function readConsent(): ConsentPreferences | null {
  try {
    const raw = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    if (!raw) return null;
    const value = JSON.parse(raw) as Partial<ConsentPreferences> | null;
    if (
      !value ||
      value.version !== CONSENT_VERSION ||
      typeof value.analytics !== 'boolean' ||
      typeof value.advertising !== 'boolean'
    ) {
      return null;
    }
    return {
      version: CONSENT_VERSION,
      necessary: true,
      analytics: value.analytics,
      advertising: value.advertising,
      updatedAt: typeof value.updatedAt === 'string' ? value.updatedAt : new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

/** Persist the choice. Storage failures are swallowed so the UI still works. */
export function writeConsent(draft: ConsentDraft): ConsentPreferences {
  const preferences: ConsentPreferences = {
    version: CONSENT_VERSION,
    necessary: true,
    analytics: draft.analytics === true,
    advertising: draft.advertising === true,
    updatedAt: new Date().toISOString(),
  };
  try {
    window.localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(preferences));
  } catch {
    /* private mode or storage disabled: keep the in-memory choice */
  }
  return preferences;
}

/** Remove the legacy analytics identifier left by older builds. */
export function clearLegacyVisitorId(): void {
  try {
    window.localStorage.removeItem(LEGACY_VISITOR_STORAGE_KEY);
  } catch {
    /* ignore */
  }
}
