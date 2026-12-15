const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.resolve(__dirname, '..');
const TRAVEL_MAP_PATH = path.join(ROOT, 'src/scenes/travelMap.js');
const ZONES_PATH = path.join(ROOT, 'src/data/zones.js');
const MAP_HELPERS_PATH = path.join(ROOT, 'src/scenes/map_helpers.js');
const LANDMARKS_PATH = path.join(ROOT, 'src/data/landmarks.js');

// ===== Set up VM context ONCE =====

const calls = {
  checkedZones: [],
  notified: [],
  notices: [],
  text: [],
  arcs: [],
  rects: []
};

const baseContext = vm.createContext({
  console,
  performance: { now: () => 0 },
  Math,
  Object,
  Array,
  Number,
  Boolean,
  Scene: { create: definition => definition },
  Hints: { show() {} },
  G: {
    W: 400,
    H: 800,
    CONTENT_TOP: 0,
    state: {
      currentZone: 'aryavarta',
      zoneProgress: { aryavarta: 100, dandaka: 0, meru: 0, patala: 0, svarga: 0, tapobhumi: 0 },
      flags: {},
      worldState: {
        discoveredLandmarks: [],
        encounterHistory: []
      }
    }
  },
  ZONES: {
    aryavarta: { id: 'aryavarta', name: 'Aryavarta Grasslands', desc: 'First region', minLvl: 1, maxLvl: 5, realm: 'manushya', reqZone: null, reqLevel: 1, landmarks: ['naradaStone', 'forestSpirit'], encounters: ['bandit', 'wolf'] },
    dandaka: { id: 'dandaka', name: 'Dandaka Forest', desc: 'Forest', minLvl: 5, maxLvl: 10, realm: 'sadhaka', reqZone: 'aryavarta', reqLevel: 5, landmarks: ['nagaFord', 'shadowAltar'], encounters: ['wraith', 'darkElf'] },
    meru: { id: 'meru', name: 'Mount Meru', desc: 'Peak', minLvl: 12, maxLvl: 15, realm: 'yogi', reqZone: 'dandaka', reqLevel: 12, landmarks: ['elementalConfluence', 'agniForge'], encounters: ['asuraWarrior', 'dragonEmerald'] },
    patala: { id: 'patala', name: 'Patala', desc: 'Underworld', minLvl: 20, maxLvl: 25, realm: 'siddha', reqZone: 'meru', reqLevel: 20, landmarks: ['kaliyaPool', 'soulCrossing'], encounters: ['naga', 'kaliya'] },
    svarga: { id: 'svarga', name: 'Svarga', desc: 'Celestial', minLvl: 25, maxLvl: 30, realm: 'mukta', reqZone: 'patala', reqLevel: 25, landmarks: ['indraThrone', 'devaGate'], encounters: ['celestialGuardian', 'indra'] },
    tapobhumi: { id: 'tapobhumi', name: 'Tapobhumi', desc: 'Austerity', minLvl: 41, maxLvl: 50, realm: 'mukta', reqZone: 'svarga', reqLevel: 50, landmarks: ['pralayaEmber', 'brahmaSight'], encounters: ['tapasvi', 'pralaya'] }
  },
  LANDMARKS: {
    naradaStone: { id: 'naradaStone', name: "Narada's Whispering Stone", zoneId: 'aryavarta', icon: '🪨', description: 'A stone', relevance: 'Border marker', discovered: true },
    forestSpirit: { id: 'forestSpirit', name: 'Yaksha of the Sacred Grove', zoneId: 'aryavarta', icon: '🌿', description: 'A grove', relevance: 'Guardian', discovered: true },
    nagaFord: { id: 'nagaFord', name: "The Naga's Crossroads", zoneId: 'dandaka', icon: '🐍', description: 'A ford', relevance: 'Crossing', discovered: false },
    shadowAltar: { id: 'shadowAltar', name: 'Altar of Whispering Shadows', zoneId: 'dandaka', icon: '🕯️', description: 'An altar', relevance: 'Shadows', discovered: false },
    elementalConfluence: { id: 'elementalConfluence', name: 'Confluence of Elements', zoneId: 'meru', icon: '⚡', description: 'Elements', relevance: 'Balance', discovered: false },
    agniForge: { id: 'agniForge', name: "Agni's Hidden Forge", zoneId: 'meru', icon: '🔥', description: 'A forge', relevance: 'Fire', discovered: false },
    kaliyaPool: { id: 'kaliyaPool', name: "Kaliya's Deep Pool", zoneId: 'patala', icon: '🐍', description: 'A pool', relevance: 'Depths', discovered: false },
    soulCrossing: { id: 'soulCrossing', name: 'Bridge of Forgotten Souls', zoneId: 'patala', icon: '💀', description: 'A bridge', relevance: 'Souls', discovered: false },
    indraThrone: { id: 'indraThrone', name: "Indra's Empty Throne", zoneId: 'svarga', icon: '👑', description: 'A throne', relevance: 'Authority', discovered: false },
    devaGate: { id: 'devaGate', name: 'Celestial Gate of the Deva', zoneId: 'svarga', icon: '🚪', description: 'A gate', relevance: 'Threshold', discovered: false },
    pralayaEmber: { id: 'pralayaEmber', name: 'Ember of the Dissolver', zoneId: 'tapobhumi', icon: '🔥', description: 'An ember', relevance: 'Dissolution', discovered: false },
    brahmaSight: { id: 'brahmaSight', name: "Brahma's Third Eye", zoneId: 'tapobhumi', icon: '👁️', description: 'An eye', relevance: 'Insight', discovered: false }
  },
  ZONE_LANDMARKS: {
    aryavarta: ['naradaStone', 'forestSpirit'],
    dandaka: ['nagaFord', 'shadowAltar'],
    meru: ['elementalConfluence', 'agniForge'],
    patala: ['kaliyaPool', 'soulCrossing'],
    svarga: ['indraThrone', 'devaGate'],
    tapobhumi: ['pralayaEmber', 'brahmaSight']
  },
  MapLayout: {
    ZONE_STATE: { LOCKED: 'locked', COMPLETED: 'completed', AVAILABLE: 'available', ACTIVE: 'active' },
    ENTRIES: [
      { zoneId: 'aryavarta', x: 0.1, y: 0.1, w: 0.8, h: 0.5, name: 'Aryavarta Grasslands', color: '#0a1a20', textColor: '#fff' },
      { zoneId: 'dandaka', x: 0.1, y: 0.7, w: 0.8, h: 0.5, name: 'Dandaka Forest', color: '#0a0a1a', textColor: '#fff' },
      { zoneId: 'meru', x: 0.1, y: 1.3, w: 0.8, h: 0.5, name: 'Mount Meru', color: '#1a1a3a', textColor: '#fff' },
      { zoneId: 'patala', x: 0.1, y: 1.9, w: 0.8, h: 0.5, name: 'Patala', color: '#1a0510', textColor: '#fff' },
      { zoneId: 'svarga', x: 0.1, y: 2.5, w: 0.8, h: 0.5, name: 'Svarga', color: '#1a2040', textColor: '#fff' },
      { zoneId: 'tapobhumi', x: 0.1, y: 3.1, w: 0.8, h: 0.5, name: 'Tapobhumi', color: '#2a1030', textColor: '#fff' }
    ],
    getEntry(id) { return this.ENTRIES.find(entry => entry.zoneId === id); }
  },
  MapHelpers: {
    getStatus(zoneId) {
      if (zoneId === 'aryavarta') return 'completed';
      if (zoneId === 'dandaka') return 'locked';
      return 'locked';
    },
    getCompletion(zoneId) {
      if (zoneId === 'aryavarta') return 100;
      return 0;
    },
    getStatusColor(status) {
      return status === 'completed' ? '#4cd964' : '#7f8c8d';
    },
    getLockReason(zoneId) {
      if (zoneId === 'dandaka') return 'Complete Aryavarta Grasslands';
      return 'Locked';
    },
    getNarrativeEchoes() { return []; },
    getWorldEvents() { return []; },
    getControlState() { return null; }
  },
  UI: {
    Modal: { active: false, handleInput() {} },
    MagneticBtn(x, y, w, h, text) {
      return { x, y, w, h, text, visible: true, enabled: true, update() {}, render() {} };
    },
    updateButtons() {},
    handleButtons() { return false; }
  },
  Input: {
    _touchStart: null,
    _touchCurrent: null,
    _pressPos: null,
    peekTap() { return null; },
    getTap() { return null; }
  },
  R: {
    radius: { s: 5, l: 10 },
    spacing: { xs: 4, s: 8, m: 16, l: 24, xl: 32, xxl: 48, xxxl: 64 },
    fonts: { xs: '10px sans', sm: '12px sans', lg: '18px sans', xl: '24px sans' },
    colors: {
      bg: '#000', borderHairline: '#111', borderFocus: '#222', overlayMedium: '#333',
      overlayMuted: '#444', overlayDark: '#555', textPrimary: '#fff', textSecondary: '#aaa',
      textMuted: '#6a7088', textDim: '#777', gold: '#e8a030', goldLight: '#ffd700',
      surfaceElevated: '#222240', warning: '#f80', success: '#4cd964', danger: '#c83030'
    },
    roundRect(ctx, x, y, w, h, r, color) {
      calls.rects.push({ type: 'roundRect', x, y, w, h, r, color });
    },
    textCenter(ctx, str, x, y, color, font) { calls.text.push({ type: 'textCenter', text: str, x, y, color, font }); },
    text(ctx, str, x, y, color, font, align) { calls.text.push({ type: 'text', text: str, x, y, color, font, align }); },
    reducedMotion() { return true; },
    doubleBezel(ctx, x, y, w, h, opts) {
      calls.rects.push({ type: 'doubleBezel', x, y, w, h, opts });
    },
    Backgrounds: {
      get() { return { fallback: null }; },
      registerSlot() {}
    }
  },
  gScene: { pop() {}, push() {} }
});

