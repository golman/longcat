const KEY = 'longcat-snake-telemetry';
const LIMIT = 200;

let events = [];

export function loadTelemetry() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || '[]');
    events = Array.isArray(raw) ? raw.slice(-LIMIT) : [];
  } catch {
    events = [];
  }
  return events;
}

export function saveTelemetry() {
  try {
    localStorage.setItem(KEY, JSON.stringify(events.slice(-LIMIT)));
  } catch {
    /* ignore */
  }
}

export function recordEvent(type, payload = {}) {
  events.push({ type, payload, ts: Date.now() });
  if (events.length > LIMIT) events = events.slice(-LIMIT);
  saveTelemetry();
}

export function getEvents() {
  return events.slice();
}

/** Удаляет все собранные события телеметрии. */
export function clearTelemetry() {
  events = [];
  try {
    localStorage.removeItem('longcat-snake-telemetry');
  } catch {
    /* ignore */
  }
}

function average(values) {
  if (!values.length) return 0;
  return Math.round(values.reduce((a, b) => a + b, 0) / values.length);
}

export function getSummary() {
  const runs = events.filter((e) => e.type === 'run_end');
  const scores = runs.map((e) => (e.payload && Number(e.payload.score)) || 0);
  const lengths = runs.map((e) => (e.payload && Number(e.payload.length)) || 0);
  const times = runs.map((e) => (e.payload && Number(e.payload.time)) || 0);
  const deathsByLevel = {};
  const byReason = {};
  for (const e of runs) {
    const p = e.payload || {};
    const reason = p.reason || 'unknown';
    byReason[reason] = (byReason[reason] || 0) + 1;
    if (reason !== 'won' && reason !== 'time') {
      const level = Number(p.level) || 1;
      deathsByLevel[level] = (deathsByLevel[level] || 0) + 1;
    }
  }
  return {
    runs: runs.length,
    avgScore: average(scores),
    bestScore: scores.length ? Math.max(...scores) : 0,
    avgLength: average(lengths),
    avgTime: average(times),
    deathsByLevel,
    byReason,
  };
}

/** Готовит JSON для скачивания: сводка и все события. */
export function telemetryExport() {
  return JSON.stringify({ summary: getSummary(), events: getEvents() }, null, 2);
}
