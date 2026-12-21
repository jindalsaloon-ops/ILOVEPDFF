/**
 * Shared, consent-gated loader for the Google AdSense script.
 *
 * The URL and attributes match the standard AdSense / Auto ads snippet:
 *   <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-…"
 *           crossorigin="anonymous"></script>
 *
 * It is injected only after advertising consent is granted; there is no
 * static AdSense <script> tag in index.html.
 */

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

let adSensePromise: Promise<void> | null = null;

export function loadAdSenseScript(client: string): Promise<void> {
  if (adSensePromise) return adSensePromise;

  adSensePromise = new Promise<void>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>('script[data-ilovepdff-adsense]');
    if (existing) {
      if (existing.dataset.loaded === 'true') {
        resolve();
        return;
      }
      existing.addEventListener('load', () => resolve(), { once: true });
      existing.addEventListener('error', () => reject(new Error('AdSense script failed to load.')), { once: true });
      return;
    }

    const script = document.createElement('script');
    script.async = true;
    script.crossOrigin = 'anonymous';
    script.dataset.ilovepdffAdsense = 'true';
    script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(client)}`;
    script.addEventListener(
      'load',
      () => {
        script.dataset.loaded = 'true';
        resolve();
      },
      { once: true },
    );
    script.addEventListener(
      'error',
      () => {
        adSensePromise = null;
        script.remove();
        reject(new Error('AdSense script failed to load.'));
      },
      { once: true },
    );
    document.head.appendChild(script);
  });

  return adSensePromise;
}

/**
 * Remove the AdSense loader and any ad nodes when advertising consent is
 * withdrawn on the current page. A page reload guarantees a clean state.
 */
export function unloadAdSenseScript(): void {
  document.querySelectorAll('script[data-ilovepdff-adsense]').forEach((node) => node.remove());
  document.querySelectorAll('ins.adsbygoogle, .google-auto-placed').forEach((node) => node.remove());
  adSensePromise = null;
}