// Store calls reference in vm context for mocks to use
baseContext._testCalls = calls;
vm.runInContext('globalThis._testCalls = globalThis._testCalls;', baseContext);

// Define mock functions in the vm context so they have access to vm globals
vm.runInContext(`
  const calls = globalThis._testCalls;
  
  globalThis.Landmarks = {
    checkZone(zoneId) { calls.checkedZones.push(zoneId); return []; },
    getDiscovered(zoneId) {
      const landmarks = (ZONES[zoneId] && ZONES[zoneId].landmarks) || [];
      return landmarks.filter(id => {
        const lm = LANDMARKS[id];
        return lm && lm.discovered;
      });
    },
    getAll(zoneId) {
      return ((ZONES[zoneId] && ZONES[zoneId].landmarks) || []).map(id => LANDMARKS[id]).filter(Boolean);
    }
  };
  
  globalThis.WorldState = {
    markLandmarkNotified(id) { calls.notified.push(id); return true; },
    getRegion() { return null; }
  };
  
  globalThis.WorldEvents = {
    getForZone() { return []; }
  };
  
  globalThis.Notify = {
    show(message) { calls.notices.push(message); }
  };
`, baseContext);

// Also ensure R.colors are accessible
vm.runInContext('globalThis.R = globalThis.R;', baseContext);

