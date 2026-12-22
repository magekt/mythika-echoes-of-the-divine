// Local visual smoke runner for Mythika (zero-build static site).
//
// Launches headless Chromium via Playwright and exercises a multi-DPR
// viewport matrix (7 profiles x 7 scenes), capturing a screenshot per scene
// plus console errors and page errors. With --grade, every screenshot is
// additionally graded by a Nemotron VL model through the NVIDIA NIM
// OpenAI-compatible API.
//
// Scene navigation: the game UI is canvas-rendered (the DOM exposes no
// buttons or labels), so scenes are reached through the game's own
// navigation API — the same gScene() call the canvas nav buttons invoke —
// and every capture records sceneReached only after G.state.scene confirms
// the target scene is actually active. Unreachable scenes count as failures.
//
// Usage:
//   node tools/smoke_visual_matrix.mjs [--url <url>] [--out <dir>] [--grade]
//
// Flags:
//   --url <url>   Base URL of the running game (default: http://localhost:3000)
//   --out <dir>   Output directory for screenshots and reports
//                 (default: /tmp/mythika-smoke)
//   --grade       Grade every screenshot with a vision model (requires an
//                 API key; fails fast before browser launch if missing)
//   -h, --help    Print this usage and exit 0
//
// Environment variables (for --grade):
//   NVIDIA_API_KEY   NVIDIA NIM API key (falls back to OPENAI_API_KEY)
//   OPENAI_API_KEY   Fallback API key
//   NIM_BASE_URL     OpenAI-compatible base URL
//                     (default: https://integrate.api.nvidia.com/v1)
//   NIM_VISION_MODEL Vision model
//                     (default: nvidia/nemotron-3.5-super-vl-120b-a12b)
//
// Exit codes:
//   0  Clean run — no smoke failures detected
//   1  Smoke failures detected (details in <out>/report.json summary)
//   2  Environment/usage error — playwright missing, chromium browser
//      missing, --grade without an API key, or server unreachable
//
// Secret handling: the API key is read from the environment only. It is
// never logged, never written to report.json/vision_report.json, and NIM
// HTTP errors are logged as status + response body only.

import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);

// --help must resolve before any playwright import (exit 0).
if (args.includes('--help') || args.includes('-h')) {
  console.log(`Mythika visual smoke runner — multi-DPR matrix over the running game.

Usage:
  node tools/smoke_visual_matrix.mjs [--url <url>] [--out <dir>] [--grade]

Flags:
  --url <url>   Base URL of the running game (default: http://localhost:3000)
  --out <dir>   Output directory for screenshots and reports
                (default: /tmp/mythika-smoke)
  --grade       Grade every screenshot with a vision model (NVIDIA NIM);
                requires NVIDIA_API_KEY or OPENAI_API_KEY, fails fast (exit 2)
                before browser launch if neither is set
  -h, --help    Print this usage and exit 0

Environment (for --grade):
  NVIDIA_API_KEY   NVIDIA NIM API key (falls back to OPENAI_API_KEY)
  OPENAI_API_KEY   Fallback API key
  NIM_BASE_URL     OpenAI-compatible base URL
                   (default: https://integrate.api.nvidia.com/v1)
  NIM_VISION_MODEL Vision model
                    (default: nvidia/nemotron-3.5-super-vl-120b-a12b)

Exit codes:
  0  Clean run — no smoke failures detected
  1  Smoke failures detected (details in <out>/report.json summary)
  2  Environment/usage error — playwright missing, chromium browser missing,
     --grade without an API key, or server unreachable

Tip: tools/run_smoke.sh starts the local static server, runs this matrix,
and tears the server down.`);
  process.exit(0);
}

const getArg = (flag, fallback) => {
  const i = args.indexOf(flag);
  return i !== -1 && args[i + 1] ? args[i + 1] : fallback;
};
const hasFlag = (flag) => args.includes(flag);

const targetUrl = getArg('--url', 'http://localhost:3000');
const outRoot = getArg('--out', '/tmp/mythika-smoke');
const enableGrade = hasFlag('--grade');

