import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { DEFAULT_CONFIG, fetchConfig, fetchHealth, type HealthInfo, type SiteConfig } from '../lib/api';

interface SiteContextValue {
  config: SiteConfig;
  health: HealthInfo | null;
  healthChecked: boolean;
  refreshHealth: () => Promise<void>;
}

const SiteContext = createContext<SiteContextValue>({
  config: DEFAULT_CONFIG,
  health: null,
  healthChecked: false,
  refreshHealth: async () => {},
});

export function SiteProvider({ children }: { children: ReactNode }) {
  const [config, setConfig] = useState<SiteConfig>(DEFAULT_CONFIG);
  const [health, setHealth] = useState<HealthInfo | null>(null);
  const [healthChecked, setHealthChecked] = useState(false);

  const refreshHealth = useCallback(async () => {
    try {
      const info = await fetchHealth();
      setHealth(info);
    } catch {
      setHealth(null);
    } finally {
      setHealthChecked(true);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetchConfig()
      .then((next) => {
        if (!cancelled) setConfig(next);
      })
      .catch(() => {
        /* keep sensible defaults when the API is briefly unavailable */
      });
    refreshHealth();
    const interval = window.setInterval(refreshHealth, 60_000);
    return () => {
      cancelled = true;
      window.clearInterval(interval);
    };
  }, [refreshHealth]);

  const value = useMemo(
    () => ({ config, health, healthChecked, refreshHealth }),
    [config, health, healthChecked, refreshHealth],
  );

  return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>;
}

export function useSite(): SiteContextValue {
  return useContext(SiteContext);
}