// Load travelMap scene into the context
const travelMapSource = fs.readFileSync(TRAVEL_MAP_PATH, 'utf8');
vm.runInContext(travelMapSource + '\n;globalThis.travelMapScene = travelMapScene;', baseContext, { filename: TRAVEL_MAP_PATH });

// Load real zones data for testing
const zonesSource = fs.readFileSync(ZONES_PATH, 'utf8');
const zonesContext = vm.createContext({
  console,
  G: { state: { party: [], zoneProgress: {} } },
  createEnemyState: () => ({})
});
vm.runInContext(zonesSource + '\n;globalThis.ZONES = ZONES; globalThis.ZoneAccess = ZoneAccess;', zonesContext, { filename: ZONES_PATH });
const REAL_ZONES = zonesContext.ZONES;

// ===== Helper functions =====

function resetCalls() {
  calls.checkedZones = [];
  calls.notified = [];
  calls.notices = [];
  calls.text = [];
  calls.arcs = [];
  calls.rects = [];
}

function makeContext() {
  return {
    fillStyle: '', strokeStyle: '', lineWidth: 1, globalAlpha: 1,
    save() {}, restore() {}, beginPath() {}, rect() {}, clip() {}, stroke() {}, strokeRect() {}, fillRect() {},
    drawImage() {},
    setLineDash() {},
    arc(x, y, radius) { calls.arcs.push({ x, y, radius, color: this.fillStyle }); },
    fill() {},
    fillText(text) { calls.text.push({ type: 'fillText', text: String(text) }); },
    measureText(text) { return { width: String(text).length * 6 }; },
    textAlign: 'left', font: ''
  };
}