// --grade preflight (fail fast, before browser launch): grading was
// explicitly requested, so a missing API key is an environment error, not a
// silent skip.
if (enableGrade && !process.env.NVIDIA_API_KEY && !process.env.OPENAI_API_KEY) {
  console.error('ERROR: --grade requires an API key. Set NVIDIA_API_KEY (or OPENAI_API_KEY).');
  process.exit(2);
}

// Graceful playwright handling: this repo keeps playwright out of
// package.json (zero-build repo, local dev tool), so a missing install is
// an environment error with actionable instructions.
let chromium;
try {
  ({ chromium } = await import('playwright'));
} catch {
  console.error('ERROR: playwright is not installed.\nInstall once with:\n  npm i -D playwright && npx playwright install chromium');
  process.exit(2);
}

// URL preflight: fail before launching a browser if the server is not up.
if (typeof fetch === 'function') {
  try {
    await fetch(targetUrl, { method: 'GET' });
  } catch {
    console.error(`ERROR: server not reachable at ${targetUrl} — start it with tools/run_smoke.sh`);
    process.exit(2);
  }
}

const profiles = [
  { name: 'desktop-1x', width: 1280, height: 720, deviceScaleFactor: 1, isMobile: false },
  { name: 'desktop-2x', width: 1440, height: 900, deviceScaleFactor: 2, isMobile: false },
  { name: 'phone-sm-2x', width: 360, height: 640, deviceScaleFactor: 2, isMobile: true },
  { name: 'phone-md-2x', width: 390, height: 844, deviceScaleFactor: 2, isMobile: true },
  { name: 'phone-pro-3x', width: 393, height: 852, deviceScaleFactor: 3, isMobile: true },
  { name: 'phone-lg-3x', width: 430, height: 932, deviceScaleFactor: 3, isMobile: true },
  { name: 'phone-land-3x', width: 852, height: 393, deviceScaleFactor: 3, isMobile: true },
];

// `id` names the screenshot file; `scene` is the registered scene name in
// G.scenes (verified against the SCENE_TABLE in src/main.js); `labels` are
// the in-game UI labels for the best-effort DOM click path below.
const scenes = [
  { id: 'ashram', scene: 'ashram', labels: ['Ashram'] },
  { id: 'region-map', scene: 'travelMap', labels: ['Region Map', 'Map', 'Travel'] },
  { id: 'party', scene: 'party', labels: ['Party'] },
  { id: 'cultivation', scene: 'cultivationScene', labels: ['Cultivation', 'Meditate'] },
  { id: 'alchemy', scene: 'alchemyScene', labels: ['Alchemy'] },
  { id: 'forge', scene: 'forge', labels: ['Forge'] },
  { id: 'beasts', scene: 'spiritBeast', labels: ['Beasts', 'Companions'] },
];

fs.mkdirSync(outRoot, { recursive: true });

async function tryClickScene(page, labels) {
  for (const label of labels) {
    const loc = page.getByRole('button', { name: new RegExp(label, 'i') }).first();
    if (await loc.count()) {
      try {
        await loc.click({ timeout: 2000 });
        await page.waitForTimeout(450);
        return true;
      } catch {}
    }
    const textLoc = page.getByText(new RegExp(`^${label}$`, 'i')).first();
    if (await textLoc.count()) {
      try {
        await textLoc.click({ timeout: 2000 });
        await page.waitForTimeout(450);
        return true;
      } catch {}
    }
  }
  return false;
}

async function isSceneActive(page, sceneName) {
  try {
    await page.waitForFunction(
      (name) => typeof G !== 'undefined' && G.state && G.state.scene === name,
      sceneName,
      { timeout: 5000 }
    );
    return true;
  } catch {
    return false;
  }
}

// Reach a scene and verify it is actually active. Attempt 1 is the draft's
// DOM label-click path (the canvas-rendered UI currently exposes no DOM
// buttons/text, so this is a fast no-op; the labels stay the documented
// tuning surface). Attempt 2 uses the game's own navigation API — the same
// gScene() call the canvas nav buttons invoke — and confirms the transition
// via G.state.scene, so sceneReached is a verified fact, never a guess.
async function tryReachScene(page, sceneDef) {
  if (await tryClickScene(page, sceneDef.labels)) {
    if (await isSceneActive(page, sceneDef.scene)) return true;
  }
  const started = await page.evaluate((name) => {
    try {
      if (typeof gScene !== 'function' || typeof G === 'undefined' || !G.scenes[name]) return false;
      gScene(name, true);
      return true;
    } catch {
      return false;
    }
  }, sceneDef.scene);
  if (!started) return false;
  return isSceneActive(page, sceneDef.scene);
}

