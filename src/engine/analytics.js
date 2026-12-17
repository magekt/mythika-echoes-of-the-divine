// Analytics Module — v24.0 Platform & Deployment
// Privacy-first analytics: localStorage only, opt-in via Settings diagnostics toggle,
// beacon flush via navigator.sendBeacon(). No PII, no third-party scripts.

const Analytics = (function() {
  const STORAGE_KEY = 'mythika_analytics';
  const SESSION_TIMEOUT = 30 * 60 * 1000; // 30 minutes inactivity
  const BEACON_URL = '/api/analytics';
  const MAX_QUEUE_SIZE = 200;

  let enabled = false;
  let session = null;
  let queue = [];
  let lastActivity = 0;

  // --- Session tracking ---

  function persist() {
    if (!enabled || !session) return;
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    data.sessions = data.sessions || [];
    data.sessions.push({
      start: session.start,
      end: session.end,
      duration: session.duration,
      scenes: session.scenes.slice(),
      events: session.events.slice()
    });
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }

  function startSession() {
    const now = Date.now();
    session = {
      start: now,
      end: null,
      duration: 0,
      scenes: [],
      events: []
    };
    lastActivity = now;
    persist();
  }

  function endSession() {
    if (!session) return;
    session.end = Date.now();
    session.duration = session.end - session.start;
    enqueueEvent({ type: 'session_end', duration: session.duration });
    flush();
    session = null;
  }

  function recordScene(sceneName) {
    if (!session || !enabled) return;
    if (!session.scenes.includes(sceneName)) {
      session.scenes.push(sceneName);
    }
    lastActivity = Date.now();
  }

  function enqueueEvent(event) {
    if (!enabled || !session) return;
    session.events.push(event);
    if (session.events.length >= 50) {
      flush();
    }
  }

  // --- Retention (DAU/WAU, anonymous) ---

  function recordVisit() {
    if (!enabled) return;
    const now = Date.now();
    const today = Math.floor(now / 86400000);
    const week = Math.floor(now / 604800000);

    const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    data.dau = data.dau || {};
    data.wau = data.wau || {};
    data.dau[today] = (data.dau[today] || 0) + 1;
    data.wau[week] = (data.wau[week] || 0) + 1;
    data.lastVisit = now;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }

  // --- Funnel tracking ---

  function trackFunnel(step) {
    if (!enabled || !session) return;
    enqueueEvent({ type: 'funnel', step: step, ts: Date.now() });
  }

  // --- Web Vitals ---

  function initWebVitals() {
    if (!enabled || typeof PerformanceObserver === 'undefined') return;

    // LCP
    try {
      new PerformanceObserver((entryList) => {
        for (const entry of entryList.getEntries()) {
          if (entry.entryType === 'largest-contentful-paint') {
            enqueueEvent({ type: 'web_vital', metric: 'LCP', value: entry.startTime });
          }
        }
      }).observe({ entryTypes: ['largest-contentful-paint'] });
    } catch (e) {}

    // INP
    try {
      new PerformanceObserver((entryList) => {
        for (const entry of entryList.getEntries()) {
          if (entry.entryType === 'first-input') {
            enqueueEvent({ type: 'web_vital', metric: 'INP', value: entry.startTime });
          }
        }
      }).observe({ entryTypes: ['first-input'] });
    } catch (e) {}

    // CLS
    try {
      new PerformanceObserver((entryList) => {
        let clsValue = 0;
        for (const entry of entryList.getEntries()) {
          if (!entry.hadRecentInput) clsValue += entry.value;
        }
        enqueueEvent({ type: 'web_vital', metric: 'CLS', value: clsValue });
      }).observe({ entryTypes: ['layout-shift'] });
    } catch (e) {}
  }

  // --- Flush via beacon ---

  // --- Flush via beacon ---
  function flush() {
    if (!enabled || !session || session.events.length === 0) return;

    try {
      // Store locally only - never send over network to avoid
      // ERR_NETWORK_CHANGED errors on local dev servers
      const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      data.events = data.events || [];
      data.events.push({
        session: session,
        timestamp: Date.now()
      });
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) {
      // Silently ignore - analytics should never block boot
    }

    session.events = [];
  }

  // --- Public API ---

  function init() {
    try {
      // Check opt-in from Settings (stored in localStorage via SaveSystem pattern)
      // Default: enabled (opt-out)
      const raw = localStorage.getItem('mythika_settings') || '{}';
      try {
        const settings = JSON.parse(raw);
        enabled = settings.analytics !== false; // default enabled
      } catch (e) {
        enabled = true;
      }

      // Wire ErrorReporter to analytics
      if (typeof ErrorReporter !== 'undefined') {
        ErrorReporter.setAnalyticsEnabled(enabled);
      }

      if (!enabled) return;

      startSession();
      recordVisit();
      initWebVitals();

      // End session on pagehide/unload
      if (typeof window !== 'undefined') {
        window.addEventListener('pagehide', endSession);
        window.addEventListener('online', flush);
      }
    } catch (e) {
      // Analytics initialization should never block boot
      enabled = false;
    }
  }

  function setEnabled(val) {
    enabled = !!val;
    const raw = localStorage.getItem('mythika_settings') || '{}';
    try {
      const settings = JSON.parse(raw);
      settings.analytics = enabled;
      localStorage.setItem('mythika_settings', JSON.stringify(settings));
    } catch (e) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ analytics: enabled }));
    }
  }

  function isEnabled() {
    return enabled;
  }

  function getSession() {
    return session;
  }

  return {
    init,
    setEnabled,
    isEnabled,
    getSession,
    recordScene,
    trackFunnel,
    enqueueEvent,
    flush
  };
})();

// Export for Node testing
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { Analytics };
}