function resetScene() {
  resetCalls();
  baseContext.travelMapScene.resetState();
  baseContext.travelMapScene.data._bgAlpha = 0;
  baseContext.travelMapScene.enter();
}

function getScene() {
  return baseContext.travelMapScene;
}

function getMapLayout() {
  return baseContext.MapLayout;
}

function getR() {
  return baseContext.R;
}

function getMockZones() {
  return baseContext.ZONES;
}

// ===== Tests for getZoneRequirementText =====

test('getZoneRequirementText returns correct string for zone prerequisite', () => {
  resetScene();
  const scene = getScene();
  const zones = REAL_ZONES;
  
  // dandaka requires aryavarta AND level 5 - should show both joined by ", "
  const dandaka = zones.dandaka;
  const reqText = scene.getZoneRequirementText(dandaka, zones);
  assert.ok(reqText.includes('Complete Aryavarta Grasslands'));
  assert.ok(reqText.includes('Reach Level 5'));
});

test('getZoneRequirementText returns correct string for level prerequisite when zone also has zone prereq', () => {
  resetScene();
  const scene = getScene();
  const zones = REAL_ZONES;
  
  // meru requires dandaka AND level 12 - should show both
  const meru = zones.meru;
  const reqText = scene.getZoneRequirementText(meru, zones);
  assert.ok(reqText.includes('Complete Dandaka Forest'));
  assert.ok(reqText.includes('Reach Level 12'));
});

test('getZoneRequirementText returns correct string when both zone and level prerequisites exist', () => {
  resetScene();
  const scene = getScene();
  const zones = REAL_ZONES;
  
  // patala requires meru AND level 20
  const patala = zones.patala;
  const reqText = scene.getZoneRequirementText(patala, zones);
  assert.ok(reqText.includes('Complete Mount Meru'));
  assert.ok(reqText.includes('Reach Level 20'));
});

test('getZoneRequirementText returns empty string for first zone with no prerequisites', () => {
  resetScene();
  const scene = getScene();
  const zones = REAL_ZONES;
  
  const aryavarta = zones.aryavarta;
  const reqText = scene.getZoneRequirementText(aryavarta, zones);
  assert.equal(reqText, '');
});

// ===== Tests for calculateZoneProgress =====

test('calculateZoneProgress computes correct percentage for completed zone', () => {
  resetScene();
  const scene = getScene();
  const worldState = {
    discoveredLandmarks: ['naradaStone', 'forestSpirit'],
    encounterHistory: [
      { zone: 'aryavarta', encounter: 'bandit', result: 'victory', timestamp: 1000 },
      { zone: 'aryavarta', encounter: 'wolf', result: 'victory', timestamp: 2000 }
    ]
  };
  // Use mock zone from scene context (which has landmarks and encounters)
  const zone = getMockZones().aryavarta; // 2 landmarks, 2 encounters
  
  const progress = scene.calculateZoneProgress(zone, worldState);
  assert.equal(progress.current, 4);
  assert.equal(progress.total, 4);
  assert.equal(progress.percentage, 100);
});

