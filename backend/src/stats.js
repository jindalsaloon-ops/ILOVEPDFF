import fs from 'node:fs';
import path from 'node:path';

/**
 * Lightweight, privacy-friendly site statistics.
 *
 * - `totalVisits` is a lifetime counter persisted to disk (DATA_DIR/stats.json).
 * - `dailyVisits` is a per-day breakdown of counted visits (bounded history) in
 *   the configured `timeZone` (default Asia/Kolkata).
 * - `onlineNow` is the number of browsers that sent a heartbeat in the last
 *   `onlineWindowMs` (kept in memory only).
 * - No cookies, IP addresses or user agents are stored in the stats file.
 *
 * A "visit" is counted at most once per key every `visitDedupeMs`, so
 * refreshing the page does not inflate the counters. Keys live in memory only:
 * the server uses a random per-process HMAC of connection metadata for
 * cookieless visitors (or a random browser id from older clients).
 */

const MAX_DAILY_DAYS = 400;
const DATE_KEY_RE = /^\d{4}-\d{2}-\d{2}$/;
const formatterCache = new Map();

function formatterFor(timeZone) {
  const key = typeof timeZone === 'string' && timeZone.trim() ? timeZone.trim() : 'UTC';
  if (formatterCache.has(key)) return formatterCache.get(key);
  let formatter;
  try {
    formatter = new Intl.DateTimeFormat('en-CA', {
      timeZone: key,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
  } catch {
    formatter = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'UTC',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
  }
  formatterCache.set(key, formatter);
  return formatter;
}

/** Calendar day key (`YYYY-MM-DD`) for a timestamp in the given IANA time zone. */
export function statsDayKey(now, timeZone = 'UTC') {
  const parts = formatterFor(timeZone).formatToParts(new Date(now));
  const get = (type) => parts.find((part) => part.type === type)?.value || '';
  return `${get('year')}-${get('month')}-${get('day')}`;
}

export function createStatsStore({
  dataDir,
  timeZone = 'UTC',
  onlineWindowMs = 50_000,
  visitDedupeMs = 30 * 60_000,
  saveDelayMs = 2_000,
  clock = () => Date.now(),
} = {}) {
  const file = path.join(dataDir, 'stats.json');
  const effectiveTimeZone = typeof timeZone === 'string' && timeZone.trim() ? timeZone.trim() : 'UTC';
  let totalVisits = 0;
  let dailyVisits = {};

  try {
    const raw = JSON.parse(fs.readFileSync(file, 'utf8'));
    if (Number.isFinite(raw?.totalVisits) && raw.totalVisits >= 0) {
      totalVisits = Math.floor(raw.totalVisits);
    }
    if (raw?.dailyVisits && typeof raw.dailyVisits === 'object' && !Array.isArray(raw.dailyVisits)) {
      for (const [day, count] of Object.entries(raw.dailyVisits)) {
        if (DATE_KEY_RE.test(day) && Number.isFinite(count) && count >= 0) {
          dailyVisits[day] = Math.floor(count);
        }
      }
    }
  } catch {
    /* first run or unreadable file: start from zero */
  }

  /** visitorId -> last heartbeat timestamp */
  const online = new Map();
  /** visitorId -> last time a visit was counted */
  const counted = new Map();
  let saveTimer = null;

  function trimDailyVisits() {
    const days = Object.keys(dailyVisits).sort();
    while (days.length > MAX_DAILY_DAYS) {
      const oldest = days.shift();
      delete dailyVisits[oldest];
    }
  }
  trimDailyVisits();

  function prune(now = clock()) {
    const onlineCutoff = now - onlineWindowMs * 4;
    for (const [id, seen] of online) {
      if (seen < onlineCutoff) online.delete(id);
    }
    const countCutoff = now - visitDedupeMs;
    for (const [id, at] of counted) {
      if (at < countCutoff) counted.delete(id);
    }
  }

  function snapshot(now = clock()) {
    prune(now);
    let onlineNow = 0;
    for (const seen of online.values()) {
      if (now - seen <= onlineWindowMs) onlineNow += 1;
    }
    const today = statsDayKey(now, effectiveTimeZone);
    return {
      totalVisits,
      visitsToday: dailyVisits[today] || 0,
      onlineNow,
      day: today,
    };
  }

  function persistNow() {
    if (saveTimer) {
      clearTimeout(saveTimer);
      saveTimer = null;
    }
    try {
      fs.mkdirSync(dataDir, { recursive: true });
      const tmp = `${file}.${process.pid}.tmp`;
      fs.writeFileSync(
        tmp,
        JSON.stringify({ totalVisits, dailyVisits, timeZone: effectiveTimeZone, updatedAt: new Date().toISOString() }),
      );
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
    const now = clock();
    prune(now);
    online.set(visitorId, now);
    if (visit && !counted.has(visitorId)) {
      counted.set(visitorId, now);
      totalVisits += 1;
      const today = statsDayKey(now, effectiveTimeZone);
      dailyVisits[today] = (dailyVisits[today] || 0) + 1;
      trimDailyVisits();
      scheduleSave();
    }
    return snapshot(now);
  }

  function flush() {
    persistNow();
  }

  return { presence, snapshot, flush };
}
