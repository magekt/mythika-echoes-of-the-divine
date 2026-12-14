#!/usr/bin/env node
/**
 * Bundle Audit Script — Analyzes all source files, computes gzipped sizes,
 * identifies bloat (large deps, duplicates, unused exports), and outputs report.
 * 
 * Run with: node tools/bundle-audit.js
 * Exits with code 1 if JS gzipped >500KB or total >1MB.
 */

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const ROOT = path.resolve(__dirname, '..');
const SRC_DIR = path.join(ROOT, 'src');
const INDEX_HTML = path.join(ROOT, 'index.html');
const REPORT_PATH = path.join(__dirname, 'bundle-report.json');

const CONFIG = {
  JS_GZIP_LIMIT: 500 * 1024,      // 500KB
  TOTAL_LIMIT: 1024 * 1024,        // 1MB
  LARGE_FILE_THRESHOLD: 50 * 1024, // 50KB gzipped
  DUPLICATE_MIN_LINES: 10,
  DUPLICATE_MIN_CHARS: 100
};

// --- Utility Functions ---

function gzipSize(content) {
  return zlib.gzipSync(content).length;
}

function readFile(filepath) {
  return fs.readFileSync(filepath, 'utf8');
}

function writeReport(report) {
  fs.writeFileSync(REPORT_PATH, JSON.stringify(report, null, 2));
}

function log(...args) {
  console.log(...args);
}

function warn(...args) {
  console.warn(...args);
}

// --- Analysis Functions ---

function parseIndexHtml() {
  const html = readFile(INDEX_HTML);
  const scriptTags = [];
  
  // Match <script src="src/..."> tags in order
  const regex = /<script\s+src=["']([^"']+)["']>/g;
  let match;
  while ((match = regex.exec(html)) !== null) {
    const src = match[1];
    if (src.startsWith('src/')) {
      scriptTags.push(src);
    }
  }
  return scriptTags;
}

function getAllSrcFiles() {
  const files = [];
  function walk(dir) {
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(fullPath);
      } else if (entry.isFile() && entry.name.endsWith('.js')) {
        const relPath = path.relative(ROOT, fullPath);
        files.push(relPath);
      }
    }
  }
  walk(SRC_DIR);
  return files;
}

function analyzeFile(filepath) {
  const fullPath = path.join(ROOT, filepath);
  const content = readFile(fullPath);
  const rawSize = Buffer.byteLength(content, 'utf8');
  const gzipped = gzipSize(content);
  
  // Identify exports
  const exports = identifyExports(content, filepath);
  
  return {
    path: filepath,
    rawSize,
    gzippedSize: gzipped,
    exports,
    content: content // Keep for duplicate detection
  };
}

function identifyExports(content, filepath) {
  const exports = [];
  
  // ESM exports: export const/let/function/class {name}
  const esmRegex = /^export\s+(?:const|let|var|function|class|default)\s+(\w+)/gm;
  let match;
  while ((match = esmRegex.exec(content)) !== null) {
    exports.push({ name: match[1], type: 'esm', line: content.substring(0, match.index).split('\n').length });
  }
  
  // ESM named exports: export { a, b, c }
  const esmNamedRegex = /export\s*\{([^}]+)\}/g;
  while ((match = esmNamedRegex.exec(content)) !== null) {
    const names = match[1].split(',').map(s => s.trim().split(/\s+/)[0]).filter(Boolean);
    for (const name of names) {
      exports.push({ name, type: 'esm-named', line: content.substring(0, match.index).split('\n').length });
    }
  }
  
  // CommonJS: module.exports = { ... } or exports.x = ...
  const cjsRegex1 = /module\.exports\s*=\s*\{([^}]+)\}/g;
  while ((match = cjsRegex1.exec(content)) !== null) {
    const names = match[1].split(',').map(s => s.trim().split(':')[0].trim()).filter(Boolean);
    for (const name of names) {
      exports.push({ name, type: 'cjs', line: content.substring(0, match.index).split('\n').length });
    }
  }
  
  const cjsRegex2 = /exports\.(\w+)\s*=/g;
  while ((match = cjsRegex2.exec(content)) !== null) {
    exports.push({ name: match[1], type: 'cjs', line: content.substring(0, match.index).split('\n').length });
  }
  
  // Global assignments: R.x = ..., G.x = ..., UI.x = ...
  const globalRegex = /^(?:R|G|UI|Scene|Input|Audio|Notify|Fade|Combat|Progression|SaveSystem)\.(\w+)\s*=/gm;
  while ((match = globalRegex.exec(content)) !== null) {
    exports.push({ name: match[1], type: 'global', line: content.substring(0, match.index).split('\n').length });
  }
  
  // UMD/Global fallback: window.x = ... or globalThis.x = ...
  const windowRegex = /(?:window|globalThis)\.(\w+)\s*=/g;
  while ((match = windowRegex.exec(content)) !== null) {
    exports.push({ name: match[1], type: 'window', line: content.substring(0, match.index).split('\n').length });
  }
  
  return exports;
}

