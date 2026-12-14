#!/usr/bin/env node
/** Mythika 26-scene boot test (Phase 170, Plan 170-01).
 *
 * Automated verification of all 26 scenes loading without console errors.
 * Creates a test harness page that auto-navigates through all scenes.
 *
 * Usage:
 *   node tools/boot_test.js
 */

const http = require('http');
const net = require('net');
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const os = require('os');

const ROOT = path.dirname(path.dirname(path.resolve(__filename)));

// Actual registered scenes from main.js SCENE_TABLE + lazy scenes
// Scene names must match exactly what's registered in main.js
const SCENES = [
  'title',
  'characterCreate',
  'ashram',
  'travelMap',
  'zoneExploration',
  'party',
  'cultivationScene',
  'alchemyScene',
  'punarjanma',
  'spiritBeast',
  'questLog',
  'forge',
  'tournament',
  'trials',
  'farm',
  'fishing',
  'settings',
  'achievements',
  'equipment',
  'welcome',
  'journeyScene',
  'encounterScene',
  'bazaar',        // lazy
  'saveLoad',      // lazy
  'combatScene'    // lazy
];

// Chrome candidates
const CHROME_CANDIDATES = [
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Chromium.app/Contents/MacOS/Chromium',
  '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
  ...(process.env.MYTHIKA_CHROME ? [process.env.MYTHIKA_CHROME] : [])
];

function findChrome() {
  const env = process.env.MYTHIKA_CHROME;
  if (env && fs.existsSync(env)) return env;
  for (const c of CHROME_CANDIDATES) {
    if (c && fs.existsSync(c)) return c;
  }
  return null;
}

function serveStatic(root) {
  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      const url = new URL(req.url, 'http://localhost');
      let filePath = path.join(root, url.pathname);
      if (filePath === path.join(root, '/')) {
        filePath = path.join(root, 'index.html');
      }
      // Security: prevent directory traversal
      if (!filePath.startsWith(root)) {
        res.writeHead(403);
        return res.end('Forbidden');
      }
      fs.readFile(filePath, (err, data) => {
        if (err) {
          res.writeHead(404);
          return res.end('Not Found');
        }
        const ext = path.extname(filePath).toLowerCase();
        const types = {
          '.html': 'text/html',
          '.js': 'application/javascript',
          '.css': 'text/css',
          '.json': 'application/json',
          '.png': 'image/png',
          '.jpg': 'image/jpeg',
          '.svg': 'image/svg+xml',
          '.wasm': 'application/wasm',
          '.ico': 'image/x-icon'
        };
        res.writeHead(200, { 'Content-Type': types[ext] || 'application/octet-stream' });
        res.end(data);
      });
    });
    server.listen(0, () => {
      const port = server.address().port;
      resolve({ server, port });
    });
    server.on('error', reject);
  });
}

