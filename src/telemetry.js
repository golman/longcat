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

export function getSummary() {
  const runs = events.filter((e) => e.type === 'run_end');
  const scores = runs.map((e) => (e.payload && Number(e.payload.score)) || 0);
  const total = scores.reduce((a, b) => a + b, 0);
  return {
    runs: runs.length,
    avgScore: runs.length ? Math.round(total / runs.length) : 0,
    bestScore: scores.length ? Math.max(...scores) : 0,
  };
}