// PWA Audit Tool - validates manifest.json and service worker compliance
// Run with: node tools/pwaAudit.js

import fs from 'node:fs';
import path from 'node:path';

const PROJECT_ROOT = '/Users/admin/Documents/Deepankar Project/dragonSword_EXPMinima';

function loadManifest() {
  const manifestPath = path.join(PROJECT_ROOT, 'manifest.json');
  const content = fs.readFileSync(manifestPath, 'utf-8');
  return JSON.parse(content);
}

function loadServiceWorker() {
  const swPath = path.join(PROJECT_ROOT, 'sw.js');
  return fs.readFileSync(swPath, 'utf-8');
}

function loadIndexHtml() {
  const htmlPath = path.join(PROJECT_ROOT, 'index.html');
  return fs.readFileSync(htmlPath, 'utf-8');
}

function loadMainJs() {
  const mainPath = path.join(PROJECT_ROOT, 'src/main.js');
  return fs.readFileSync(mainPath, 'utf-8');
}

function checkFileExists(filePath) {
  return fs.existsSync(path.join(PROJECT_ROOT, filePath));
}

export function auditManifest() {
  const manifest = loadManifest();
  const results = {
    passed: [],
    failed: [],
    warnings: []
  };

  // Required fields
  const requiredFields = [
    'name', 'short_name', 'start_url', 'display', 
    'theme_color', 'background_color', 'icons'
  ];

  for (const field of requiredFields) {
    if (manifest[field]) {
      results.passed.push(`✓ manifest.${field} present`);
    } else {
      results.failed.push(`✗ manifest.${field} MISSING`);
    }
  }

  // Validate display value
  if (manifest.display && ['standalone', 'fullscreen', 'minimal-ui', 'browser'].includes(manifest.display)) {
    results.passed.push(`✓ manifest.display = "${manifest.display}" (valid)`);
  } else if (manifest.display) {
    results.failed.push(`✗ manifest.display = "${manifest.display}" (invalid)`);
  }

  // Validate color format
  for (const colorField of ['theme_color', 'background_color']) {
    if (manifest[colorField] && /^#[0-9a-fA-F]{6}$/.test(manifest[colorField])) {
      results.passed.push(`✓ manifest.${colorField} = "${manifest[colorField]}" (valid hex)`);
    } else if (manifest[colorField]) {
      results.failed.push(`✗ manifest.${colorField} = "${manifest[colorField]}" (invalid hex format)`);
    }
  }

  // Icons validation
  if (Array.isArray(manifest.icons)) {
    results.passed.push(`✓ manifest.icons is array (${manifest.icons.length} icons)`);
    
    const has192 = manifest.icons.some(i => i.sizes === '192x192');
    const has512 = manifest.icons.some(i => i.sizes === '512x512');
    
    if (has192) results.passed.push('✓ 192x192 icon present');
    else results.failed.push('✗ 192x192 icon MISSING');
    
    if (has512) results.passed.push('✓ 512x512 icon present');
    else results.failed.push('✗ 512x512 icon MISSING');

    // Check maskable purpose
    for (const icon of manifest.icons) {
      const hasMaskable = icon.purpose && icon.purpose.includes('maskable');
      if (hasMaskable) {
        results.passed.push(`✓ ${icon.sizes} icon has maskable purpose`);
      } else {
        results.failed.push(`✗ ${icon.sizes} icon MISSING maskable purpose`);
      }

      // Check icon file exists
      if (icon.src && checkFileExists(icon.src)) {
        results.passed.push(`✓ ${icon.src} exists on disk`);
      } else if (icon.src) {
        results.failed.push(`✗ ${icon.src} MISSING from disk`);
      }
    }
  } else {
    results.failed.push('✗ manifest.icons is not an array');
  }

  // Version
  if (manifest.version) {
    results.passed.push(`✓ manifest.version = "${manifest.version}"`);
  } else {
    results.warnings.push('⚠ manifest.version not set');
  }

  // Orientation
  if (manifest.orientation) {
    results.passed.push(`✓ manifest.orientation = "${manifest.orientation}"`);
  } else {
    results.warnings.push('⚠ manifest.orientation not set');
  }

  // Scope
  if (manifest.scope) {
    results.passed.push(`✓ manifest.scope = "${manifest.scope}"`);
  } else {
    results.warnings.push('⚠ manifest.scope not set');
  }

  return results;
}