function findImports(content) {
  const imports = [];
  
  // ESM imports
  const esmImportRegex = /import\s+(?:\{[^}]+\}|\w+)\s+from\s+['"]([^'"]+)['"]/g;
  let match;
  while ((match = esmImportRegex.exec(content)) !== null) {
    imports.push(match[1]);
  }
  
  // CommonJS require
  const requireRegex = /require\(['"]([^'"]+)['"]\)/g;
  while ((match = requireRegex.exec(content)) !== null) {
    imports.push(match[1]);
  }
  
  return imports;
}

function findDuplicateCode(files) {
  const duplicates = [];
  const codeBlocks = new Map(); // normalized block -> [{file, line, block}]
  
  for (const file of files) {
    const lines = file.content.split('\n');
    for (let i = 0; i <= lines.length - CONFIG.DUPLICATE_MIN_LINES; i++) {
      const block = lines.slice(i, i + CONFIG.DUPLICATE_MIN_LINES).join('\n').trim();
      if (block.length < CONFIG.DUPLICATE_MIN_CHARS) continue;
      
      // Normalize: remove extra whitespace, comments
      const normalized = block
        .replace(/\/\/.*$/gm, '')
        .replace(/\/\*[\s\S]*?\*\//g, '')
        .replace(/\s+/g, ' ')
        .trim();
      
      if (normalized.length < CONFIG.DUPLICATE_MIN_CHARS) continue;
      
      if (!codeBlocks.has(normalized)) {
        codeBlocks.set(normalized, []);
      }
      codeBlocks.get(normalized).push({
        file: file.path,
        line: i + 1,
        block: block.substring(0, 200)
      });
    }
  }
  
  for (const [normalized, occurrences] of codeBlocks.entries()) {
    if (occurrences.length > 1) {
      duplicates.push({
        normalizedLength: normalized.length,
        occurrences: occurrences.map(o => ({
          file: o.file,
          line: o.line,
          preview: o.block
        }))
      });
    }
  }
  
  return duplicates;
}

function findUnusedExports(files) {
  // Build a map of all exports by name
  const allExports = new Map(); // name -> [{file, exportInfo}]
  const allImports = new Set();
  
  for (const file of files) {
    for (const exp of file.exports) {
      if (!allExports.has(exp.name)) {
        allExports.set(exp.name, []);
      }
      allExports.get(exp.name).push({ file: file.path, ...exp });
    }
    
    // Collect imports
    const imports = findImports(file.content);
    for (const imp of imports) {
      allImports.add(imp);
    }
  }
  
  // Check which exports are not imported anywhere
  const unused = [];
  for (const [name, exports] of allExports.entries()) {
    // Skip if it's a known entry point or global API
    const isEntryPoint = exports.some(e => 
      e.file.includes('main.js') || 
      e.file.includes('game.js') ||
      e.type === 'global' ||
      e.type === 'window'
    );
    
    // Check if this export name is imported anywhere
    const isImported = allImports.has(name) || 
                       Array.from(allImports).some(imp => imp.includes(name));
    
    if (!isEntryPoint && !isImported) {
      unused.push({ name, exports });
    }
  }
  
  return unused;
}

function getCssSize() {
  const cssPath = path.join(ROOT, 'styles/game.css');
  if (!fs.existsSync(cssPath)) return { raw: 0, gzipped: 0 };
  const content = readFile(cssPath);
  return { raw: Buffer.byteLength(content, 'utf8'), gzipped: gzipSize(content) };
}

function getAssetSizes() {
  const assetsDir = path.join(ROOT, 'assets');
  if (!fs.existsSync(assetsDir)) return { files: [], totalRaw: 0, totalGzipped: 0 };
  
  const files = [];
  let totalRaw = 0;
  let totalGzipped = 0;
  
  function walk(dir) {
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(fullPath);
      } else if (entry.isFile()) {
        const content = fs.readFileSync(fullPath);
        const raw = content.length;
        const gzipped = gzipSize(content);
        const relPath = path.relative(ROOT, fullPath);
        files.push({ path: relPath, raw, gzipped });
        totalRaw += raw;
        totalGzipped += gzipped;
      }
    }
  }
  
  walk(assetsDir);
  return { files, totalRaw, totalGzipped };
}

// --- Main ---

