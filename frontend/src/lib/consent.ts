/**
 * Cookie / storage consent helpers.
 *
 * ILOVEPDFF does not set its own HTTP cookies. Two localStorage keys are used:
 * - `ILOVEPDFF_consent_v1`  (strictly necessary: remembers this choice)
 * - `ILOVEPDFF_visitor_id`  (analytics only: created after analytics opt-in)
 *
 * No optional analytics or advertising storage may be written before the
 * matching consent has been saved.
 */

export const CONSENT_STORAGE_KEY = 'ILOVEPDFF_consent_v1';
export const VISITOR_STORAGE_KEY = 'ILOVEPDFF_visitor_id';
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
  if (!preferences.analytics) clearVisitorId();
  return preferences;
}

/** Remove the analytics identifier when consent is declined or withdrawn. */
export function clearVisitorId(): void {
  try {
    window.localStorage.removeItem(VISITOR_STORAGE_KEY);
  } catch {
    /* ignore */
  }
}

/**
 * Random, non-identifying browser id for the optional first-party visitor
 * counter. Only call this after analytics consent has been granted.
 */
export function getVisitorId(): string {
  try {
    const existing = window.localStorage.getItem(VISITOR_STORAGE_KEY) || '';
    if (/^[A-Za-z0-9_-]{8,64}$/.test(existing)) return existing;
    const fresh = (crypto.randomUUID?.() || `${Date.now().toString(36)}${Math.random().toString(36).slice(2)}`)
      .replace(/[^A-Za-z0-9_-]/g, '')
      .slice(0, 48);
    window.localStorage.setItem(VISITOR_STORAGE_KEY, fresh);
    return fresh;
  } catch {
    return `anon_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`.slice(0, 48);
  }
}
