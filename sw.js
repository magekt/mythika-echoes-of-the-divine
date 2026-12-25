// Mythika service worker v14 (PWA Foundation — v24.0)
// Cache version derived from git tag at build time.
// Assets: cache-first (instant loads). Files missing from the precache list
// are fetched from network, cached at runtime on success, and NEVER reject
// (a rejected FetchEvent promise surfaces as net::ERR_FAILED and can leave
// the game half-booted with dead buttons).
// index.html: network-first so deploys land immediately.
// Background sync: flushes save writes and analytics events on reconnect.
// NOTE: cache writes in the fetch handler are fire-and-forget (no
// e.waitUntil()). During parallel script loads (~110 assets), calling
// e.waitUntil() with caches.open()+c.put() for every successful fetch
// extends too many concurrent fetch events and triggers
// net::ERR_NETWORK_CHANGED in Chrome. All critical assets are precached
// in install(), so runtime cache writes are non-critical.
const CACHE = 'mythika-v28';

// Lazily opened cache reference to avoid repeated caches.open() calls
// during parallel asset loads (IndexedDB-backed Cache API chokes on
// too many concurrent open/put transactions).
var _cachePromise = null;
function _getCache() {
  if (!_cachePromise) {
    _cachePromise = caches.open(CACHE);
  }
  return _cachePromise;
}

const ASSETS = [
'src/engine/viewport.js',
'src/engine/game.js',
  'src/engine/lifecycle.js',
  'src/engine/scene.js',
  'src/engine/navigation.js',
  'src/engine/navigation_routes.js',
  'src/engine/diagnostics.js',
  'src/engine/scene-helpers.js',
  'src/engine/deprecation.js',
  'src/engine/input.js',
  'src/engine/audio.js',
  'src/engine/renderer.js',
  'src/engine/tinyraycaster.js',
  'src/engine/raycaster.js',
  'src/engine/backgrounds.js',
  'src/engine/errorReporter.js',
  'src/engine/analytics.js',
  'src/engine/recovery.js',
  'src/data/heroes.js',
  'src/data/enemies.js',
  'src/data/zones.js',
  'src/data/map_layout.js',
  'src/data/landmarks.js',
  'src/data/influence_rules.js',
  'src/data/perks.js',
  'src/data/auras.js',
  'src/data/items.js',
  'src/data/classes.js',
  'src/data/cultivation.js',
  'src/data/alchemy_recipes.js',
  'src/data/spirit_beasts.js',
  'src/data/quests.js',
  'src/data/achievements.js',
  'src/data/journeys.js',
  'src/systems/economy.js',
  'src/systems/hints.js',
  'src/systems/progression.js',
  'src/systems/combat.js',
  'src/systems/duel.js',
  'src/systems/cultivation_sys.js',
  'src/systems/alchemy.js',
  'src/systems/bond.js',
  'src/systems/save.js',
  'src/systems/onboarding.js',
  'src/systems/world_state.js',
  'src/systems/influence.js',
  'src/systems/landmarks.js',
  'src/systems/farm.js',
  'src/systems/quest.js',
  'src/systems/achievements.js',
  'src/systems/journey.js',
  'src/systems/tour.js',
  'src/systems/gloss.js',
  'src/systems/encounter.js',
  'src/systems/living_zones.js',
  'src/systems/fogOfWar.js',
  'src/systems/stealth.js',
  'src/systems/positioning.js',
  'src/systems/enemyAI.js',
  'src/systems/mapGenerator.js',
  'src/systems/narrative_echoes.js',
  'src/systems/world_events.js',
  'src/data/encounters.js',
  'src/data/zone_variants.js',
  'src/data/bonds.js',
  'src/data/narrative_echoes.js',
  'src/data/world_events.js',
  'src/systems/zoneArt.js',
  'src/systems/combatFx.js',
  'src/systems/enemyPortraits.js',
  'src/systems/zone_rewards.js',
  'src/scenes/encounterScene.js',
  'src/ui/component.js',
  'src/ui/button.js',
  'src/ui/fab.js',
  'src/ui/panel.js',
  'src/ui/progressBar.js',
  'src/ui/text.js',
  'src/ui/list.js',
  'src/ui/tabbar.js',
  'src/ui/modal.js',
  'src/ui/card.js',
  'src/ui/heroSurface.js',
  'src/ui/feedback.js',
  'src/ui/hud.js',
  'src/ui/design-tokens.js',
  'src/ui/errorBoundary.js',
  'src/ui/loadingOverlay.js',
  'src/scenes/title.js',
  'src/scenes/characterCreate.js',
  'src/scenes/ashram.js',
  'src/scenes/sanctuary.js',
  'src/scenes/map_helpers.js',
  'src/scenes/travelMap.js',
  'src/scenes/zoneExploration.js',
  'src/scenes/combatScene.js',
  'src/scenes/party.js',
  'src/scenes/cultivationScene.js',
  'src/scenes/alchemyScene.js',
  'src/scenes/punarjanma.js',
  'src/scenes/spiritBeast.js',
  'src/scenes/forge.js',
  'src/scenes/tournament.js',
  'src/scenes/trials.js',
  'src/scenes/bazaar.js',
  'src/scenes/farm.js',
  'src/scenes/fishing.js',
  'src/scenes/saveLoad.js',
  'src/scenes/settings.js',
  'src/scenes/questLog.js',
  'src/scenes/equipment.js',
  'src/scenes/achievementsScene.js',
  'src/scenes/debug.js',
  'src/scenes/welcome.js',
  'src/scenes/journeyScene.js',
  'src/main.js',
  'tools/bundle-audit.js',
  'styles/game.css',
  'manifest.json',
  'icon-192.png',
  'icon-512.png'
];

