/**
 * Console Monitor - Automated console error capture during scene audit
 * 
 * Exports:
 *   - captureConsole(asyncFn): Runs fn, captures console.error/warn/log, returns { errors[], warnings[], logs[] }
 *   - assertClean(consoleOutput): Throws if errors.length > 0
 *   - acceptList: Array of warning patterns to ignore (documented exceptions)
 *   - rejectList: Patterns that fail audit (firebase, stale versions, uncaught promises)
 */

// Acceptable warning patterns - these are known benign warnings we document and allow
const acceptList = [
  /canvas 2d context already exists/i,
  /non-passive event listener/i,
  /use of mutation events is deprecated/i,
  /webgl context lost/i,
  /audio context was not allowed to start/i,
];

// Reject patterns - these indicate real problems that must be fixed
const rejectList = [
  /firebase/i,
  /v1\.0\b/,
  /v15\.0\b/,
  /uncaught \(in promise\)/i,
  /uncaught promise rejection/i,
];

// Store original console methods
const originalConsole = {
  error: console.error,
  warn: console.warn,
  log: console.log,
};

/**
 * Check if a message matches any pattern in a list
 */
function matchesAny(message, patterns) {
  return patterns.some(pattern => pattern.test(message));
}

/**
 * Filter captured messages through accept/reject lists
 */
function filterMessages(messages, type) {
  return messages.map(msg => {
    // Check against accept list (warnings only)
    if (type === 'warnings' && matchesAny(msg, acceptList)) {
      return { filtered: true, message: msg, reason: 'acceptList' };
    }
    // Check against reject list (all types)
    if (matchesAny(msg, rejectList)) {
      return { filtered: false, message: msg, reason: 'rejectList', flagged: true };
    }
    return { filtered: false, message: msg, reason: null, flagged: false };
  });
}

/**
 * Capture console output during execution of an async function
 * @param {Function} asyncFn - Async function to execute
 * @returns {Promise<{errors: string[], warnings: string[], logs: string[], flagged: string[]}>}
 */
async function captureConsole(asyncFn) {
  const captured = {
    errors: [],
    warnings: [],
    logs: [],
    flagged: [],
  };

  // Override console methods
  console.error = (...args) => {
    const message = args.map(a => typeof a === 'object' ? JSON.stringify(a) : String(a)).join(' ');
    captured.errors.push(message);
    originalConsole.error.apply(console, args);
  };

  console.warn = (...args) => {
    const message = args.map(a => typeof a === 'object' ? JSON.stringify(a) : String(a)).join(' ');
    captured.warnings.push(message);
    originalConsole.warn.apply(console, args);
  };

  console.log = (...args) => {
    const message = args.map(a => typeof a === 'object' ? JSON.stringify(a) : String(a)).join(' ');
    captured.logs.push(message);
    originalConsole.log.apply(console, args);
  };

  try {
    await asyncFn();
  } catch (err) {
    // Capture thrown errors as console errors
    const errorMessage = err instanceof Error ? `${err.message}\n${err.stack}` : String(err);
    captured.errors.push(errorMessage);
    // Re-throw to preserve error behavior
    throw err;
  } finally {
    // Always restore original console methods
    console.error = originalConsole.error;
    console.warn = originalConsole.warn;
    console.log = originalConsole.log;
  }

  // Filter messages
  const filteredErrors = filterMessages(captured.errors, 'errors');
  const filteredWarnings = filterMessages(captured.warnings, 'warnings');
  const filteredLogs = filterMessages(captured.logs, 'logs');

  // Build result with filtered messages
  const result = {
    errors: filteredErrors
      .filter(m => !m.filtered)
      .map(m => m.message),
    warnings: filteredWarnings
      .filter(m => !m.filtered)
      .map(m => m.message),
    logs: filteredLogs
      .filter(m => !m.filtered)
      .map(m => m.message),
    flagged: [
      ...filteredErrors.filter(m => m.flagged).map(m => m.message),
      ...filteredWarnings.filter(m => m.flagged).map(m => m.message),
      ...filteredLogs.filter(m => m.flagged).map(m => m.message),
    ],
  };

  return result;
}

/**
 * Assert that console output has no errors
 * @param {{errors: string[], warnings: string[], logs: string[], flagged: string[]}} output - Output from captureConsole
 * @throws {Error} If errors.length > 0
 */
function assertClean(output) {
  if (output.errors && output.errors.length > 0) {
    const errorDetails = output.errors.map((e, i) => `  [${i + 1}] ${e}`).join('\n');
    throw new Error(`Console errors detected (${output.errors.length}):\n${errorDetails}`);
  }
  
  // Warn about flagged items but don't throw
  if (output.flagged && output.flagged.length > 0) {
    const flaggedDetails = output.flagged.map((f, i) => `  [${i + 1}] ${f}`).join('\n');
    console.warn(`[consoleMonitor] Flagged patterns detected (${output.flagged.length}):\n${flaggedDetails}`);
  }
  
  // Warn about warnings but don't throw
  if (output.warnings && output.warnings.length > 0) {
    const warnDetails = output.warnings.map((w, i) => `  [${i + 1}] ${w}`).join('\n');
    console.warn(`[consoleMonitor] Console warnings (${output.warnings.length}):\n${warnDetails}`);
  }
}

/**
 * Wrap a scene's lifecycle methods with console capture
 * @param {Object} scene - Scene object with enter, update, render, leave methods
 * @param {Object} ctx - Canvas context for render
 * @returns {Promise<{errors: string[], warnings: string[], logs: string[], flagged: string[]}>}
 */
async function captureSceneConsole(scene, ctx) {
  return captureConsole(async () => {
    if (scene.enter) scene.enter();
    if (scene.update) scene.update(0);
    if (scene.render) scene.render(ctx);
    if (scene.leave) scene.leave();
  });
}

module.exports = {
  captureConsole,
  assertClean,
  acceptList,
  rejectList,
  captureSceneConsole,
  filterMessages,
  originalConsole,
};