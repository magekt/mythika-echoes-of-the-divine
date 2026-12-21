// PWA compliance tests
// Run with: node --test tests/pwa.test.js

import { describe, it, before, after } from 'node:test';
import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Repo-relative root (import.meta.dirname is not safe on CI's Node 20).
const PROJECT_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

describe('PWA Manifest Compliance', () => {
  let manifest;

  before(() => {
    const manifestPath = path.join(PROJECT_ROOT, 'manifest.json');
    const content = fs.readFileSync(manifestPath, 'utf-8');
    manifest = JSON.parse(content);
  });

  it('has required field: name', () => {
    assert.ok(manifest.name, 'manifest.name is required');
    assert.strictEqual(typeof manifest.name, 'string');
  });

  it('has required field: short_name', () => {
    assert.ok(manifest.short_name, 'manifest.short_name is required');
    assert.strictEqual(typeof manifest.short_name, 'string');
  });

  it('has required field: start_url', () => {
    assert.ok(manifest.start_url, 'manifest.start_url is required');
    assert.strictEqual(typeof manifest.start_url, 'string');
  });

  it('has required field: display', () => {
    assert.ok(manifest.display, 'manifest.display is required');
    assert.ok(['standalone', 'fullscreen', 'minimal-ui', 'browser'].includes(manifest.display));
  });

  it('has required field: theme_color', () => {
    assert.ok(manifest.theme_color, 'manifest.theme_color is required');
    assert.match(manifest.theme_color, /^#[0-9a-fA-F]{6}$/);
  });

  it('has required field: background_color', () => {
    assert.ok(manifest.background_color, 'manifest.background_color is required');
    assert.match(manifest.background_color, /^#[0-9a-fA-F]{6}$/);
  });

  it('has icons array with at least 192x192 and 512x512', () => {
    assert.ok(Array.isArray(manifest.icons), 'manifest.icons must be an array');
    assert.ok(manifest.icons.length >= 2, 'need at least 2 icons');
    
    const sizes = manifest.icons.map(i => i.sizes).join(' ');
    assert.match(sizes, /192x192/, 'missing 192x192 icon');
    assert.match(sizes, /512x512/, 'missing 512x512 icon');
  });

  it('192x192 icon has maskable purpose', () => {
    const icon192 = manifest.icons.find(i => i.sizes === '192x192');
    assert.ok(icon192, '192x192 icon must exist');
    assert.ok(icon192.purpose, '192x192 icon must have purpose');
    assert.match(icon192.purpose, /maskable/, '192x192 icon must have maskable purpose');
  });

  it('512x512 icon has maskable purpose', () => {
    const icon512 = manifest.icons.find(i => i.sizes === '512x512');
    assert.ok(icon512, '512x512 icon must exist');
    assert.ok(icon512.purpose, '512x512 icon must have purpose');
    assert.match(icon512.purpose, /maskable/, '512x512 icon must have maskable purpose');
  });

  it('icon files exist on disk', () => {
    for (const icon of manifest.icons) {
      const iconPath = path.join(PROJECT_ROOT, icon.src);
      assert.ok(fs.existsSync(iconPath), `icon file missing: ${icon.src}`);
    }
  });
});

describe('Service Worker Compliance', () => {
  let swContent;

  before(() => {
    const swPath = path.join(PROJECT_ROOT, 'sw.js');
    swContent = fs.readFileSync(swPath, 'utf-8');
  });

  it('precaches index.html', () => {
    assert.match(swContent, /index\.html/, 'sw.js must precache index.html');
  });

  it('precaches manifest.json', () => {
    assert.match(swContent, /manifest\.json/, 'sw.js must precache manifest.json');
  });

  it('precaches all src/**/*.js files', () => {
    // Check that ASSETS array includes src/ paths
    assert.match(swContent, /src\/engine\//, 'must precache src/engine/');
    assert.match(swContent, /src\/data\//, 'must precache src/data/');
    assert.match(swContent, /src\/systems\//, 'must precache src/systems/');
    assert.match(swContent, /src\/scenes\//, 'must precache src/scenes/');
    assert.match(swContent, /src\/ui\//, 'must precache src/ui/');
  });

  it('precaches css files', () => {
    assert.match(swContent, /\.css/, 'must precache css files');
  });

  it('activate() calls clients.claim()', () => {
    assert.match(swContent, /clients\.claim\(\)/, 'activate must call clients.claim()');
  });

  it('fetch handler uses network-first for navigation (index.html)', () => {
    // Check that fetch handler has special case for index.html that fetches from network first
    assert.match(swContent, /url\.endsWith\(['"]\/index\.html['"]\)/, 'must check for index.html URL');
    assert.match(swContent, /fetch\(e\.request\)/, 'must fetch from network');
    assert.match(swContent, /\.catch\(.*caches\.match.*index\.html/, 'must fallback to cache on network failure');
  });

  it('fetch handler uses cache-first for assets with offline fallback', () => {
    assert.match(swContent, /caches\.match/, 'must check cache first');
    assert.match(swContent, /navigate.*caches\.match|caches\.match.*navigate/, 'must fallback to index.html for navigation');
  });

  it('activate() cleans up old caches', () => {
    assert.match(swContent, /caches\.keys.*filter.*delete|caches\.delete/, 'must clean up old caches on activate');
  });

  it('install uses skipWaiting', () => {
    assert.match(swContent, /skipWaiting/, 'install must call skipWaiting');
  });

  it('tolerant precache - one missing file does not fail install', () => {
    assert.match(swContent, /\.catch.*null|Promise\.all.*map.*catch/, 'precache must tolerate missing files');
  });
});

describe('Index.html PWA Integration', () => {
  let htmlContent;

  before(() => {
    const htmlPath = path.join(PROJECT_ROOT, 'index.html');
    htmlContent = fs.readFileSync(htmlPath, 'utf-8');
  });

  it('links manifest.json', () => {
    assert.match(htmlContent, /rel=["']manifest["'].*href=["']manifest\.json["']/, 'must link manifest.json');
  });

  it('has theme-color meta tag', () => {
    assert.match(htmlContent, /name=["']theme-color["'].*content=["']#[0-9a-fA-F]{6}["']/, 'must have theme-color meta');
  });

  it('registers service worker in main.js', () => {
    const mainPath = path.join(PROJECT_ROOT, 'src/main.js');
    const mainContent = fs.readFileSync(mainPath, 'utf-8');
    assert.match(mainContent, /serviceWorker\.register\(['"]sw\.js['"]\)/, 'main.js must register sw.js');
  });
});

describe('PWA Audit Tool', () => {
  it('tools/pwaAudit.js exists', () => {
    const auditPath = path.join(PROJECT_ROOT, 'tools/pwaAudit.js');
    assert.ok(fs.existsSync(auditPath), 'tools/pwaAudit.js must exist');
  });

  it('exports auditManifest and auditSW functions', () => {
    const auditPath = path.join(PROJECT_ROOT, 'tools/pwaAudit.js');
    const content = fs.readFileSync(auditPath, 'utf-8');
    assert.match(content, /export.*auditManifest/, 'must export auditManifest');
    assert.match(content, /export.*auditSW/, 'must export auditSW');
  });
});