export function auditSW() {
  const sw = loadServiceWorker();
  const results = {
    passed: [],
    failed: [],
    warnings: []
  };

  // Check precache list completeness
  const criticalAssets = [
    'index.html',
    'manifest.json',
    'src/engine/game.js',
    'src/engine/renderer.js',
    'src/engine/input.js',
    'src/main.js',
    'styles/game.css'
  ];

  for (const asset of criticalAssets) {
    if (sw.includes(asset)) {
      results.passed.push(`✓ SW precaches ${asset}`);
    } else {
      results.failed.push(`✗ SW MISSING precache for ${asset}`);
    }
  }

  // Check activate() calls clients.claim()
  if (sw.includes('clients.claim()')) {
    results.passed.push('✓ activate() calls clients.claim()');
  } else {
    results.failed.push('✗ activate() MISSING clients.claim()');
  }

  // Check install uses skipWaiting
  if (sw.includes('skipWaiting')) {
    results.passed.push('✓ install calls skipWaiting()');
  } else {
    results.failed.push('✗ install MISSING skipWaiting()');
  }

  // Check fetch handler strategy
  if (sw.includes('index.html') && sw.includes('fetch')) {
    // Check network-first for index.html - look for the specific pattern
    if (sw.match(/url\.endsWith\(['"]\/index\.html['"]\)/) && sw.includes('fetch(e.request)') && sw.includes('.catch')) {
      results.passed.push('✓ fetch uses network-first for index.html');
    } else {
      results.warnings.push('⚠ fetch strategy for index.html unclear');
    }
  }

  // Check cache-first for assets with offline fallback
  if (sw.includes('caches.match') && sw.includes('navigate') && sw.includes('index.html')) {
    results.passed.push('✓ fetch has offline fallback for navigation');
  } else {
    results.failed.push('✗ fetch MISSING offline fallback for navigation');
  }

  // Check activate cleans old caches
  if (sw.includes('caches.keys') && sw.includes('caches.delete')) {
    results.passed.push('✓ activate cleans old caches');
  } else {
    results.failed.push('✗ activate MISSING old cache cleanup');
  }

  // Check tolerant precache (Promise.all with catch)
  if (sw.includes('Promise.all') && sw.includes('.catch')) {
    results.passed.push('✓ install uses tolerant precache (handles missing files)');
  } else {
    results.warnings.push('⚠ precache may not tolerate missing files');
  }

  // Check cache version
  const versionMatch = sw.match(/const CACHE = ['"]([^'"]+)['"]/);
  if (versionMatch) {
    results.passed.push(`✓ SW cache version: ${versionMatch[1]}`);
  } else {
    results.warnings.push('⚠ SW cache version not found');
  }

  return results;
}

export function auditIntegration() {
  const html = loadIndexHtml();
  const mainJs = loadMainJs();
  const results = {
    passed: [],
    failed: [],
    warnings: []
  };

  // Check manifest link
  if (html.includes('rel="manifest"') && html.includes('manifest.json')) {
    results.passed.push('✓ index.html links manifest.json');
  } else {
    results.failed.push('✗ index.html MISSING manifest link');
  }

  // Check theme-color meta
  if (html.includes('name="theme-color"') && html.match(/content="#[0-9a-fA-F]{6}"/)) {
    results.passed.push('✓ index.html has theme-color meta');
  } else {
    results.failed.push('✗ index.html MISSING theme-color meta');
  }

  // Check SW registration
  if (mainJs.includes('serviceWorker.register') && mainJs.includes('sw.js')) {
    results.passed.push('✓ main.js registers sw.js');
  } else {
    results.failed.push('✗ main.js MISSING sw.js registration');
  }

  // Check apple-touch-icon
  if (html.includes('apple-touch-icon')) {
    results.passed.push('✓ index.html has apple-touch-icon');
  } else {
    results.warnings.push('⚠ index.html missing apple-touch-icon');
  }

  return results;
}

export function runFullAudit() {
  console.log('╔══════════════════════════════════════════════════════════════╗');
  console.log('║                    PWA COMPLIANCE AUDIT                        ║');
  console.log('╚══════════════════════════════════════════════════════════════╝\n');

  const manifestResults = auditManifest();
  const swResults = auditSW();
  const integrationResults = auditIntegration();

  const allResults = [
    { name: 'Manifest', results: manifestResults },
    { name: 'Service Worker', results: swResults },
    { name: 'Integration', results: integrationResults }
  ];

  let totalPassed = 0;
  let totalFailed = 0;
  let totalWarnings = 0;

  for (const { name, results } of allResults) {
    console.log(`\n┌─ ${name} ──────────────────────────────────────────────┐`);
    for (const msg of results.passed) {
      console.log(`│ ${msg}`);
      totalPassed++;
    }
    for (const msg of results.failed) {
      console.log(`│ ${msg}`);
      totalFailed++;
    }
    for (const msg of results.warnings) {
      console.log(`│ ${msg}`);
      totalWarnings++;
    }
    console.log('└────────────────────────────────────────────────────────┘');
  }

  console.log('\n╔══════════════════════════════════════════════════════════════╗');
  console.log('║                         SUMMARY                                ║');
  console.log('╠══════════════════════════════════════════════════════════════╣');
  console.log(`║  Passed:   ${String(totalPassed).padStart(3)}                                            ║`);
  console.log(`║  Failed:   ${String(totalFailed).padStart(3)}                                            ║`);
  console.log(`║  Warnings: ${String(totalWarnings).padStart(3)}                                            ║`);
  console.log('╚══════════════════════════════════════════════════════════════╝');

  if (totalFailed > 0) {
    console.log('\n❌ AUDIT FAILED - Fix the issues above\n');
    process.exit(1);
  } else {
    console.log('\n✅ AUDIT PASSED - All checks passed\n');
    process.exit(0);
  }
}

// Run if called directly
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
const currentFilePath = fileURLToPath(import.meta.url);
const scriptPath = process.argv[1];
const resolvedPath = resolve(scriptPath);
if (currentFilePath === resolvedPath) {
  runFullAudit();
}