test('calculateZoneProgress computes correct percentage for partially completed zone', () => {
  resetScene();
  const scene = getScene();
  const worldState = {
    discoveredLandmarks: ['naradaStone'], // 1 of 2
    encounterHistory: [
      { zone: 'aryavarta', encounter: 'bandit', result: 'victory', timestamp: 1000 }
    ]
  };
  const zone = getMockZones().aryavarta; // 2 landmarks, 2 encounters
  
  const progress = scene.calculateZoneProgress(zone, worldState);
  assert.equal(progress.current, 2);
  assert.equal(progress.total, 4);
  assert.equal(progress.percentage, 50);
});

test('calculateZoneProgress returns 0% when nothing discovered', () => {
  resetScene();
  const scene = getScene();
  const worldState = {
    discoveredLandmarks: [],
    encounterHistory: []
  };
  const zone = getMockZones().dandaka; // 2 landmarks, 2 encounters
  
  const progress = scene.calculateZoneProgress(zone, worldState);
  assert.equal(progress.current, 0);
  assert.equal(progress.total, 4);
  assert.equal(progress.percentage, 0);
});

test('calculateZoneProgress handles zone with no landmarks or encounters', () => {
  resetScene();
  const scene = getScene();
  const worldState = { discoveredLandmarks: [], encounterHistory: [] };
  const zone = { id: 'empty', landmarks: [], encounters: [] };
  
  const progress = scene.calculateZoneProgress(zone, worldState);
  assert.equal(progress.total, 0);
  assert.equal(progress.percentage, 100); // Empty zone = 100% complete
});

// ===== Tests for zone lock indicators rendering =====

test('locked zones render lock icon and requirement text', () => {
  resetScene();
  const scene = getScene();
  const MapLayout = getMapLayout();
  const ctx = makeContext();
  
  // Render dandaka (locked zone)
  const entry = MapLayout.ENTRIES.find(e => e.zoneId === 'dandaka');
  scene.renderRegion(ctx, entry);
  
  // Check for lock icon (🔒)
  const lockIcons = calls.text.filter(t => t.text && t.text.includes('🔒'));
  assert.ok(lockIcons.length > 0, 'Locked zone should show lock icon');
  
  // Check for requirement text
  const reqTexts = calls.text.filter(t => t.text && t.text.includes('Complete Aryavarta'));
  assert.ok(reqTexts.length > 0, 'Locked zone should show requirement text');
});

test('unlocked zones do not show lock icon or requirement text', () => {
  resetScene();
  const scene = getScene();
  const MapLayout = getMapLayout();
  const ctx = makeContext();
  
  // Render aryavarta (completed/unlocked zone)
  const entry = MapLayout.ENTRIES.find(e => e.zoneId === 'aryavarta');
  scene.renderRegion(ctx, entry);
  
  // Check no lock icon
  const lockIcons = calls.text.filter(t => t.text && t.text.includes('🔒'));
  assert.equal(lockIcons.length, 0, 'Unlocked zone should not show lock icon');
  
  // Check no requirement text for locked zones
  const reqTexts = calls.text.filter(t => t.text && t.text.includes('Complete') && !t.text.includes('Exploration'));
  assert.equal(reqTexts.length, 0, 'Unlocked zone should not show lock requirement text');
});

// ===== Tests for zone progress bars =====

test('progress bars render on all zone cards with correct dimensions', () => {
  resetScene();
  const scene = getScene();
  const MapLayout = getMapLayout();
  const ctx = makeContext();
  
  // Render all zones
  for (const entry of MapLayout.ENTRIES) {
    scene.renderRegion(ctx, entry);
  }
  
  // Check progress bars were drawn (R.roundRect calls with 4px height)
  const progressBars = calls.rects.filter(r => r.type === 'roundRect' && r.h === 4);
  assert.ok(progressBars.length >= 6, 'Should have progress bars for all 6 zones');
});

test('progress bar renders with valid colors', () => {
  resetScene();
  const scene = getScene();
  const MapLayout = getMapLayout();
  const ctx = makeContext();
  
  const entry = MapLayout.ENTRIES.find(e => e.zoneId === 'dandaka');
  scene.renderRegion(ctx, entry);
  
  // Check for progress bar rendering (background at minimum)
  const bars = calls.rects.filter(r => r.type === 'roundRect' && r.h === 4);
  assert.ok(bars.length > 0, 'Progress bar should be rendered');
  
  // Check colors - background should be surfaceElevated color, fill should be gold when progress > 0
  const hasValidColor = bars.some(b => b.color && (String(b.color).startsWith('#') || typeof b.color === 'string'));
  assert.ok(hasValidColor, 'Progress bar should have valid color');
})

