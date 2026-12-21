import fs from 'node:fs';
import path from 'node:path';

/**
 * Lightweight, privacy-friendly site statistics.
 *
 * - `totalVisits` is a lifetime counter persisted to disk (DATA_DIR/stats.json).
 * - `onlineNow` is the number of browsers that sent a heartbeat in the last
 *   `onlineWindowMs` (no cookies, no IP addresses, no user agents are stored).
 *
 * A "visit" is counted at most once per visitor id every `visitDedupeMs`, so
 * refreshing the page does not inflate the counter.
 */
export function createStatsStore({
  dataDir,
  onlineWindowMs = 50_000,
  visitDedupeMs = 30 * 60_000,
  saveDelayMs = 2_000,
} = {}) {
  const file = path.join(dataDir, 'stats.json');
  let totalVisits = 0;
  try {
    const raw = JSON.parse(fs.readFileSync(file, 'utf8'));
    if (Number.isFinite(raw?.totalVisits) && raw.totalVisits >= 0) {
      totalVisits = Math.floor(raw.totalVisits);
    }
  } catch {
    /* first run or unreadable file: start from zero */
  }

  /** visitorId -> last heartbeat timestamp */
  const online = new Map();
  /** visitorId -> last time a visit was counted */
  const counted = new Map();
  let saveTimer = null;

  function prune(now = Date.now()) {
    const onlineCutoff = now - onlineWindowMs * 4;
    for (const [id, seen] of online) {
      if (seen < onlineCutoff) online.delete(id);
    }
    const countCutoff = now - visitDedupeMs;
    for (const [id, at] of counted) {
      if (at < countCutoff) counted.delete(id);
    }
  }

  function snapshot(now = Date.now()) {
    prune(now);
    let onlineNow = 0;
    for (const seen of online.values()) {
      if (now - seen <= onlineWindowMs) onlineNow += 1;
    }
    return { totalVisits, onlineNow };
  }

  function persistNow() {
    if (saveTimer) {
      clearTimeout(saveTimer);
      saveTimer = null;
    }
    try {
      fs.mkdirSync(dataDir, { recursive: true });
      const tmp = `${file}.${process.pid}.tmp`;
      fs.writeFileSync(tmp, JSON.stringify({ totalVisits, updatedAt: new Date().toISOString() }));
      fs.renameSync(tmp, file);
    } catch {
      /* statistics must never break a request */
    }
  }

  function scheduleSave() {
    if (saveTimer) return;
    saveTimer = setTimeout(() => {
      saveTimer = null;
      persistNow();
    }, saveDelayMs);
    saveTimer.unref?.();
  }

  /**
   * Record a heartbeat (and optionally a visit) for a browser.
   * Returns the current public counters.
   */
  function presence(visitorId, { visit = false } = {}) {
    const now = Date.now();
    online.set(visitorId, now);
    if (visit && !counted.has(visitorId)) {
      counted.set(visitorId, now);
      totalVisits += 1;
      scheduleSave();
    }
    return snapshot(now);
  }

  function flush() {
    persistNow();
  }

  return { presence, snapshot, flush };
}