function buildBootTestPage() {
  // Read index.html and inject boot test harness before first src/ script
  const indexHtml = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf-8');
  const harnessScript = `
<script>
/* Boot Test Harness (Phase 170) - Auto-navigates through all 26 scenes */
(function() {
  'use strict';
  console.log('[Mythika] boot-test harness starting');
  
  function logBeacon(event, data) {
    var payload = { event, data, scene: 'boot', timestamp: Date.now() };
    console.log('[Mythika] boot-test ' + btoa(JSON.stringify(payload)));
  }
  
  logBeacon('harness-start', {});
  
  // Wait for registerScene to be available, then register lazy scenes
  function registerLazyScenes() {
    if (typeof window.registerScene === 'function') {
      console.log('[Mythika] boot-test registerScene available, registering lazy scenes');
      var lazyScenes = ['bazaar', 'saveLoad', 'combatScene'];
      lazyScenes.forEach(function(name) {
        var exportName = name.charAt(0).toUpperCase() + name.slice(1) + 'Scene';
        var scene = window[exportName] || window[name + 'Scene'] || window[name];
        console.log('[Mythika] boot-test checking ' + name + ': exportName=' + exportName + ', scene type=' + typeof scene);
        if (scene && window.registerScene && scene.name) {
          window.registerScene(scene.name, scene);
          console.log('[Mythika] boot-test registered: ' + scene.name);
        } else {
          console.log('[Mythika] boot-test register failed for ' + name + ': exportName=' + exportName + ', scene=' + typeof scene + ', registerScene=' + typeof window.registerScene);
        }
      });
    } else {
      setTimeout(registerLazyScenes, 50);
    }
  }
  registerLazyScenes();
  
  // Capture boot beacon
  var originalLog = console.log;
  console.log = function() {
    var msg = Array.prototype.join.call(arguments, ' ');
    if (msg.includes('[Mythika] booted')) {
      var payload = { event: 'boot', data: { scene: (typeof G !== 'undefined' && G.state && G.state.scene) || 'unknown' }, scene: 'boot', timestamp: Date.now() };
      console.log('[Mythika] boot-test ' + btoa(JSON.stringify(payload)));
    }
    originalLog.apply(console, arguments);
  };

// Actual registered scenes from main.js SCENE_TABLE + lazy scenes
// Scene names must match exactly what's registered in main.js
const SCENES = [
  'title',
  'characterCreate',
  'ashram',
  'travelMap',
  'zoneExploration',
  'party',
  'cultivationScene',
  'alchemyScene',
  'punarjanma',
  'spiritBeast',
  'questLog',
  'forge',
  'tournament',
  'trials',
  'farm',
  'fishing',
  'settings',
  'achievements',
  'equipment',
  'welcome',
  'journeyScene',
  'encounterScene',
  'bazaar',        // lazy
  'saveLoad',      // lazy
  'combatScene'    // lazy
];

let currentSceneIndex = 0;
let sceneStartTime = 0;
let results = [];
let consoleErrors = [];
let originalConsoleError = console.error;
let originalConsoleWarn = console.warn;

// Capture console errors
console.error = function(...args) {
  const msg = args.map(a => typeof a === 'object' ? JSON.stringify(a) : String(a)).join(' ');
  if (!msg.includes('favicon') && !msg.includes('preload')) {
    consoleErrors.push(msg);
  }
  originalConsoleError.apply(console, args);
};
console.warn = function(...args) {
  const msg = args.map(a => typeof a === 'object' ? JSON.stringify(a) : String(a)).join(' ');
  if (!msg.includes('favicon') && !msg.includes('preload')) {
    consoleErrors.push('WARN: ' + msg);
  }
  originalConsoleWarn.apply(console, args);
};

function logBeacon(event, data) {
  const payload = { event, data, scene: SCENES[currentSceneIndex - 1] || 'boot', timestamp: Date.now() };
  console.log('[Mythika] boot-test ' + btoa(JSON.stringify(payload)));
}

async function testNextScene() {
  if (currentSceneIndex >= SCENES.length) {
    // All scenes tested
    const totalErrors = consoleErrors.length;
    const passed = results.filter(r => r.status === 'PASS').length;
    const failed = results.filter(r => r.status === 'FAIL').length;
    logBeacon('complete', {
      total: SCENES.length,
      passed,
      failed,
      consoleErrors: totalErrors,
      results
    });
    return;
  }

  const scene = SCENES[currentSceneIndex];
  currentSceneIndex++;
  sceneStartTime = Date.now();
  consoleErrors = [];

  // Navigate to scene - let the game's built-in lazy loading handle dynamic imports
  try {
    if (typeof gScene === 'function') {
      gScene(scene);
    } else {
      // gScene not ready yet, retry
      currentSceneIndex--;
      setTimeout(testNextScene, 100);
      return;
    }
  } catch (e) {
    results.push({ scene, status: 'FAIL', time: 0, error: e.message });
    testNextScene();
    return;
  }

  // Wait for scene to enter and render
  waitForScene(scene);
}

  async function waitForScene(scene) {
    const elapsed = Date.now() - sceneStartTime;
    if (elapsed > 30000) { // 30s timeout per scene
      results.push({ scene, status: 'FAIL', time: elapsed / 1000, error: 'Timeout after 30s' });
      await testNextScene();
      return;
    }

    // Check if scene has entered and is rendering
    const currentScene = (typeof G !== 'undefined' && G.state && G.state.scene) || 'unknown';
    const hasErrors = consoleErrors.length > 0;

    if (currentScene === scene && !hasErrors) {
      // Scene loaded successfully
      const time = (Date.now() - sceneStartTime) / 1000;
      results.push({ scene, status: 'PASS', time, consoleErrors: 0 });
      logBeacon('scene-pass', { scene, time, consoleErrors: 0 });
      setTimeout(testNextScene, 100); // Small delay between scenes
    } else if (hasErrors) {
      // Console errors detected
      const time = (Date.now() - sceneStartTime) / 1000;
      results.push({ scene, status: 'FAIL', time, consoleErrors: consoleErrors.length, error: consoleErrors.join('; ') });
      logBeacon('scene-fail', { scene, time, consoleErrors: consoleErrors.length, errors: consoleErrors });
      await testNextScene();
    } else {
      // Scene not ready yet, check again
      setTimeout(() => waitForScene(scene), 100);
    }
  }

  // Start when game boots
  async function onBoot() {
    if (typeof G !== 'undefined' && G.state && G.state.scene) {
      logBeacon('boot', { 
        scene: G.state.scene,
        scenes: Object.keys(G.scenes || {}),
        hasCombatScene: !!G.scenes.combatScene,
        hasBazaar: !!G.scenes.bazaar,
        hasSaveLoad: !!G.scenes.saveLoad
      });
      // Give the initial scene a moment to settle
      setTimeout(testNextScene, 500);
    } else {
      setTimeout(onBoot, 100);
    }
  }

  // Listen for boot beacon from game.js
  const originalLog = console.log;
  console.log = function(...args) {
    const msg = args.join(' ');
    if (msg.includes('[Mythika] booted')) {
      setTimeout(onBoot, 500);
    }
    originalLog.apply(console, args);
  };

  // Start monitoring
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => setTimeout(onBoot, 1000));
  } else {
    setTimeout(onBoot, 1000);
  }
})();
</script>
`;
  // Find the first <script src="src/..."> tag
  const scriptSrcRegex = /<script\s+src="src\//;
  const match = indexHtml.match(scriptSrcRegex);
  if (!match) {
    throw new Error('no local src/ script tag found in index.html');
  }
  const idx = match.index;
  // Find the opening <script tag (search backwards from the match)
  const tagStart = indexHtml.lastIndexOf('<script', idx);
  if (tagStart === -1) {
    throw new Error('malformed script tag in index.html');
  }
  // Static script tags for lazy scenes - injected directly into HTML so they load synchronously
  const lazySceneScripts = `
<script src="src/scenes/bazaar.js"></script>
<script src="src/scenes/saveLoad.js"></script>
<script src="src/scenes/combatScene.js"></script>
`;
  return Buffer.from(indexHtml.slice(0, tagStart) + lazySceneScripts + harnessScript + indexHtml.slice(tagStart), 'utf-8');
}

