import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  clearVisitorId,
  readConsent,
  writeConsent,
  type ConsentDraft,
  type ConsentPreferences,
} from '../lib/consent';

interface ConsentContextValue {
  /** null means the visitor has not made a choice yet. */
  consent: ConsentPreferences | null;
  /** True once the stored preference has been read (or confirmed absent). */
  ready: boolean;
  /** Show the first-visit banner until a choice has been saved. */
  showBanner: boolean;
  settingsOpen: boolean;
  openSettings: () => void;
  closeSettings: () => void;
  acceptAll: () => void;
  rejectNonEssential: () => void;
  savePreferences: (draft: ConsentDraft) => void;
}

const ConsentContext = createContext<ConsentContextValue>({
  consent: null,
  ready: false,
  showBanner: false,
  settingsOpen: false,
  openSettings: () => {},
  closeSettings: () => {},
  acceptAll: () => {},
  rejectNonEssential: () => {},
  savePreferences: () => {},
});

export function ConsentProvider({ children }: { children: ReactNode }) {
  const [consent, setConsent] = useState<ConsentPreferences | null>(null);
  const [ready, setReady] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  useEffect(() => {
    const stored = readConsent();
    setConsent(stored);
    // A visitor id from an older build must not survive without opt-in.
    if (!stored?.analytics) clearVisitorId();
    setReady(true);
  }, []);

  const apply = useCallback((draft: ConsentDraft) => {
    const next = writeConsent(draft);
    setConsent(next);
    setSettingsOpen(false);
  }, []);

  const acceptAll = useCallback(() => apply({ analytics: true, advertising: true }), [apply]);
  const rejectNonEssential = useCallback(() => apply({ analytics: false, advertising: false }), [apply]);
  const openSettings = useCallback(() => setSettingsOpen(true), []);
  const closeSettings = useCallback(() => setSettingsOpen(false), []);

  const value = useMemo<ConsentContextValue>(
    () => ({
      consent,
      ready,
      showBanner: ready && !consent && !settingsOpen,
      settingsOpen,
      openSettings,
      closeSettings,
      acceptAll,
      rejectNonEssential,
      savePreferences: apply,
    }),
    [consent, ready, settingsOpen, openSettings, closeSettings, acceptAll, rejectNonEssential, apply],
  );

  return <ConsentContext.Provider value={value}>{children}</ConsentContext.Provider>;
}

export function useConsent(): ConsentContextValue {
  return useContext(ConsentContext);
}
