// ErrorReporter - Centralized error capture with structured logging and analytics queue
// Phase 169-03: Error Boundaries & Graceful Degradation

globalThis.ErrorReporter = (function() {
  const queue = [];
  const MAX_QUEUE_SIZE = 100;
  let analyticsEnabled = false;

  // Color codes for console output
  const colors = {
    error: 'color: #ff4444; font-weight: bold',
    warn: 'color: #ffaa00; font-weight: bold',
    info: 'color: #44aaff; font-weight: bold',
    dim: 'color: #888888',
    stack: 'color: #888888; font-family: monospace; font-size: 11px',
    context: 'color: #44aaff',
    time: 'color: #888888'
  };

  function capture(error, context = {}) {
    const report = {
      timestamp: Date.now(),
      isoTime: new Date().toISOString(),
      error: error.message || String(error),
      stack: error.stack || '',
      name: error.name || 'Error',
      context: {
        scene: context.scene || 'unknown',
        userAction: context.userAction || 'none',
        gameState: context.gameState ? sanitizeState(context.gameState) : {},
        phase: context.phase || 'runtime'
      },
      userAgent: (typeof navigator !== 'undefined' && navigator.userAgent) || 'unknown',
      url: (typeof window !== 'undefined' && window.location && window.location.href) || 'unknown'
    };

    logToConsole(report);
    
    if (analyticsEnabled) {
      queue.push(report);
      // Cap queue to prevent memory exhaustion
      if (queue.length > MAX_QUEUE_SIZE) {
        queue.shift(); // Remove oldest entry
      }
    }

    return report;
  }

  function logToConsole(report) {
    // Color-coded grouped console output
    const groupTitle = `%c[ERROR] ${report.context.scene} \u2022 ${report.context.phase}`;
    console.group(groupTitle, colors.error);
    console.log('%cMessage:', colors.error, report.error);
    console.log('%cStack:', colors.stack, report.stack);
    console.log('%cContext:', colors.context, report.context);
    console.log('%cTime:', colors.time, report.isoTime);
    console.log('%cUser Agent:', colors.dim, report.userAgent);
    console.log('%cURL:', colors.dim, report.url);
    console.groupEnd();
  }

  function sanitizeState(state) {
    // Remove circular refs, functions, large objects
    // Return safe subset: player level, zone, party, gold, etc.
    const seen = new WeakSet();
    const maxArrayLength = 50;
    const maxStringLength = 500;

    function sanitize(value, depth = 0) {
      if (depth > 10) return '[Max Depth]';
      
      if (value === null || value === undefined) return value;
      
      const type = typeof value;
      if (type === 'function') return '[Function]';
      if (type === 'symbol') return '[Symbol]';
      if (type !== 'object') {
        if (type === 'string' && value.length > maxStringLength) {
          return value.slice(0, maxStringLength) + '...[truncated]';
        }
        return value;
      }

      // Handle circular references
      if (seen.has(value)) return '[Circular]';
      seen.add(value);

      // Handle arrays
      if (Array.isArray(value)) {
        if (value.length > maxArrayLength) {
          return value.slice(0, maxArrayLength).map(v => sanitize(v, depth + 1)).concat(['...[truncated ' + (value.length - maxArrayLength) + ' more]']);
        }
        return value.map(v => sanitize(v, depth + 1));
      }

      // Handle plain objects
      const result = {};
      const keys = Object.keys(value);
      for (const key of keys) {
        // Skip internal/private properties
        if (key.startsWith('_') || key.startsWith('$')) continue;
        
        const val = value[key];
        const valType = typeof val;
        
        if (valType === 'function') {
          result[key] = '[Function]';
        } else if (valType === 'object' && val !== null) {
          result[key] = sanitize(val, depth + 1);
        } else if (valType === 'string' && val.length > maxStringLength) {
          result[key] = val.slice(0, maxStringLength) + '...[truncated]';
        } else {
          result[key] = val;
        }
      }
      
      seen.delete(value);
      return result;
    }

    // Only include gameplay-relevant fields
    const allowedKeys = [
      'player', 'party', 'inventory', 'gold', 'karma', 'scene',
      'currentZone', 'settings', 'achievements', 'statistics',
      'realm', 'realmStage', 'rebirthCount', 'ashramLevel',
      'perks', 'equippedAuras', 'spiritBeasts', 'activeBeast',
      'zoneProgress', 'zoneRewardLedger', 'totalPlayTime',
      'flags', 'encounters', 'affinity', 'beastBond'
    ];

    const filtered = {};
    for (const key of allowedKeys) {
      if (state[key] !== undefined) {
        filtered[key] = state[key];
      }
    }

    return sanitize(filtered);
  }

  async function flush() {
    if (queue.length === 0) return { sent: 0, success: true };
    
    const toSend = [...queue];
    queue.length = 0; // Clear queue immediately
    
    try {
      const payload = JSON.stringify({ errors: toSend, ts: Date.now() });
      if (navigator.sendBeacon) {
        navigator.sendBeacon('/api/errors', payload);
      } else {
        fetch('/api/errors', { method: 'POST', body: payload, keepalive: true }).catch(() => {});
      }
      console.log('[ErrorReporter] Flushed', toSend.length, 'errors via beacon');
      return { sent: toSend.length, success: true };
    } catch (err) {
      // On failure, restore queue
      queue.unshift(...toSend);
      console.error('[ErrorReporter] Flush failed:', err);
      return { sent: 0, success: false, error: err.message };
    }
  }

  function setAnalyticsEnabled(enabled) {
    analyticsEnabled = !!enabled;
    // Don't clear queue when disabled - just stop adding new entries
  }

  function clearQueue() {
    queue.length = 0;
  }

  function getQueue() {
    return [...queue];
  }

  function getQueueLength() {
    return queue.length;
  }

  // Public API
  return {
    capture,
    logToConsole,
    sanitizeState,
    flush,
    setAnalyticsEnabled,
    getQueue,
    getQueueLength,
    clearQueue,
    // Expose for testing/debugging
    get queue() { return queue; },
    get analyticsEnabled() { return analyticsEnabled; }
  };
})();

// Export for Node testing
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { ErrorReporter: globalThis.ErrorReporter };
}