function runProfile(chrome, port, outdir, budgetMs) {
  const shot = path.join(outdir, 'boot-test.png');
  const args = [
    chrome,
    '--headless=new',
    '--disable-gpu',
    '--no-first-run',
    '--hide-scrollbars',
    '--window-size=1280,1400',
    '--force-device-scale-factor=1',
    '--virtual-time-budget=' + budgetMs,
    '--enable-logging=stderr',
    '--v=0',
    '--screenshot=' + shot,
    'http://127.0.0.1:' + port + '/__boot_test__.html'
  ];

  return new Promise((resolve, reject) => {
    const proc = spawn(args[0], args.slice(1), { stdio: ['ignore', 'pipe', 'pipe'] });
    let stderr = '';
    proc.stderr.on('data', data => stderr += data);

    let timedOut = false;
    const timeout = setTimeout(() => {
      timedOut = true;
      proc.kill('SIGKILL');
    }, budgetMs + 30000);

    proc.on('exit', (code) => {
      clearTimeout(timeout);
      if (timedOut) {
        resolve({ ok: false, stderr: stderr + '\n[TIMEOUT]', shot });
        return;
      }

      // Parse boot test beacons
      const beacons = [];
      const beaconRegex = /\[Mythika\] boot-test ([A-Za-z0-9+/=]+)/g;
      let match;
      while ((match = beaconRegex.exec(stderr)) !== null) {
        try {
          const decoded = Buffer.from(match[1], 'base64').toString('utf-8');
          beacons.push(JSON.parse(decoded));
        } catch (e) {}
      }

      const complete = beacons.find(b => b.event === 'complete');
      const booted = stderr.includes('[Mythika] booted');
      const uncaught = stderr.includes('Uncaught');

      if (complete) {
        resolve({
          ok: complete.data.failed === 0 && !uncaught,
          booted,
          uncaught,
          shot,
          beacons,
          complete: complete.data,
          stderr
        });
      } else if (booted && !uncaught) {
        // Booted but no completion beacon (may have timed out)
        resolve({ ok: false, booted, uncaught, shot, beacons, stderr });
      } else {
        resolve({ ok: false, booted, uncaught, shot, beacons, stderr });
      }
    });
  });
}