async function gradeScreenshot(pngPath, profileName, sceneId) {
  const apiKey = process.env.NVIDIA_API_KEY || process.env.OPENAI_API_KEY;
  const baseUrl = (process.env.NIM_BASE_URL || 'https://integrate.api.nvidia.com/v1').replace(/\/+$/, '');
  const model = process.env.NIM_VISION_MODEL || 'nvidia/nemotron-3.5-super-vl-120b-a12b';
  if (!apiKey) return { skipped: true, reason: 'missing NVIDIA_API_KEY' };

  const b64 = fs.readFileSync(pngPath).toString('base64');
  const prompt = [
    `Inspect this game UI screenshot (${profileName}, scene: ${sceneId}).`,
    'Reply with strict JSON only:',
    '{"pass":boolean,"clipped_text":boolean,"overlapping_labels":boolean,"blank_or_low_contrast_buttons":boolean,"excessive_empty_space":boolean,"notes":"short summary"}',
  ].join(' ');

  const res = await fetch(`${baseUrl}/chat/completions`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model,
      temperature: 0.1,
      max_tokens: 256,
      messages: [
        {
          role: 'user',
          content: [
            { type: 'text', text: prompt },
            { type: 'image_url', image_url: { url: `data:image/png;base64,${b64}` } },
          ],
        },
      ],
    }),
  });

  // Log status + body text only — never the Authorization header (T-k5p-03).
  if (!res.ok) {
    const body = await res.text();
    // HTTP 503 is a transient upstream condition (e.g. 'content safety
    // screening is temporarily unavailable'): grade it as skipped/retryable
    // so a flaky grading backend never fails the capture run. Any other
    // non-OK status remains a grade failure.
    if (res.status === 503) {
      return { skipped: true, retryable: true, reason: 'HTTP 503 (transient, retryable): ' + body };
    }
    return { pass: false, error: `HTTP ${res.status}: ${body}` };
  }
  const data = await res.json();
  const content = data?.choices?.[0]?.message?.content ?? '';
  const match = content.match(/\{[\s\S]*\}/);
  if (!match) return { pass: false, raw: content };
  try {
    return JSON.parse(match[0]);
  } catch {
    return { pass: false, raw: content };
  }
}

let browser;
try {
  browser = await chromium.launch({ headless: true });
} catch (err) {
  console.error(`ERROR: could not launch Chromium: ${err}`);
  console.error('If the browser binary is missing, run: npx playwright install chromium');
  process.exit(2);
}

const report = { url: targetUrl, generatedAt: new Date().toISOString(), profiles: [] };
const visionEntries = [];

try {
  for (const profile of profiles) {
    const start = Date.now();
    // The entry is pushed before the body runs so partial captures and
    // errors survive a mid-profile failure; the run never abandons a
    // profile without a report entry.
    const entry = {
      profile: profile.name,
      viewport: `${profile.width}x${profile.height}`,
      dpr: profile.deviceScaleFactor,
      loadMs: 0,
      consoleErrors: [],
      pageErrors: [],
      captures: [],
    };
    report.profiles.push(entry);

    let context = null;
    try {
      context = await browser.newContext({
        viewport: { width: profile.width, height: profile.height },
        deviceScaleFactor: profile.deviceScaleFactor,
        isMobile: profile.isMobile,
        serviceWorkers: 'block',
      });
      const page = await context.newPage();

      page.on('console', (msg) => {
        if (msg.type() === 'error') entry.consoleErrors.push(msg.text());
      });
      page.on('pageerror', (err) => entry.pageErrors.push(String(err)));

      const profileDir = path.join(outRoot, profile.name);
      fs.mkdirSync(profileDir, { recursive: true });

      await page.goto(targetUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });
      // Wait for a real boot (boot flag set + first frames rendered). The
      // loading overlay text never contains "Loading...", so a text-based
      // wait would resolve immediately; a non-booted page would make every
      // scene unreachable and the run meaningless.
      await page.waitForFunction(
        () => typeof G !== 'undefined' && G._booted === true && (G.frameCount || 0) > 0,
        { timeout: 15000 }
      ).catch(() => {});
      await page.waitForTimeout(800);

      for (const scene of scenes) {
        const sceneReached = await tryReachScene(page, scene);
        // Let the fade veil settle so the capture shows the rendered scene,
        // not a mid-transition frame (G.state.scene flips before the fade).
        await page.waitForTimeout(500);
        const fullPath = path.join(profileDir, `${scene.id}.png`);
        await page.screenshot({ path: fullPath, fullPage: true });
        entry.captures.push({ scene: scene.id, path: fullPath, sceneReached });

        if (enableGrade) {
          const grade = await gradeScreenshot(fullPath, profile.name, scene.id);
          visionEntries.push({ profile: profile.name, scene: scene.id, path: fullPath, grade });
        }
      }

      entry.loadMs = Date.now() - start;
    } catch (err) {
      // Per-profile resilience: record the error, keep partial captures,
      // and continue with the next profile.
      entry.profileError = String(err);
      entry.loadMs = Date.now() - start;
    } finally {
      if (context) {
        try { await context.close(); } catch {}
      }
    }
  }
} finally {
  await browser.close();
}