// ===== Tests for calculateRealmProgress =====

test('calculateRealmProgress computes correct values for manushya realm', () => {
  resetScene();
  const scene = getScene();
  const worldState = {
    discoveredLandmarks: ['naradaStone', 'forestSpirit'],
    encounterHistory: [
      { zone: 'aryavarta', encounter: 'bandit', result: 'victory', timestamp: 1000 },
      { zone: 'aryavarta', encounter: 'wolf', result: 'victory', timestamp: 2000 }
    ]
  };
  
  // manushya realm has aryavarta only
  const progress = scene.calculateRealmProgress('manushya', REAL_ZONES, worldState);
  assert.equal(progress.completed, 1);
  assert.equal(progress.total, 1);
  assert.equal(progress.percentage, 100);
  assert.equal(progress.remaining, 0);
});

test('calculateRealmProgress computes correct values for sadhaka realm with incomplete zone', () => {
  resetScene();
  const scene = getScene();
  const worldState = {
    discoveredLandmarks: ['nagaFord'], // 1 of 2 for dandaka
    encounterHistory: [
      { zone: 'dandaka', encounter: 'wraith', result: 'victory', timestamp: 1000 }
    ]
  };
  
  // sadhaka realm has dandaka only
  const progress = scene.calculateRealmProgress('sadhaka', REAL_ZONES, worldState);
  assert.equal(progress.completed, 0);
  assert.equal(progress.total, 1);
  assert.equal(progress.percentage, 0);
  assert.equal(progress.remaining, 1);
});

test('calculateRealmProgress handles realm with multiple zones', () => {
  resetScene();
  const scene = getScene();
  const worldState = {
    discoveredLandmarks: ['naradaStone', 'forestSpirit', 'elementalConfluence'],
    encounterHistory: [
      { zone: 'aryavarta', encounter: 'bandit', result: 'victory', timestamp: 1000 },
      { zone: 'aryavarta', encounter: 'wolf', result: 'victory', timestamp: 2000 },
      { zone: 'meru', encounter: 'asuraWarrior', result: 'victory', timestamp: 3000 }
    ]
  };
  
  // mukta realm has svarga and tapobhumi - both incomplete
  const progress = scene.calculateRealmProgress('mukta', REAL_ZONES, worldState);
  assert.equal(progress.completed, 0);
  assert.equal(progress.total, 2);
  assert.equal(progress.percentage, 0);
  assert.equal(progress.remaining, 2);
});

// ===== Tests for realm progress section rendering =====

test('realm progress section renders with double-bezel panel', () => {
  resetScene();
  const scene = getScene();
  const R = getR();
  const ctx = makeContext();
  
  scene.render(ctx);
  
  // Check for doubleBezel call
  const bezelCalls = calls.rects.filter(r => r.type === 'doubleBezel');
  assert.ok(bezelCalls.length > 0, 'Should render realm section with doubleBezel panel');
});

test('realm progress section shows correct realm text', () => {
  resetScene();
  const scene = getScene();
  const R = getR();
  const ctx = makeContext();
  
  scene.render(ctx);
  
  // Check for realm text
  const realmTexts = calls.text.filter(t => t.text && t.text.includes('Realm'));
  assert.ok(realmTexts.length > 0, 'Should show realm text');
});

test('realm progress section shows gold progress bar with 16px height', () => {
  resetScene();
  const scene = getScene();
  const R = getR();
  const ctx = makeContext();
  
  scene.render(ctx);
  
  // Check for 16px height progress bar (4x zone bar height)
  const realmBars = calls.rects.filter(r => r.type === 'roundRect' && r.h === 16);
  assert.ok(realmBars.length > 0, 'Should have 16px height realm progress bar');
});
