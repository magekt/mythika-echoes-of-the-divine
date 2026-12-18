/**
 * Version Bump Tests
 * Verifies the app release version is consistent across version files.
 * Aligned to v24.0.0 (the last intentional release bump — manifest.json 24.0.0
 * and save.js SAVE_VERSION 24, both from commit 6f1cfa9). title.js was stale at
 * v23.0 and is aligned to v24.0 here. NOTE: the GSD milestone version (v26.0) is
 * a planning construct and is intentionally decoupled from the app release version.
 */

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

test('manifest.json has version 24.0.0', () => {
  const manifest = JSON.parse(fs.readFileSync('manifest.json', 'utf-8'));
  assert.equal(manifest.version, '24.0.0', 'manifest.json version should be "24.0.0"');
});

test('save.js has SAVE_VERSION = 24', () => {
  const saveJs = fs.readFileSync('src/systems/save.js', 'utf-8');
  assert.ok(saveJs.includes('SAVE_VERSION = 24'), 'save.js should define SAVE_VERSION = 24');
});

test('title.js displays v24.0', () => {
  const titleJs = fs.readFileSync('src/scenes/title.js', 'utf-8');
  assert.ok(titleJs.includes("'v24.0 - A Mythic Idle RPG'") || titleJs.includes('"v24.0 - A Mythic Idle RPG"'),
    'title.js should display v24.0 version string');
});

test('all version references are consistent', () => {
  const manifest = JSON.parse(fs.readFileSync('manifest.json', 'utf-8'));
  const saveJs = fs.readFileSync('src/systems/save.js', 'utf-8');
  const titleJs = fs.readFileSync('src/scenes/title.js', 'utf-8');

  // manifest version is 24.0.0
  assert.equal(manifest.version, '24.0.0');

  // save.js SAVE_VERSION should be 24 (matching the minor version of 24.0.0)
  assert.ok(saveJs.includes('SAVE_VERSION = 24'), 'save.js SAVE_VERSION should be 24');

  // title.js should display v24.0
  assert.ok(titleJs.includes('v24.0'), 'title.js should include v24.0 version string');
});