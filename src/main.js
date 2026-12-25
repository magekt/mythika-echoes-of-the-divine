// SPDX-License-Identifier: MIT
(function() {
  // Installable PWA (offline fallback), skip on file://.
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    navigator.serviceWorker.register('sw.js').catch(function() {});
  }

  function failBoot(missing) {
    var message = '[Mythika] boot blocked; missing capability: ' + missing.join(', ');
    if (window.console) console.error(message);
    var status = document.getElementById('status-bar');
    if (status) {
      status.textContent = 'Mythika could not start. Please reload this page.';
      status.setAttribute('role', 'alert');
    }
    var container = document.getElementById('game-container');
    if (container) container.classList.remove('loading');
  }

  // Validate the shared surfaces once, before the loop can repeatedly throw.
  var required = [
    ['G', typeof G === 'undefined'], ['R', typeof R === 'undefined'],
    ['UI', typeof UI === 'undefined'], ['Scene', typeof Scene === 'undefined'],
    ['Input', typeof Input === 'undefined'], ['Fade', typeof Fade === 'undefined']
  ];
  var missing = required.filter(function(item) { return item[1]; }).map(function(item) { return item[0]; });
  if (typeof registerScene !== 'function') missing.push('registerScene');
  if (missing.length) {
    failBoot(missing);
    return;
  }

  // Lazy scene map: scene name -> import path (relative to index.html)
  // These scenes are loaded on demand via dynamic import().
  var LAZY_SCENES = {
    'bazaar': 'src/scenes/bazaar.js',
    'saveLoad': 'src/scenes/saveLoad.js',
    'combatScene': 'src/scenes/combatScene.js'
  };

  // Set of lazy scene names for quick lookup
  var LAZY_SCENE_NAMES = new Set(Object.keys(LAZY_SCENES));

  // Register a lazy scene (called after dynamic import completes)
  function registerLazyScene(name, sceneModule) {
    if (sceneModule && sceneModule.default) {
      registerScene(name, sceneModule.default);
    } else if (sceneModule) {
      // Fallback: check for named exports like bazaarScene, SaveLoadScene, combatScene
      var exportName = name.charAt(0).toUpperCase() + name.slice(1) + 'Scene';
      if (sceneModule[exportName]) {
        registerScene(name, sceneModule[exportName]);
      } else if (sceneModule[name + 'Scene']) {
        registerScene(name, sceneModule[name + 'Scene']);
      } else if (sceneModule[name]) {
        registerScene(name, sceneModule[name]);
      } else {
        // Last resort: find any exported scene-like object
        var keys = Object.keys(sceneModule);
        for (var i = 0; i < keys.length; i++) {
          var key = keys[i];
          if (key.endsWith('Scene') || key === name) {
            registerScene(name, sceneModule[key]);
            break;
          }
        }
      }
    }
    // Remove from lazy set once registered
    LAZY_SCENE_NAMES.delete(name);
  }

  // Ensure a lazy scene is loaded and registered
  // Returns a promise that resolves to either the scene module (on success)
  // or an error object { error: true, sceneName, error: err } (on failure)
  async function ensureSceneLoaded(name) {
    if (!LAZY_SCENES[name]) {
      // Not a lazy scene, or already loaded
      return { success: true };
    }

    // Show loading indicator
    var indicator = document.getElementById('lazy-load-indicator');
    if (indicator) {
      indicator.style.display = 'flex';
      var textEl = indicator.querySelector('.lazy-load-text');
      if (textEl) textEl.textContent = 'Loading ' + name + '...';
    }

    try {
      var module = await import(LAZY_SCENES[name]);
      registerLazyScene(name, module);
      return { success: true };
    } catch (err) {
      if (window.console) console.error('[Mythika] failed to load lazy scene: ' + name, err);
      // Hide indicator on error
      if (indicator) indicator.style.display = 'none';
      // Return error object for caller to handle (show ErrorFallback UI)
      return {
        success: false,
        error: true,
        sceneName: name,
        errorMessage: err && err.message ? err.message : String(err),
        errorStack: err && err.stack ? err.stack : ''
      };
    } finally {
      // Hide indicator after a brief delay so user sees it
      setTimeout(function() {
        if (indicator) indicator.style.display = 'none';
      }, 300);
    }
  }

  // Make ensureSceneLoaded globally available for game.js
  window.ensureSceneLoaded = ensureSceneLoaded;
  window.LAZY_SCENES = LAZY_SCENES;
  window.LAZY_SCENE_NAMES = LAZY_SCENE_NAMES;

  // Resilient registration: one failed/missing script must never kill the
  // whole boot. An undefined scene once aborted this IIFE before boot ran,
  // leaving a painted-but-dead screen with inert buttons.
  // NOTE: `typeof X !== 'undefined'` is required; a bare reference to a
  // scene whose script failed to load throws ReferenceError immediately.
  var SCENE_TABLE = [
    ['title', typeof titleScene !== 'undefined' ? titleScene : null],
    ['characterCreate', typeof characterCreateScene !== 'undefined' ? characterCreateScene : null],
    ['ashram', typeof ashramScene !== 'undefined' ? ashramScene : null],
    ['sanctuary', typeof sanctuaryScene !== 'undefined' ? sanctuaryScene : null],
    ['travelMap', typeof travelMapScene !== 'undefined' ? travelMapScene : null],
    ['zoneExploration', typeof zoneExplorationScene !== 'undefined' ? zoneExplorationScene : null],
    ['party', typeof partyScene !== 'undefined' ? partyScene : null],
    ['cultivationScene', typeof cultivationScene !== 'undefined' ? cultivationScene : null],
    ['alchemyScene', typeof alchemyScene !== 'undefined' ? alchemyScene : null],
    ['punarjanma', typeof punarjanmaScene !== 'undefined' ? punarjanmaScene : null],
    ['spiritBeast', typeof spiritBeastScene !== 'undefined' ? spiritBeastScene : null],
    ['questLog', typeof questLogScene !== 'undefined' ? questLogScene : null],
    ['forge', typeof forgeScene !== 'undefined' ? forgeScene : null],
    ['tournament', typeof tournamentScene !== 'undefined' ? tournamentScene : null],
    ['trials', typeof trialsScene !== 'undefined' ? trialsScene : null],
    ['farm', typeof farmScene !== 'undefined' ? farmScene : null],
    ['fishing', typeof fishingScene !== 'undefined' ? fishingScene : null],
    ['settings', typeof settingsScene !== 'undefined' ? settingsScene : null],
    ['achievements', typeof achievementsScene !== 'undefined' ? achievementsScene : null],
    ['equipment', typeof equipmentScene !== 'undefined' ? equipmentScene : null],
    ['welcome', typeof welcomeScene !== 'undefined' ? welcomeScene : null],
    ['debug', (typeof debugScene !== 'undefined' && /debug/.test(window.location.search)) ? debugScene : null],
    ['journeyScene', typeof journeyScene !== 'undefined' ? journeyScene : null],
    ['encounterScene', typeof encounterScene !== 'undefined' ? encounterScene : null]
  ];
  SCENE_TABLE.forEach(function(pair) {
    try {
      if (pair[1]) registerScene(pair[0], pair[1]);
      // 'debug' is intentionally ungated in prod (SHP-03: ?debug only) —
      // skipping its warn keeps the prod console clean (SHP-04).
      else if (pair[0] !== 'debug' && window.console) console.warn('[Mythika] scene script missing, skipped: ' + pair[0]);
    } catch (err) {
      if (window.console) console.warn('[Mythika] scene registration failed, skipped: ' + pair[0], err);
    }
  });

  // Local enter wrapper: a throwing enter() must not abort the boot
  // (or the game loop never starts and every button stays dead).
  function enterCurrent() {
    var s = G.currentScene;
    if (!s) return;
    try { if (s.enter) s.enter(); }
    catch (err) {
      if (window.console) console.error('[Mythika] scene enter failed', err);
      try { if (typeof Notify !== 'undefined') Notify.show('A screen failed to load', 2.5, '#c83030'); } catch (e2) {}
    }
  }


  // Deterministic early boot: scripts load synchronously at the end of
  // <body>, so the DOM exists right now — start immediately instead of
  // waiting for window.load (which blocks on every subresource). The load
  // listener stays as a safety net; the _booted guard (plus game.js's own
  // _loopStarted guard) makes double-boot impossible.
  function bootGame() {
    if (G._booted) return;
    G._booted = true;
    G._bootStart = performance.now();
    var bootProbe = /[?&]probe(?:&|$)/.test(location.search);
    var bootStarted = bootProbe && performance.now();
    // Fall back to the first registered scene if title itself failed to
    // load — a missing boot scene must not leave a dead canvas.
    G.currentScene = G.scenes['title'] || G.scenes[Object.keys(G.scenes)[0]];
    if (!G.currentScene) {
      if (window.console) console.error('[Mythika] no scenes registered, aborting boot');
      return;
    }
    enterCurrent();
    if (bootProbe) console.log('[Mythika] boot-phase scene-enter=' + (performance.now() - bootStarted).toFixed(1) + 'ms');
    // gInit (canvas, input, audio, rAF loop) lives in game.js.
    if (typeof gInit === 'function') gInit();
    // Fluid typography: auto-scale fonts based on viewport size after G.W/G.H are set.
    if (typeof R !== 'undefined' && R.applyFluidFontScale) R.applyFluidFontScale();
    // Initialize analytics (PWA Foundation v24.0)
    if (typeof Analytics !== 'undefined') Analytics.init();
    Input._ready = true;
    if (window.console && G.state) console.log('[Mythika] booted scene=' + G.state.scene);
    // Belt-and-braces: the CSS boot splash is normally removed by the first
    // rendered frame; never let it cover the game if rendering stalls.
    setTimeout(function() {
      try {
        var el = document.getElementById('game-container');
        if (el && G.frameCount > 0) el.classList.remove('loading', 'out');
      } catch (e) {}
    }, 3000);
  }
  window.addEventListener('load', function() { bootGame(); });
  bootGame();
})();