function main() {
  log('=== Bundle Audit ===');
  log('');
  
  // Parse index.html for script load order
  const scriptOrder = parseIndexHtml();
  log(`Found ${scriptOrder.length} script tags in index.html`);
  
  // Get all source files
  const allSrcFiles = getAllSrcFiles();
  log(`Found ${allSrcFiles.length} JS files in src/`);
  
  // Analyze each file
  const fileAnalyses = [];
  for (const relPath of allSrcFiles) {
    const analysis = analyzeFile(relPath);
    fileAnalyses.push(analysis);
  }
  
  // Sort by gzipped size descending
  fileAnalyses.sort((a, b) => b.gzippedSize - a.gzippedSize);
  
  // Calculate totals
  const totalRawJs = fileAnalyses.reduce((sum, f) => sum + f.rawSize, 0);
  const totalGzippedJs = fileAnalyses.reduce((sum, f) => sum + f.gzippedSize, 0);
  
  const cssSizes = getCssSize();
  const assetSizes = getAssetSizes();
  
  const totalRaw = totalRawJs + cssSizes.raw + assetSizes.totalRaw;
  const totalGzipped = totalGzippedJs + cssSizes.gzipped + assetSizes.totalGzipped;
  
  // Find large files
  const largeFiles = fileAnalyses.filter(f => f.gzippedSize > CONFIG.LARGE_FILE_THRESHOLD);
  
  // Find duplicates
  const duplicates = findDuplicateCode(fileAnalyses);
  
  // Find unused exports
  const unusedExports = findUnusedExports(fileAnalyses);
  
  // Build report
  const report = {
    timestamp: new Date().toISOString(),
    summary: {
      jsFiles: fileAnalyses.length,
      totalRawJs,
      totalGzippedJs,
      cssRaw: cssSizes.raw,
      cssGzipped: cssSizes.gzipped,
      assetFiles: assetSizes.files.length,
      assetRaw: assetSizes.totalRaw,
      assetGzipped: assetSizes.totalGzipped,
      totalRaw,
      totalGzipped,
      jsGzippedLimit: CONFIG.JS_GZIP_LIMIT,
      totalLimit: CONFIG.TOTAL_LIMIT,
      jsPass: totalGzippedJs < CONFIG.JS_GZIP_LIMIT,
      totalPass: totalGzipped < CONFIG.TOTAL_LIMIT
    },
    files: fileAnalyses.map(f => ({
      path: f.path,
      rawSize: f.rawSize,
      gzippedSize: f.gzippedSize,
      exportCount: f.exports.length
    })),
    largeFiles: largeFiles.map(f => ({
      path: f.path,
      gzippedSize: f.gzippedSize,
      rawSize: f.rawSize
    })),
    duplicates: duplicates.map(d => ({
      normalizedLength: d.normalizedLength,
      count: d.occurrences.length,
      occurrences: d.occurrences
    })),
    unusedExports: unusedExports.map(u => ({
      name: u.name,
      definitions: u.exports.map(e => ({ file: e.file, type: e.type, line: e.line }))
    })),
    assets: assetSizes.files.map(a => ({
      path: a.path,
      rawSize: a.raw,
      gzippedSize: a.gzipped
    }))
  };
  
  writeReport(report);
  
  // Output summary
  log('');
  log('=== SUMMARY ===');
  log(`JS files:        ${report.summary.jsFiles}`);
  log(`JS raw:          ${(totalRawJs / 1024).toFixed(1)} KB`);
  log(`JS gzipped:      ${(totalGzippedJs / 1024).toFixed(1)} KB ${report.summary.jsPass ? '✓' : '✗ OVER LIMIT'}`);
  log(`CSS raw:         ${(cssSizes.raw / 1024).toFixed(1)} KB`);
  log(`CSS gzipped:     ${(cssSizes.gzipped / 1024).toFixed(1)} KB`);
  log(`Assets:          ${assetSizes.files.length} files, ${(assetSizes.totalGzipped / 1024).toFixed(1)} KB gzipped`);
  log(`TOTAL raw:       ${(totalRaw / 1024).toFixed(1)} KB`);
  log(`TOTAL gzipped:   ${(totalGzipped / 1024).toFixed(1)} KB ${report.summary.totalPass ? '✓' : '✗ OVER LIMIT'}`);
  log('');
  
  if (largeFiles.length > 0) {
    log(`=== LARGE FILES (>${CONFIG.LARGE_FILE_THRESHOLD / 1024}KB gzipped) ===`);
    for (const f of largeFiles) {
      log(`  ${f.path}: ${(f.gzippedSize / 1024).toFixed(1)} KB gzipped`);
    }
    log('');
  }
  
  if (duplicates.length > 0) {
    log(`=== DUPLICATE CODE BLOCKS ===`);
    for (const d of duplicates.slice(0, 10)) {
      log(`  ${d.occurrences.length} occurrences, ${d.normalizedLength} chars:`);
      for (const o of d.occurrences.slice(0, 3)) {
        log(`    ${o.file}:${o.line} - ${o.preview}`);
      }
      if (d.occurrences.length > 3) log(`    ... and ${d.occurrences.length - 3} more`);
    }
    log('');
  }
  
  if (unusedExports.length > 0) {
    log(`=== UNUSED EXPORTS ===`);
    for (const u of unusedExports.slice(0, 20)) {
      log(`  ${u.name}: defined in ${u.exports.map(d => `${d.file}:${d.line} (${d.type})`).join(', ')}`);
    }
    if (unusedExports.length > 20) log(`  ... and ${unusedExports.length - 20} more`);
    log('');
  }
  
  log(`Report written to: ${REPORT_PATH}`);
  
  // Exit code
  if (!report.summary.jsPass || !report.summary.totalPass) {
    log('');
    log('FAIL: Bundle size exceeds limits');
    process.exit(1);
  } else {
    log('');
    log('PASS: Bundle within limits');
    process.exit(0);
  }
}

main();