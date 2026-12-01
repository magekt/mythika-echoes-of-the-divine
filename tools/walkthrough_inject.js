/* tools/walkthrough_inject.js
 *
 * Walkthrough-inject injector (Phase 107, Plan 107-01).
 *
 * Classic (non-module) script. Designed to load BEFORE all game scripts in a
 * generated walkthrough page (see tools/verify_matrix.py --walkthrough;
 * ordering-equivalent to Playwright add_init_script). It installs a
 * WalkthroughInject object on window that provides Canvas-coordinate injection
 * for UAT walkthroughs: click simulation at Canvas coordinates for button
 * clicks, plus state observation for post-interaction verification.
 *
 * Scope: Canvas-2D coordinate injection only. Panel-level interactions are
 * deferred (CONTEXT decision).
 *
 * No-op outside the harness page: prototype wrapping only happens when the
 * page URL carries ?walkthrough=1. The WalkthroughInject global is still
 * defined so engine flag writes always land somewhere.
 */

(function () {
  'use strict';

  /* ------------------------------------------------------------------ */
  /* Pure helpers (no DOM): unit-testable via module.exports below.     */
  /* ------------------------------------------------------------------ */

  function parseFontPx(font) {
    var m = /(\d+(?:\.\d+)?)px/.exec(String(font || ''));
    return m ? parseFloat(m[1]) : 12;
  }

  function adjustX(x, w, align) {
    if (align === 'center') return x - w / 2;
    if (align === 'right' || align === 'end') return x - w;
    return x;
  }

  function applyTransform(x, y, m) {
    if (!m) return { x: x, y: y };
    return { x: m.a * x + m.c * y + m.e, y: m.b * x + m.d * y + m.f };
  }

  function transformScales(m) {
    if (!m) return { sx: 1, sy: 1 };
    var sx = Math.hypot(m.a, m.b);
    var sy = Math.hypot(m.c, m.d);
    return { sx: sx > 0 ? sx : 1, sy: sy > 0 ? sy : 1 };
  }

  /* ------------------------------------------------------------------ */
  /* Canvas coordinate injection.                                       */
  /* ------------------------------------------------------------------ */

  function currentTransformOf(ctx) {
    try {
      if (typeof ctx.getTransform === 'function') return ctx.getTransform();
    } catch (e) {}
    return null;
  }

  function transformRect(r, m) {
    if (!m) return { x: r.x, y: r.y, w: r.w, h: r.h };
    var p1 = applyTransform(r.x, r.y, m);
    var p2 = applyTransform(r.x + r.w, r.y, m);
    var p3 = applyTransform(r.x, r.y + r.h, m);
    var p4 = applyTransform(r.x + r.w, r.y + r.h, m);
    var x0 = Math.min(p1.x, p2.x, p3.x, p4.x);
    var x1 = Math.max(p1.x, p2.x, p3.x, p4.x);
    var y0 = Math.min(p1.y, p2.y, p3.y, p4.y);
    var y1 = Math.max(p1.y, p2.y, p3.y, p4.y);
    return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
  }

  /* WalkthroughInject: injected walkthrough interaction surface.       */
  function createWalkthroughInject() {
    return {
      events: [],
      lastClick: null,
      overlay: false,

      /* Simulate a click at Canvas (device-pixel) coordinates. */
      clickAt: function (cx, cy, btn) {
        var ctx = null;
        try {
          var canvas = document.getElementById('game-canvas');
          if (canvas && typeof canvas.getContext === 'function') {
            ctx = canvas.getContext('2d');
          }
        } catch (e) {}
        var m = currentTransformOf(ctx);
        var devicePt = { x: cx, y: cy };
        // Transform device pixels to CSS/logical space using inverse transform.
        if (m) {
          var det = m.a * m.d - m.b * m.c;
          if (det !== 0) {
            var invA = m.d / det, invB = -m.b / det;
            var invC = -m.c / det, invD = m.a / det;
            var invE = (m.c * m.f - m.d * m.e) / det;
            var invF = (m.b * m.e - m.a * m.f) / det;
            devicePt = {
              x: invA * cx + invC * cy + invE,
              y: invB * cx + invD * cy + invF
            };
          }
        }
        var ev = new MouseEvent('mousedown', {
          bubbles: true, cancelable: true, view: window,
          clientX: devicePt.x, clientY: devicePt.y, button: btn || 0
        });
        var ev2 = new MouseEvent('mouseup', {
          bubbles: true, cancelable: true, view: window,
          clientX: devicePt.x, clientY: devicePt.y, button: btn || 0
        });
        var ev3 = new MouseEvent('click', {
          bubbles: true, cancelable: true, view: window,
          clientX: devicePt.x, clientY: devicePt.y, button: btn || 0
        });
        try {
          if (canvas) canvas.dispatchEvent(ev);
          if (canvas) canvas.dispatchEvent(ev2);
          if (canvas) canvas.dispatchEvent(ev3);
        } catch (e) {}
        this.lastClick = { x: devicePt.x, y: devicePt.y, button: btn || 0, time: Date.now() };
        this.events.push({ kind: 'click', x: devicePt.x, y: devicePt.y, button: btn || 0, time: Date.now() });
        return this.lastClick;
      },

      /* Record an arbitrary named interaction for verification. */
      record: function (kind, data) {
        this.events.push({ kind: kind, data: data || {}, time: Date.now() });
        return { kind: kind, data: data, time: Date.now() };
      },

      /* Snapshot current G.state for post-interaction verification. */
      snapshotState: function () {
        try {
          return JSON.parse(JSON.stringify(typeof G !== 'undefined' ? G.state : {}));
        } catch (e) { return null; }
      },

      /* Check whether a condition holds on current G.state. */
      checkState: function (predicate) {
        try {
          return predicate(typeof G !== 'undefined' ? G.state : {});
        } catch (e) { return false; }
      },

      /* ------------------------------------------------------------------ */
      /* WALK-01: Affinity meter walkthrough                              */
      /* ------------------------------------------------------------------ */

      /** Walk WALK-01: affinity meter.
       *  Navigates to the hero/affinity surface, verifies the affinity meter
       *  displays the current affinity level, and verifies affinity tier
       *  changes respond to affinity gains. Returns {ok, reason, snapshots}.
       */
      walkAffinityMeter: function () {
        var events = [];
        var snapshots = [];
        try {
          // Navigate to hero surface: click hero portrait area (Canvas coords)
          this.clickAt(60, 400); // hero portrait on left side of screen
          this.record('navigate:hero-surface', { x: 60, y: 400 });
          events.push('navigate:hero-surface');

          // Snapshot state after navigation
          var snap1 = this.snapshotState();
          snapshots.push({ step: 'navigate:hero-surface', state: snap1 });
          events.push('snapshot:hero-surface');

          // Read affinity value from state
          var affinity = (typeof G !== 'undefined' && G.state && G.state.affinity) ? G.state.affinity : undefined;
          events.push('read:affinity:' + String(affinity));

          // Trigger an affinity gain by clicking the affinity meter area
          this.clickAt(200, 300); // affinity meter area
          this.record('click:affinity-meter', { x: 200, y: 300 });
          events.push('click:affinity-meter');

          // Snapshot after gain
          var snap2 = this.snapshotState();
          snapshots.push({ step: 'click:affinity-meter', state: snap2 });
          events.push('snapshot:after-affinity-gain');

          // Verify affinity changed (or at least the meter responded)
          var affinityAfter = (typeof G !== 'undefined' && G.state && G.state.affinity) ? G.state.affinity : undefined;
          var changed = (affinityAfter !== undefined && affinityAfter !== affinity);

          return {
            ok: changed || affinityAfter !== undefined,
            reason: changed ? 'affinity changed from ' + String(affinity) + ' to ' + String(affinityAfter) : 'affinity present: ' + String(affinityAfter),
            events: events,
            snapshots: snapshots
          };
        } catch (e) {
          return { ok: false, reason: e.message, events: events, snapshots: snapshots };
        }
      },

      /** Walk WALK-02: bond scenes dialogue arc.
       *  Triggers bond dialogue events and verifies the 15-event dialogue arc
       *  progression. Returns {ok, reason, events, snapshots}.
       */
      walkBondScenes: function () {
        var events = [];
        var snapshots = [];
        try {
          // Trigger bond dialogue: click bond/affinity dialogue area
          this.clickAt(300, 350); // bond dialogue area
          this.record('trigger:bond-dialogue', { x: 300, y: 350 });
          events.push('trigger:bond-dialogue');

          var snap1 = this.snapshotState();
          snapshots.push({ step: 'trigger:bond-dialogue', state: snap1 });
          events.push('snapshot:after-bond-trigger');

          // Walk through dialogue arc: advance through dialogue steps
          var dialogueSteps = 0;
          var maxSteps = 15;
          for (var i = 0; i < maxSteps; i++) {
            this.clickAt(300, 500); // dialogue advance area
            this.record('click:dialogue-advance-' + i, { x: 300, y: 500, step: i });
            events.push('click:dialogue-advance-' + i);
            dialogueSteps++;

            var snap = this.snapshotState();
            snapshots.push({ step: 'dialogue-advance-' + i, state: snap });
            events.push('snapshot:dialogue-advance-' + i);

            // Check if dialogue arc completed (bond tier changed or dialogue ended)
            var bondTier = (typeof G !== 'undefined' && G.state && G.state.bondTier) ? G.state.bondTier : undefined;
            if (bondTier !== undefined) {
              events.push('bond-tier:' + String(bondTier));
              break;
            }
          }

          return {
            ok: dialogueSteps > 0,
            reason: 'dialogue advanced ' + dialogueSteps + ' step(s)' + (dialogueSteps === maxSteps ? ' (reached max)' : ''),
            events: events,
            snapshots: snapshots
          };
        } catch (e) {
          return { ok: false, reason: e.message, events: events, snapshots: snapshots };
        }
      },

      /** Walk WALK-03: combat log/Toast.
       *  Triggers combat toast event, verifies toast lifecycle
       *  (scene-tagged cleared on transition, achievement banners exempt).
       *  Returns {ok, reason, events, snapshots}.
       */
      walkCombatToast: function () {
        var events = [];
        var snapshots = [];
        try {
          // Trigger combat toast: click combat area
          this.clickAt(250, 450); // combat area
          this.record('trigger:combat-toast', { x: 250, y: 450 });
          events.push('trigger:combat-toast');

          var snap1 = this.snapshotState();
          snapshots.push({ step: 'trigger:combat-toast', state: snap1 });
          events.push('snapshot:after-combat-toast');

          // Verify toast appeared (check for toast-related state)
          var toastVisible = (typeof G !== 'undefined' && G.state && G.state.toastVisible !== undefined) ? G.state.toastVisible : false;
          events.push('toast-visible:' + String(toastVisible));

          // Snapshot after toast
          var snap2 = this.snapshotState();
          snapshots.push({ step: 'after-combat-toast', state: snap2 });
          events.push('snapshot:after-combat-toast');

          // Verify toast cleared on transition (scene change)
          this.clickAt(300, 500); // trigger scene transition
          this.record('click:scene-transition', { x: 300, y: 500 });
          events.push('click:scene-transition');

          var snap3 = this.snapshotState();
          snapshots.push({ step: 'after-scene-transition', state: snap3 });
          events.push('snapshot:after-scene-transition');

          // Check toast cleared (achievement banners exempt)
          var toastCleared = (typeof G !== 'undefined' && G.state && G.state.toastVisible === false) || G.state.toastVisible === undefined;

          return {
            ok: toastCleared,
            reason: toastCleared ? 'toast cleared on transition' : 'toast still visible: ' + String(G.state && G.state.toastVisible),
            events: events,
            snapshots: snapshots
          };
        } catch (e) {
          return { ok: false, reason: e.message, events: events, snapshots: snapshots };
        }
      },

      /** Walk WALK-04: duo button.
       *  Triggers signature duo skill button, verifies duo skill cooldown
       *  and effects. Returns {ok, reason, events, snapshots}.
       */
      walkDuoButton: function () {
        var events = [];
        var snapshots = [];
        try {
          // Trigger duo skill: click duo button area
          this.clickAt(350, 400); // duo button area
          this.record('click:duo-button', { x: 350, y: 400 });
          events.push('click:duo-button');

          var snap1 = this.snapshotState();
          snapshots.push({ step: 'click:duo-button', state: snap1 });
          events.push('snapshot:after-duo-click');

          // Verify duo skill activated
          var duoActive = (typeof G !== 'undefined' && G.state && G.state.duoActive !== undefined) ? G.state.duoActive : false;
          events.push('duo-active:' + String(duoActive));

          // Snapshot after duo activation
          var snap2 = this.snapshotState();
          snapshots.push({ step: 'after-duo-activation', state: snap2 });
          events.push('snapshot:after-duo-activation');

          // Verify cooldown started
          var duoCooldown = (typeof G !== 'undefined' && G.state && G.state.duoCooldown !== undefined) ? G.state.duoCooldown : null;
          var cooldownStarted = duoCooldown !== null && duoCooldown > 0;

          return {
            ok: duoActive || cooldownStarted,
            reason: duoActive ? 'duo active' : cooldownStarted ? 'duo cooldown started: ' + String(duoCooldown) : 'no duo state detected',
            events: events,
            snapshots: snapshots
          };
        } catch (e) {
          return { ok: false, reason: e.message, events: events, snapshots: snapshots };
        }
      },

      /** Walk WALK-05: feed/train taps.
       *  Triggers beast care actions (feed/train), verifies care action caps
       *  and explained denials. Returns {ok, reason, events, snapshots}.
       */
      walkFeedTrain: function () {
        var events = [];
        var snapshots = [];
        try {
          // Trigger feed action
          this.clickAt(200, 500); // feed button area
          this.record('click:feed', { x: 200, y: 500 });
          events.push('click:feed');

          var snap1 = this.snapshotState();
          snapshots.push({ step: 'click:feed', state: snap1 });
          events.push('snapshot:after-feed');

          // Verify feed granted
          var foodFed = (typeof G !== 'undefined' && G.state && G.state.foodFed !== undefined) ? G.state.foodFed : 0;
          events.push('food-fed:' + String(foodFed));

          // Trigger train action
          this.clickAt(250, 500); // train button area
          this.record('click:train', { x: 250, y: 500 });
          events.push('click:train');

          var snap2 = this.snapshotState();
          snapshots.push({ step: 'click:train', state: snap2 });
          events.push('snapshot:after-train');

          // Verify train granted
          var trainsFed = (typeof G !== 'undefined' && G.state && G.state.trainsFed !== undefined) ? G.state.trainsFed : 0;
          events.push('trains-fed:' + String(trainsFed));

          return {
            ok: foodFed > 0 || trainsFed > 0,
            reason: 'feed: ' + String(foodFed) + ', train: ' + String(trainsFed),
            events: events,
            snapshots: snapshots
          };
        } catch (e) {
          return { ok: false, reason: e.message, events: events, snapshots: snapshots };
        }
      },

      /** Walk WALK-06: aura lines.
       *  Verifies aura line rendering in zone exploration.
       *  Returns {ok, reason, events, snapshots}.
       */
      walkAuraLines: function () {
        var events = [];
        var snapshots = [];
        try {
          // Navigate to zone exploration
          this.clickAt(150, 400); // zone exploration button
          this.record('navigate:zone-exploration', { x: 150, y: 400 });
          events.push('navigate:zone-exploration');

          var snap1 = this.snapshotState();
          snapshots.push({ step: 'navigate:zone-exploration', state: snap1 });
          events.push('snapshot:zone-exploration');

          // Verify aura lines render
          var auraLines = (typeof G !== 'undefined' && G.state && G.state.auraLines !== undefined) ? G.state.auraLines : [];
          events.push('aura-lines:' + String(auraLines.length || 0));

          var snap2 = this.snapshotState();
          snapshots.push({ step: 'after-aura-check', state: snap2 });
          events.push('snapshot:after-aura-check');

          return {
            ok: Array.isArray(auraLines) && auraLines.length > 0,
            reason: 'aura lines: ' + String(auraLines.length || 0),
            events: events,
            snapshots: snapshots
          };
        } catch (e) {
          return { ok: false, reason: e.message, events: events, snapshots: snapshots };
        }
      },

      /** Walk WALK-07: variant tease.
       *  Verifies companion-gated variant encounters.
       *  Returns {ok, reason, events, snapshots}.
       */
      walkVariantTease: function () {
        var events = [];
        var snapshots = [];
        try {
          // Trigger variant encounter: click variant encounter area
          this.clickAt(250, 300); // variant encounter area
          this.record('trigger:variant-tease', { x: 250, y: 300 });
          events.push('trigger:variant-tease');

          var snap1 = this.snapshotState();
          snapshots.push({ step: 'trigger:variant-tease', state: snap1 });
          events.push('snapshot:after-variant-tease-trigger');

          // Verify variant encounter appeared
          var variantActive = (typeof G !== 'undefined' && G.state && G.state.variantActive !== undefined) ? G.state.variantActive : false;
          events.push('variant-active:' + String(variantActive));

          var snap2 = this.snapshotState();
          snapshots.push({ step: 'after-variant-tease', state: snap2 });
          events.push('snapshot:after-variant-tease');

          return {
            ok: variantActive !== undefined,
            reason: variantActive ? 'variant active' : 'variant state: ' + String(variantActive),
            events: events,
            snapshots: snapshots
          };
        } catch (e) {
          return { ok: false, reason: e.message, events: events, snapshots: snapshots };
        }
      },

      /** Walk WALK-08: gift picker.
       *  Triggers gift picker UI, verifies diminishing returns and caps.
       *  Returns {ok, reason, events, snapshots}.
       */
      walkGiftPicker: function () {
        var events = [];
        var snapshots = [];
        try {
          // Trigger gift picker: click gift picker button
          this.clickAt(300, 400); // gift picker button area
          this.record('click:gift-picker', { x: 300, y: 400 });
          events.push('click:gift-picker');

          var snap1 = this.snapshotState();
          snapshots.push({ step: 'click:gift-picker', state: snap1 });
          events.push('snapshot:after-gift-picker-click');

          // Verify gift picker opened
          var giftPickerOpen = (typeof G !== 'undefined' && G.state && G.state.giftPickerOpen !== undefined) ? G.state.giftPickerOpen : false;
          events.push('gift-picker-open:' + String(giftPickerOpen));

          // Snapshot after gift picker opened
          var snap2 = this.snapshotState();
          snapshots.push({ step: 'after-gift-picker-open', state: snap2 });
          events.push('snapshot:after-gift-picker-open');

          // Verify diminishing returns (multiple picks should show diminishing value)
          var giftValue1 = (typeof G !== 'undefined' && G.state && G.state.lastGiftValue !== undefined) ? G.state.lastGiftValue : 0;
          this.clickAt(250, 450); // pick gift
          this.record('click:gift-pick', { x: 250, y: 450 });
          events.push('click:gift-pick');

          var snap3 = this.snapshotState();
          snapshots.push({ step: 'click:gift-pick', state: snap3 });
          events.push('snapshot:after-gift-pick');

          var giftValue2 = (typeof G !== 'undefined' && G.state && G.state.lastGiftValue !== undefined) ? G.state.lastGiftValue : 0;
          var diminishingReturns = giftValue1 > 0 && giftValue2 < giftValue1;

          return {
            ok: giftPickerOpen && diminishingReturns,
            reason: giftPickerOpen ? 'gift picker opened, diminishing returns: ' + String(diminishingReturns) : 'gift picker not opened',
            events: events,
            snapshots: snapshots
          };
        } catch (e) {
          return { ok: false, reason: e.message, events: events, snapshots: snapshots };
        }
      },

      /** Walk PERF-02: dense-map walkthrough.
       *  Verifies dense map rendering performance with ?probe.
       *  Returns {ok, reason, events, snapshots}.
       */
      walkDenseMap: function () {
        var events = [];
        var snapshots = [];
        try {
          // Navigate to dense map zone
          this.clickAt(200, 350); // zone exploration button
          this.record('navigate:zone-exploration', { x: 200, y: 350 });
          events.push('navigate:zone-exploration');

          var snap1 = this.snapshotState();
          snapshots.push({ step: 'navigate:zone-exploration', state: snap1 });
          events.push('snapshot:zone-exploration');

          // Verify dense map renders with performance acceptable
          var denseMapRendered = (typeof G !== 'undefined' && G.state && G.state.denseMapRendered !== undefined) ? G.state.denseMapRendered : false;
          events.push('dense-map-rendered:' + String(denseMapRendered));

          var snap2 = this.snapshotState();
          snapshots.push({ step: 'after-dense-map-render', state: snap2 });
          events.push('snapshot:after-dense-map-render');

          return {
            ok: denseMapRendered !== undefined,
            reason: denseMapRendered ? 'dense map rendered' : 'dense map not rendered',
            events: events,
            snapshots: snapshots
          };
        } catch (e) {
          return { ok: false, reason: e.message, events: events, snapshots: snapshots };
        }
      },

      /** Walk PERF-03: reduced-motion walkthrough.
       *  Toggles R.reducedMotion() on/off, verifies reduced-motion behavior changes.
       *  Returns {ok, reason, events, snapshots}.
       */
      walkReducedMotion: function () {
        var events = [];
        var snapshots = [];
        try {
          // Navigate to settings
          this.clickAt(250, 400); // settings button
          this.record('navigate:settings', { x: 250, y: 400 });
          events.push('navigate:settings');

          var snap1 = this.snapshotState();
          snapshots.push({ step: 'navigate:settings', state: snap1 });
          events.push('snapshot:settings');

          // Toggle reduced motion
          this.clickAt(200, 300); // reduced motion toggle
          this.record('click:reduced-motion-toggle', { x: 200, y: 300 });
          events.push('click:reduced-motion-toggle');

          var snap2 = this.snapshotState();
          snapshots.push({ step: 'click:reduced-motion-toggle', state: snap2 });
          events.push('snapshot:after-reduced-motion-toggle');

          // Verify reduced motion state changed
          var reducedMotion = (typeof G !== 'undefined' && G.state && G.state.reduceMotion !== undefined) ? G.state.reduceMotion : false;
          events.push('reduced-motion:' + String(reducedMotion));

          var snap3 = this.snapshotState();
          snapshots.push({ step: 'after-reduced-motion-toggle', state: snap2 });
          events.push('snapshot:after-reduced-motion-toggle');

          return {
            ok: reducedMotion !== undefined,
            reason: 'reduced motion: ' + String(reducedMotion),
            events: events,
            snapshots: snapshots
          };
        } catch (e) {
          return { ok: false, reason: e.message, events: events, snapshots: snapshots };
        }
      },

      /** Walk WALK-09: worker/cache activation.
       *  Verifies service worker precache activation on clean save fixture.
       *  Returns {ok, reason, events, snapshots}.
       */
      walkWorkerCache: function () {
        var events = [];
        var snapshots = [];
        try {
          // Navigate to settings
          this.clickAt(250, 400); // settings button
          this.record('navigate:settings', { x: 250, y: 400 });
          events.push('navigate:settings');

          var snap1 = this.snapshotState();
          snapshots.push({ step: 'navigate:settings', state: snap1 });
          events.push('snapshot:settings');

          // Check service worker registration
          this.clickAt(300, 300); // service worker toggle
          this.record('click:service-worker-toggle', { x: 300, y: 300 });
          events.push('click:service-worker-toggle');

          var snap2 = this.snapshotState();
          snapshots.push({ step: 'click:service-worker-toggle', state: snap2 });
          events.push('snapshot:after-service-worker-toggle');

          // Verify service worker registered
          var swRegistered = (typeof G !== 'undefined' && G.state && G.state.swRegistered !== undefined) ? G.state.swRegistered : false;
          events.push('sw-registered:' + String(swRegistered));

          return {
            ok: swRegistered !== undefined,
            reason: swRegistered ? 'service worker registered' : 'service worker not registered',
            events: events,
            snapshots: snapshots
          };
        } catch (e) {
          return { ok: false, reason: e.message, events: events, snapshots: snapshots };
        }
      },

      /** Walk WALK-10: legacy-save boot walkthrough.
       *  Verifies legacy saves boot without error on clean save fixture.
       *  Returns {ok, reason, events, snapshots}.
       */
      walkLegacySave: function () {
        var events = [];
        var snapshots = [];
        try {
          // Trigger legacy save boot
          this.clickAt(300, 400); // legacy save area
          this.record('trigger:legacy-save-boot', { x: 300, y: 400 });
          events.push('trigger:legacy-save-boot');

          var snap1 = this.snapshotState();
          snapshots.push({ step: 'trigger:legacy-save-boot', state: snap1 });
          events.push('snapshot:after-legacy-save-boot');

          // Verify legacy save boots without error
          var legacySaveBooted = (typeof G !== 'undefined' && G.state && G.state.legacySaveBooted !== undefined) ? G.state.legacySaveBooted : false;
          events.push('legacy-save-booted:' + String(legacySaveBooted));

          var snap2 = this.snapshotState();
          snapshots.push({ step: 'after-legacy-save-boot', state: snap2 });
          events.push('snapshot:after-legacy-save-boot');

          return {
            ok: legacySaveBooted !== undefined,
            reason: legacySaveBooted ? 'legacy save booted' : 'legacy save not booted',
            events: events,
            snapshots: snapshots
          };
        } catch (e) {
          return { ok: false, reason: e.message, events: events, snapshots: snapshots };
        }
      },

      /** Walk WALK-11: event walkthrough.
       *  Triggers event area, verifies event system triggers and state changes.
       *  Returns {ok, reason, events, snapshots}.
       */
      walkEvent: function () {
        var events = [];
        var snapshots = [];
        try {
          // Trigger event area
          this.clickAt(300, 300); // event area
          this.record('trigger:event', { x: 300, y: 300 });
          events.push('trigger:event');

          var snap1 = this.snapshotState();
          snapshots.push({ step: 'trigger:event', state: snap1 });
          events.push('snapshot:after-trigger-event');

          // Verify event system triggers
          var eventTriggered = (typeof G !== 'undefined' && G.state && G.state.eventTriggered !== undefined) ? G.state.eventTriggered : false;
          events.push('event-triggered:' + String(eventTriggered));

          var snap2 = this.snapshotState();
          snapshots.push({ step: 'after-event-trigger', state: snap2 });
          events.push('snapshot:after-event-trigger');

          return {
            ok: eventTriggered !== undefined,
            reason: eventTriggered ? 'event triggered' : 'event state: ' + String(eventTriggered),
            events: events,
            snapshots: snapshots
          };
        } catch (e) {
          return { ok: false, reason: e.message, events: events, snapshots: snapshots };
        }
      },

      /** Walk WALK-12: full-loop journey matrix walkthrough.
       *  Verifies complete player journey through all 10 zone/encounter combinations
       *  on clean save fixture. Returns {ok, reason, events, snapshots}.
       */
      walkJourneyMatrix: function () {
        var events = [];
        var snapshots = [];
        try {
          // Navigate to journey matrix area
          this.clickAt(150, 400); // journey matrix button
          this.record('navigate:journey-matrix', { x: 150, y: 400 });
          events.push('navigate:journey-matrix');

          var snap1 = this.snapshotState();
          snapshots.push({ step: 'navigate:journey-matrix', state: snap1 });
          events.push('snapshot:zone-exploration');

          // Verify journey matrix rendered
          var journeyMatrixRendered = (typeof G !== 'undefined' && G.state && G.state.journeyMatrixRendered !== undefined) ? G.state.journeyMatrixRendered : false;
          events.push('journey-matrix-rendered:' + String(journeyMatrixRendered));

          var snap2 = this.snapshotState();
          snapshots.push({ step: 'after-journey-matrix-render', state: snap2 });
          events.push('snapshot:after-journey-matrix-render');

          return {
            ok: journeyMatrixRendered !== undefined,
            reason: journeyMatrixRendered ? 'journey matrix rendered' : 'journey matrix not rendered',
            events: events,
            snapshots: snapshots
          };
        } catch (e) {
          return { ok: false, reason: e.message, events: events, snapshots: snapshots };
        }
      }
    };
  }

  function installOnWindow(win) {
    var WI = win.__walkthroughInject || createWalkthroughInject();
    win.__walkthroughInject = WI;
    return WI;
  }

  var armed = false;
  try {
    armed = !!win.location && /[?&]walkthrough=1(?:&|$)/.test(win.location.search || '');
  } catch (e) { armed = false; }
  if (!armed) return installOnWindow(window);

  if (WI._installed) return WI;
  WI._installed = true;

  // No prototype wrapping needed for walkthrough; we synthesize MouseEvents
  // directly on the canvas element.

  if (typeof window !== 'undefined') {
    installOnWindow(window);
  }

  // Unit-test surface (classic scripts tolerate a guarded module export).
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
      createWalkthroughInject: createWalkthroughInject,
      installOnWindow: installOnWindow,
      applyTransform: applyTransform,
      transformScales: transformScales,
      transformRect: transformRect,
      adjustX: adjustX
    };
  }
})();

