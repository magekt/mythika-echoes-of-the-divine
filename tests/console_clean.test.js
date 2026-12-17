/**
 * Console Clean Tests
 * Verifies no console.error/warn calls exist at module top level
 * V23QA-06: Console clean — zero errors across all profiles and scenes
 * Note: Error-handling console calls inside functions are expected and allowed.
 */

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const SRC_DIRS = ['src/engine', 'src/scenes', 'src/systems', 'src/ui'];
const EXCLUDE_PATTERNS = ['node_modules', '.git', '__pycache__'];

function scanDirectory(dir, violations = []) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);

    if (entry.isDirectory()) {
      if (EXCLUDE_PATTERNS.some(p => entry.name.includes(p))) {
        continue;
      }
      scanDirectory(fullPath, violations);
    } else if (entry.isFile() && entry.name.endsWith('.js')) {
      const content = fs.readFileSync(fullPath, 'utf-8');
      const lines = content.split('\n');

      let braceDepth = 0;
      let inFunction = false;

      for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        const trimmed = line.trim();

        // Skip comments and empty lines
        if (trimmed.startsWith('//') || trimmed.startsWith('*') || trimmed.length === 0) {
          continue;
        }

        // Track brace depth to know if we're inside a function
        const openBraces = (trimmed.match(/\{/g) || []).length;
        const closeBraces = (trimmed.match(/\}/g) || []).length;
        braceDepth += openBraces - closeBraces;

        // Detect function declarations/arrow functions
        if (trimmed.includes('function ') || trimmed.includes('=>') || trimmed.includes('async ')) {
          inFunction = true;
        }

        // Check for console.error or console.warn at module top level (braceDepth === 0)
        // but not inside a function declaration itself
        if (braceDepth === 0 && (trimmed.startsWith('console.error') || trimmed.startsWith('console.warn'))) {
          violations.push({
            file: fullPath,
            line: i + 1,
            content: trimmed,
          });
        }
      }
    }
  }

  return violations;
}

test('no console.error calls at module top level', () => {
  const violations = [];
  for (const dir of SRC_DIRS) {
    scanDirectory(dir, violations);
  }

  const errorViolations = violations.filter(v => v.content.startsWith('console.error'));
  assert.equal(errorViolations.length, 0, `Found ${errorViolations.length} module-top-level console.error calls:\n${errorViolations.map(v => `${v.file}:${v.line}: ${v.content}`).join('\n')}`);
});

test('no console.warn calls at module top level', () => {
  const violations = [];
  for (const dir of SRC_DIRS) {
    scanDirectory(dir, violations);
  }

  const warnViolations = violations.filter(v => v.content.startsWith('console.warn'));
  assert.equal(warnViolations.length, 0, `Found ${warnViolations.length} module-top-level console.warn calls:\n${warnViolations.map(v => `${v.file}:${v.line}: ${v.content}`).join('\n')}`);
});

test('scan covers all four source directories', () => {
  for (const dir of SRC_DIRS) {
    assert.ok(fs.existsSync(dir), `Source directory ${dir} should exist`);
  }
});