self.addEventListener('install', function(e) {
  e.waitUntil(
    caches.open(CACHE).then(function(c) {
      // Tolerant precache: one missing file must not fail the whole install
      // (c.addAll is atomic and would pin the old worker in place forever).
      return Promise.all(ASSETS.concat(['./', './index.html']).map(function(url) {
        return c.add(url).catch(function() { return null; });
      }));
    }).then(function() { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function(e) {
  e.waitUntil(
    caches.keys().then(function(keys) {
      return Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)));
    }).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', function(e) {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== self.location.origin) return;
  const url = e.request.url;

  // Always revalidate the shell so deploys are picked up immediately.
  if (url.endsWith('/index.html') || url.endsWith('/')) {
    e.respondWith(
      fetch(e.request).then(res => {
        const copy = res.clone();
        e.waitUntil(
          caches.open(CACHE).then(function(c) {
            return c.put('./index.html', copy).catch(function() {});
          })
        );
        return res;
      }).catch(() => caches.match('./index.html'))
    );
    return;
  }

  // Cache-first with runtime caching and a guaranteed non-rejecting tail:
  // Only serve from cache if the cached response is actually valid (ok).
  // If cache misses or fetch fails, fall through to network, then cache
  // as a last resort. Never return an empty/stale response that kills
  // dependent boot code (uniqueContextId not found, ERR_NETWORK_CHANGED).
  e.respondWith(
    caches.match(e.request).then(function(hit) {
      if (hit && hit.ok) return hit;
      // Cache miss or stale/invalid entry — try network.
      return fetch(e.request).then(function(res) {
        if (res && res.status === 200) {
          const copy = res.clone();
          // Fire-and-forget cache write — no e.waitUntil() so we don't
          // hold open too many concurrent fetch events during parallel
          // script loads (which triggers net::ERR_NETWORK_CHANGED).
          _getCache().then(function(c) {
            return c.put(e.request, copy).catch(function() {});
          });
        }
        return res;
      }).catch(function() {
        // Network failed — last-resort cache lookup (URL variants may match).
        return caches.match(e.request).then(function(cached) {
          if (cached && cached.ok) return cached;
          if (e.request.mode === 'navigate') return caches.match('./index.html');
          return new Response('', { status: 503, statusText: 'Service Unavailable' });
        });
      });
    })
  );
});

// Background sync: notify clients to flush save/analytics queue on reconnect.
self.addEventListener('sync', function(e) {
  if (e.tag === 'sync-saves-analytics') {
    e.waitUntil(
      self.clients.matchAll().then(function(clients) {
        clients.forEach(function(client) {
          client.postMessage({ type: 'SYNC_FLUSH' });
        });
      })
    );
  }
});
