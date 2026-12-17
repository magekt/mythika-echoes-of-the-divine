/**
 * Version Bump Tests
 * Verifies v23.0 version references across all version files
 * V23QA-07: Version bump to v23.0 and git tag created
 */

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

test('manifest.json has version 23.0.0', () => {
  const manifest = JSON.parse(fs.readFileSync('manifest.json', 'utf-8'));
  assert.equal(manifest.version, '23.0.0', 'manifest.json version should be "23.0.0"');
});

test('save.js has SAVE_VERSION = 23', () => {
  const saveJs = fs.readFileSync('src/systems/save.js', 'utf-8');
  assert.ok(saveJs.includes('SAVE_VERSION = 23'), 'save.js should define SAVE_VERSION = 23');
});

test('title.js displays v23.0', () => {
  const titleJs = fs.readFileSync('src/scenes/title.js', 'utf-8');
  assert.ok(titleJs.includes("'v23.0 - A Mythic Idle RPG'") || titleJs.includes('"v23.0 - A Mythic Idle RPG"'),
    'title.js should display v23.0 version string');
});

test('all version references are consistent', () => {
  const manifest = JSON.parse(fs.readFileSync('manifest.json', 'utf-8'));
  const saveJs = fs.readFileSync('src/systems/save.js', 'utf-8');
  const titleJs = fs.readFileSync('src/scenes/title.js', 'utf-8');

  // manifest version is 23.0.0
  assert.equal(manifest.version, '23.0.0');

  // save.js SAVE_VERSION should be 23 (matching the minor version of 23.0.0)
  assert.ok(saveJs.includes('SAVE_VERSION = 23'), 'save.js SAVE_VERSION should be 23');

  // title.js should display v23.0
  assert.ok(titleJs.includes('v23.0'), 'title.js should include v23.0 version string');
});