async function main() {
  const chrome = findChrome();
  if (!chrome) {
    console.error('FAIL: No Chrome/Chromium/Edge binary found');
    process.exit(1);
  }

  console.log('chrome:', chrome);

  // Find a free port
  const port = await new Promise((resolve, reject) => {
    const server = require('net').createServer();
    server.listen(0, () => {
      const port = server.address().port;
      server.close(() => resolve(port));
    });
    server.on('error', reject);
  });

  console.log('server port:', port);

  // Serve boot test page and static files from a single server
  const bootTestPage = buildBootTestPage();
  const outdir = path.join(ROOT, 'tools', 'shots');
  fs.mkdirSync(outdir, { recursive: true });

  const testServer = http.createServer((req, res) => {
    const url = new URL(req.url, 'http://localhost');
    if (url.pathname === '/__boot_test__.html') {
      res.writeHead(200, { 'Content-Type': 'text/html', 'Cache-Control': 'no-store' });
      return res.end(bootTestPage);
    }
    // Serve static files
    let filePath = path.join(ROOT, url.pathname);
    if (filePath === path.join(ROOT, '/')) {
      filePath = path.join(ROOT, 'index.html');
    }
    if (!filePath.startsWith(ROOT)) {
      res.writeHead(403);
      return res.end('Forbidden');
    }
    fs.readFile(filePath, (err, data) => {
      if (err) {
        res.writeHead(404);
        return res.end('Not Found');
      }
      const ext = path.extname(filePath).toLowerCase();
      const types = {
        '.html': 'text/html',
        '.js': 'application/javascript',
        '.css': 'text/css',
        '.json': 'application/json',
        '.png': 'image/png',
        '.jpg': 'image/jpeg',
        '.svg': 'image/svg+xml',
        '.wasm': 'application/wasm',
        '.ico': 'image/x-icon'
      };
      res.writeHead(200, { 'Content-Type': types[ext] || 'application/octet-stream' });
      res.end(data);
    });
  });

  testServer.listen(port, () => {
    console.log('test server ready on port ' + port);

    runProfile(chrome, port, outdir, 300000).then(result => {
      testServer.close();

      console.log('\n=== BOOT TEST RESULTS ===');
      if (result.complete) {
        console.log('Total scenes:', result.complete.total);
        console.log('Passed:', result.complete.passed);
        console.log('Failed:', result.complete.failed);
        console.log('Console errors:', result.complete.consoleErrors);
        console.log('');
        for (const r of result.complete.results) {
          console.log(`${r.status} ${r.scene.padEnd(25)} ${r.time.toFixed(1)}s${r.error ? ' - ' + r.error : ''}`);
        }
        if (result.complete.failed > 0 || result.uncaught) {
          console.log('\nRESULT: FAILED');
          process.exit(1);
        } else {
          console.log('\nRESULT: ALL SCENES PASSED');
          process.exit(0);
        }
      } else {
        console.log('Booted:', result.booted);
        console.log('Uncaught:', result.uncaught);
        console.log('Beacons received:', result.beacons.length);
        if (result.stderr) {
          console.log('Stderr (last 1000 chars):', result.stderr.slice(-1000));
        }
        console.log('\nRESULT: FAILED - No completion beacon');
        process.exit(1);
      }
    }).catch(e => {
      testServer.close();
      console.error('Fatal error:', e);
      process.exit(1);
    });
  });
}

main().catch(e => {
  console.error('Fatal error:', e);
  process.exit(1);
});