// Failure accounting (exit-code contract documented at the top of this file):
// totalFailures = profileErrors + consoleErrors + pageErrors
//               + unreachableScenes + (grade ? gradeFails : 0)
// Skipped/retryable grades (e.g. transient HTTP 503) never count toward
// totalFailures; they are tracked separately as gradeSkipped.
let profileErrors = 0;
let consoleErrorCount = 0;
let pageErrorCount = 0;
let unreachableScenes = 0;
for (const p of report.profiles) {
  if (p.profileError) profileErrors++;
  consoleErrorCount += p.consoleErrors.length;
  pageErrorCount += p.pageErrors.length;
  for (const c of p.captures) {
    if (c.sceneReached === false) unreachableScenes++;
  }
}
let gradeFails = 0;
let gradeSkipped = 0;
if (enableGrade) {
  for (const v of visionEntries) {
    if (v.grade && v.grade.skipped) gradeSkipped++;
    else if (v.grade && (v.grade.pass === false || v.grade.error != null)) gradeFails++;
  }
}
const totalFailures =
  profileErrors + consoleErrorCount + pageErrorCount + unreachableScenes +
  (enableGrade ? gradeFails : 0);

report.summary = {
  profiles: report.profiles.length,
  captures: report.profiles.reduce((n, p) => n + p.captures.length, 0),
  profileErrors,
  consoleErrors: consoleErrorCount,
  pageErrors: pageErrorCount,
  unreachableScenes,
  gradeRequested: enableGrade,
  gradeFails: enableGrade ? gradeFails : 0,
  gradeSkipped: enableGrade ? gradeSkipped : 0,
  totalFailures,
};

fs.writeFileSync(path.join(outRoot, 'report.json'), JSON.stringify(report, null, 2));
if (enableGrade) fs.writeFileSync(path.join(outRoot, 'vision_report.json'), JSON.stringify(visionEntries, null, 2));

console.table(
  report.profiles.map((p) => ({
    profile: p.profile,
    viewport: p.viewport,
    dpr: p.dpr,
    loadMs: p.loadMs,
    consoleErrors: p.consoleErrors.length,
    pageErrors: p.pageErrors.length,
    sceneMisses: p.captures.filter((c) => c.sceneReached === false).length,
    gradeFails: enableGrade
      ? visionEntries.filter(
          (v) =>
            v.profile === p.profile &&
            v.grade &&
            !v.grade.skipped &&
            (v.grade.pass === false || v.grade.error != null)
        ).length
      : 0,
    profileError: p.profileError ? 'yes' : '',
  }))
);

const skippedSuffix =
  enableGrade && gradeSkipped > 0 ? `, ${gradeSkipped} grades skipped (transient)` : '';
console.log(
  `SMOKE RESULT: ${totalFailures > 0 ? 'FAIL' : 'PASS'} (${totalFailures} failures${skippedSuffix} — details: ${path.join(outRoot, 'report.json')})`
);
process.exit(totalFailures > 0 ? 1 : 0);