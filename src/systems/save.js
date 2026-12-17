const SaveSystem = {
  SAVE_KEY: 'mythika_save',
  autoSaveInterval: 30000,
  _timer: null,
  _cloudSynced: false,
  _autoSaveListeners: [],
  _migrationListeners: []
};

SaveSystem.onAutoSave = function(callback) {
  if (typeof callback !== 'function') return function() {};
  this._autoSaveListeners.push(callback);
  return function() {
    const idx = this._autoSaveListeners.indexOf(callback);
    if (idx !== -1) this._autoSaveListeners.splice(idx, 1);
  }.bind(this);
};

SaveSystem._emitAutoSave = function(event) {
  for (const listener of this._autoSaveListeners) {
    try {
      listener(event);
    } catch (e) {
      console.warn('Auto-save listener error:', e);
    }
  }
};

SaveSystem.onMigrationProgress = function(callback) {
  if (typeof callback !== 'function') return function() {};
  this._migrationListeners.push(callback);
  return function() {
    const idx = this._migrationListeners.indexOf(callback);
    if (idx !== -1) this._migrationListeners.splice(idx, 1);
  }.bind(this);
};

SaveSystem._emitMigrationProgress = function(event) {
  for (const listener of this._migrationListeners) {
    try {
      listener(event);
    } catch (e) {
      console.warn('Migration progress listener error:', e);
    }
  }
};

SaveSystem.needsMigration = function(slot) {
  const loadSlot = slot ?? G.state.lastSaveSlot ?? 0;
  const key = loadSlot === 0 ? this.SAVE_KEY : this.SAVE_KEY + '_' + loadSlot;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return false;
    const data = JSON.parse(raw);
    if (!data || !data.state) return false;
    const saveVersion = data.state.saveVersion || 0;
    return saveVersion < this.SAVE_VERSION;
  } catch (e) {
    return false;
  }
};

SaveSystem.save = function(slot) {
  // If no slot specified, use lastSaveSlot or default to 0
  const saveSlot = slot ?? G.state.lastSaveSlot ?? 0;
  G.state.lastSaveSlot = saveSlot;
  return this.saveToSlot(saveSlot);
};

SaveSystem.backupSave = function() {
  try {
    const existing = localStorage.getItem(this.SAVE_KEY);
    if (existing) {
      localStorage.setItem(this.SAVE_KEY + '.bak', existing);
      return true;
    }
    return false;
  } catch (e) {
    console.warn('Save backup failed:', e);
    return false;
  }
};

SaveSystem.compactSave = function(state) {
  // Prune deprecated, empty, or null fields before write to prevent localStorage bloat
  const protectedFields = ['saveVersion', 'party', 'inventory', 'gold', 'karma', 'divineFragments',
    'prana', 'cultivationBase', 'camera', 'fogOfWar', 'stealth', 'enemyAI', 'mapElements',
    'onboarding'];
  const compacted = {};
  let pruned = 0;
  for (const key of Object.keys(state)) {
    if (key === '__proto__' || key === 'constructor' || key === 'prototype') continue;
    const val = state[key];
    const isEmpty = val === null || val === undefined ||
      (typeof val === 'object' && !Array.isArray(val) && Object.keys(val).length === 0) ||
      (Array.isArray(val) && val.length === 0);
    if (isEmpty && !protectedFields.includes(key)) {
      pruned++;
      continue;
    }
    compacted[key] = val;
  }
  if (pruned > 0) {
    console.debug('Save compaction: pruned', pruned, 'empty/deprecated fields');
  }
  return compacted;
};

SaveSystem.restoreFromBackup = function() {
  // Restore from .bak key with validateSave() check, fall back to default state if invalid
  try {
    const existing = localStorage.getItem(this.SAVE_KEY + '.bak');
    if (!existing) return false;
    const data = JSON.parse(existing);
    if (!data || !data.state) return false;
    const validation = SaveSystem.validateSave(data.state);
    if (!validation.valid) return false;
    localStorage.setItem(this.SAVE_KEY, existing);
    return this.load();
  } catch (e) {
    console.warn('Restore from backup failed:', e);
    return false;
  }
};

SaveSystem.hydrate = function(state) {
  if (!state || typeof state !== 'object' || Array.isArray(state)) return false;

  const validation = SaveSystem.validateSave(state);
  if (!validation.valid) {
    console.warn('Save validation failed:', validation.reason);
    return false;
  }

  // Use Object.create(null) for prototype-free parsing to prevent prototype pollution
  const unsafeKeys = { '__proto__': true, 'constructor': true, 'prototype': true };

  // Deep-merge with defaultState using safe property assignment
  const defaultState = G.createDefaultState();
  const nextState = Object.create(null);

  // First, copy all default state properties (skip unsafe keys)
  for (const key of Object.keys(defaultState)) {
    if (unsafeKeys[key]) continue;
    nextState[key] = defaultState[key];
  }

  // Then, safely merge provided state (only own properties, skip unsafe keys)
  for (const key of Object.keys(state)) {
    if (unsafeKeys[key]) continue;
    if (!Object.prototype.hasOwnProperty.call(state, key)) continue;
    const val = state[key];
    // Handle null/undefined nested objects gracefully - keep default if null
    if (val === null || val === undefined) continue;
    nextState[key] = val;
  }

  // Replace G.state with merged state
  for (const key of Object.keys(G.state)) delete G.state[key];
  Object.assign(G.state, nextState);
  this.migrate();
  return true;
};

SaveSystem.SAVE_VERSION = 24;

SaveSystem.migrate = function() {
  // Version-aware migration chain (SAV-04)
  const currentVersion = G.state.saveVersion || 0;
  const targetVersion = SaveSystem.SAVE_VERSION;
  
  // If already at target version, just emit complete event
  if (currentVersion >= targetVersion) {
    this._emitMigrationProgress({ complete: true, state: G.state });
    return;
  }
  
  // Define migration steps - each step migrates from version N to N+1
  const migrationSteps = [
    {
      fromVersion: 0,
      toVersion: targetVersion, // Run for any legacy version < targetVersion (idempotent heal)
      message: 'Migrating legacy save...',
      action: 'migrate_heal_legacy',
      details: 'healed missing fields and types',
      run: function() {
        // Heal saves created before current version (always runs, idempotent)
        // Heal saves created before the object-based gear model:
        // - inventory entries must be real objects with a name
        // - gear slots must be objects or null (legacy strings are dropped)
        // - numeric fields must be finite numbers (crafted/corrupt files included)
        if (typeof G.state.debugMode !== 'boolean') G.state.debugMode = false;
        if (!Array.isArray(G.state.inventory)) G.state.inventory = [];
        G.state.inventory = G.state.inventory.filter(i => typeof i === 'object' && i !== null && i.name);
        if (!Array.isArray(G.state.party)) G.state.party = [];
        G.state.party = G.state.party.filter(hero => hero && typeof hero === 'object' && !Array.isArray(hero));
        if (!G.state.flags || typeof G.state.flags !== 'object' || Array.isArray(G.state.flags)) G.state.flags = {};
        if (!G.state.perks || typeof G.state.perks !== 'object' || Array.isArray(G.state.perks)) G.state.perks = {};
        if (!G.state.encounters || typeof G.state.encounters !== 'object' || Array.isArray(G.state.encounters)) {
          G.state.encounters = {};
        }
        if (!G.state.encounters.seen || typeof G.state.encounters.seen !== 'object' || Array.isArray(G.state.encounters.seen)) {
          G.state.encounters.seen = {};
        }
        if (typeof EquipmentSystem !== 'undefined' && EquipmentSystem.normalize) EquipmentSystem.normalize();
        if (G.state.challenge != null) {
          const c = parseFloat(G.state.challenge);
          G.state.challenge = isFinite(c) ? Math.max(0.6, Math.min(1.5, c)) : 1.0;
        }
        const numericFields = ['gold', 'karma', 'divineFragments', 'prana', 'cultivationBase',
                               'trialBest', 'tournamentWins', 'rebirthCount', 'ashramLevel', 'fishCaught'];
        for (const field of numericFields) {
          if (G.state[field] != null) {
            const n = parseFloat(G.state[field]);
            G.state[field] = isFinite(n) && n >= 0 ? Math.floor(n) : 0;
          }
        }
        // Welcome gift: one-time gold grant for every save (existing included).
        // Tune via WELCOME_GOLD in game.js; flagged so it never grants twice.
        var welcomeGold = (typeof WELCOME_GOLD !== 'undefined' && isFinite(WELCOME_GOLD)) ? Math.max(0, Math.floor(WELCOME_GOLD)) : 0;
        if (welcomeGold > 0 && G.state.flags && !G.state.flags.welcomeGold) {
          const base = (G.state.gold != null && isFinite(G.state.gold)) ? Math.floor(G.state.gold) : 0;
          G.state.gold = Math.max(0, base) + welcomeGold;
          G.state.flags.welcomeGold = true;
        }
        if (typeof ZoneRewardSystem !== 'undefined' && ZoneRewardSystem.normalize) {
          ZoneRewardSystem.normalize();
        }
        if (typeof WorldState !== 'undefined' && WorldState.normalize) {
          G.state.world = WorldState.normalize(G.state.world);
        } else {
          // Without WorldState: heal or create default world
          if (!G.state.world || typeof G.state.world !== 'object' || Array.isArray(G.state.world)) {
            G.state.world = G.createDefaultState().world;
          } else {
            // Heal corrupt sub-properties
            const defaultWorld = G.createDefaultState().world;
            for (const key of Object.keys(defaultWorld)) {
              if (!G.state.world[key] || typeof G.state.world[key] !== 'object' || Array.isArray(G.state.world[key])) {
                G.state.world[key] = defaultWorld[key];
              }
            }
          }
        }
        // Camera state for 3D rendering (Phase 84)
        if (!G.state.camera || typeof G.state.camera !== 'object' || Array.isArray(G.state.camera)) {
          G.state.camera = { x: 1.5, y: 1.5, angle: 0, fov: Math.PI / 3 };
        }
        // fogOfWar state: heal missing/corrupt per-zone arrays
        if (!G.state.fogOfWar || typeof G.state.fogOfWar !== 'object' || Array.isArray(G.state.fogOfWar)) {
          G.state.fogOfWar = {};
        }
        // enemyAI memory: heal missing/corrupt per-enemy objects
        if (!G.state.enemyAI || typeof G.state.enemyAI !== 'object' || Array.isArray(G.state.enemyAI)) {
          G.state.enemyAI = {};
        }
        // Validate per-enemy AI state structure (Phase 94)
        if (G.state.enemyAI && typeof G.state.enemyAI === 'object') {
          for (const enemyId of Object.keys(G.state.enemyAI)) {
            const entry = G.state.enemyAI[enemyId];
            if (typeof entry !== 'object' || entry === null || Array.isArray(entry)) {
              delete G.state.enemyAI[enemyId];
              continue;
            }
            if (typeof entry.state !== 'string') entry.state = 'idle';
            if (entry.targetId == null) entry.targetId = null;
            if (entry.lastKnownTargetPos == null) entry.lastKnownTargetPos = null;
            if (typeof entry.desperateUsed !== 'boolean') entry.desperateUsed = false;
          }
        }
        // stealth state: heal missing/corrupt
        if (!G.state.stealth || typeof G.state.stealth !== 'object' || Array.isArray(G.state.stealth)) {
          G.state.stealth = {};
        }
        // v17.1 UI/UX Polish & Responsiveness: reduced motion settings
        if (typeof G.state.reduceMotion !== 'boolean') G.state.reduceMotion = false;
        if (typeof G.state.rmUserSet !== 'boolean') G.state.rmUserSet = false;
        if (typeof G.state.rmAutoDone !== 'boolean') G.state.rmAutoDone = false;
        // v23.0 First-Time User Onboarding
        if (!G.state.onboarding || typeof G.state.onboarding !== 'object' || Array.isArray(G.state.onboarding)) {
          G.state.onboarding = {
            currentStep: 'title',
            completedSteps: [],
            characterCreationSeen: false,
            welcomeSeen: false,
            ashramIntroSeen: false,
            travelMapIntroSeen: false,
            firstCombatTriggered: false,
            onboardingComplete: false,
            dismissedHints: {}
          };
        }
        // Migration progress tracking
        if (!Array.isArray(G.state._migrationLog)) G.state._migrationLog = [];
        // v24.0 PWA Foundation: sync queue for offline save/analytics flush
        if (!Array.isArray(G.state._syncQueue)) G.state._syncQueue = [];
        if (typeof BondSystem !== 'undefined' && BondSystem && typeof BondSystem.normalize === 'function') {
          G.state.affinity = BondSystem.normalize(G.state.affinity);
        } else {
          const fallbackUnsafe = { '__proto__': true, constructor: true, prototype: true };
          const out = {};
          const candidate = G.state.affinity;
          if (candidate && typeof candidate === 'object' && !Array.isArray(candidate)) {
            const ids = (typeof HERO_IDS !== 'undefined' && Array.isArray(HERO_IDS)) ? HERO_IDS : null;
            const allowed = ids ? {} : null;
            if (allowed) {
              for (const id of ids) {
                if (typeof id === 'string') allowed[id] = true;
              }
            }
            for (const key of Object.keys(candidate)) {
              if (typeof key !== 'string' || key.length === 0 || fallbackUnsafe[key]) continue;
              if (allowed && !allowed[key]) continue;
              const n = Number(candidate[key]);
              out[key] = Number.isFinite(n) ? Math.max(0, Math.min(100, Math.floor(n))) : 0;
            }
          }
          G.state.affinity = out;
        }
        // Phase 24 combat bonds: linger flags persist in flags; heal crafted or
        // stale bond_linger_* values while leaving all other flags verbatim.
        if (typeof BondSystem !== 'undefined' && BondSystem && typeof BondSystem.normalizeLinger === 'function') {
          G.state.flags = BondSystem.normalizeLinger(G.state.flags);
        }
        // Phase 25 signature combos: combo_* unlock flags persist in flags; heal
        // crafted or stale combo_* values while leaving all other flags verbatim.
        if (typeof BondSystem !== 'undefined' && BondSystem && typeof BondSystem.normalizeCombo === 'function') {
          G.state.flags = BondSystem.normalizeCombo(G.state.flags);
        }
        // Phase 29 hero gifts: gift_* pair counts + giftweek_/gifttotal_ weekly
        // totals persist in flags; heal crafted or stale values while leaving all
        // other flags verbatim.
        if (typeof BondSystem !== 'undefined' && BondSystem && typeof BondSystem.normalizeGifts === 'function') {
          G.state.flags = BondSystem.normalizeGifts(G.state.flags);
        }
        // Phase 26 beast hearts: beastBond persists under versioning; heal crafted
        // or stale values while leaving all other state verbatim.
        if (typeof BeastBond !== 'undefined' && BeastBond && typeof BeastBond.normalize === 'function') {
          G.state.beastBond = BeastBond.normalize(G.state.beastBond);
        } else {
          const bbUnsafe = { '__proto__': true, constructor: true, prototype: true };
          const bbOut = { xp: {}, feed: { day: 0, counts: {} }, train: { day: 0, counts: {} }, trainCd: {} };
          const bbCand = G.state.beastBond;
          if (bbCand && typeof bbCand === 'object' && !Array.isArray(bbCand) && bbCand.xp && typeof bbCand.xp === 'object' && !Array.isArray(bbCand.xp)) {
            const ids = (typeof SPIRIT_BEASTS !== 'undefined' && SPIRIT_BEASTS && typeof SPIRIT_BEASTS === 'object') ? SPIRIT_BEASTS : null;
            for (const key of Object.keys(bbCand.xp)) {
              if (typeof key !== 'string' || key.length === 0 || bbUnsafe[key]) continue;
              if (ids && !Object.prototype.hasOwnProperty.call(ids, key)) continue;
              const n = Math.floor(Number(bbCand.xp[key]));
              bbOut.xp[key] = Number.isFinite(n) ? Math.max(0, Math.min(9999, n)) : 0;
            }
          }
          G.state.beastBond = bbOut;
        }
        if (typeof FarmSystem !== 'undefined' && FarmSystem.normalize) FarmSystem.normalize();
        const party = Array.isArray(G.state.party) ? G.state.party : [];
        if (party.length > 0) {
          const playerId = G.state.player && G.state.player.id;
          G.state.player = party.find(hero => playerId != null && hero && hero.id === playerId) || party[0];
        } else {
          G.state.player = null;
        }
      }
    },
    {
      fromVersion: 1,
      toVersion: 2,
      message: 'Migrating v1→v2...',
      action: 'migrate_v1_to_v2',
      details: 'reserved for future structural changes',
      run: function() {
        // v1 → v2: future structural changes go here (currently no-op)
        // v1→v2 migration reserved for future field renames/structural changes
      }
    },
    {
      fromVersion: 1,
      toVersion: 1, // Special case: onboarding migration (doesn't bump version)
      message: 'Migrating onboarding state...',
      action: 'migrate_add_onboarding',
      details: 'added onboarding state for FTUE',
      run: function() {
        // v23.0: Add onboarding state for legacy saves
        if (!G.state.onboarding) {
          G.state.onboarding = {
            currentStep: 'title',
            completedSteps: [],
            characterCreationSeen: false,
            welcomeSeen: false,
            ashramIntroSeen: false,
            travelMapIntroSeen: false,
            firstCombatTriggered: false,
            onboardingComplete: false,
            dismissedHints: {}
          };
        }
      }
    }
  ];
  
  // Filter steps that need to run based on current version
  const stepsToRun = migrationSteps.filter(step => {
    if (step.toVersion > step.fromVersion) {
      // Version bump step: run if currentVersion < toVersion
      // For the heal step (fromVersion: 0), run for any version < targetVersion
      // For other steps, run only in their specific version range
      if (step.fromVersion === 0) {
        return currentVersion < step.toVersion;
      } else {
        return currentVersion >= step.fromVersion && currentVersion < step.toVersion;
      }
    } else {
      // Special case step (like onboarding): run conditionally
      return !G.state.onboarding;
    }
  });
  
  let stepIndex = 0;
  
  try {
    for (const step of stepsToRun) {
      stepIndex++;
      
      // Emit progress event
      this._emitMigrationProgress({
        step: step.toVersion > step.fromVersion ? step.toVersion : step.fromVersion,
        total: targetVersion,
        current: stepIndex,
        message: step.message
      });
      
      // Run migration step
      if (step.run) step.run();
      
      // Push to migration log
      if (!G.state._migrationLog) G.state._migrationLog = [];
      G.state._migrationLog.push({
        version: step.toVersion > step.fromVersion ? step.toVersion : step.fromVersion,
        timestamp: Date.now(),
        action: step.action,
        details: step.details
      });
      
      // Update saveVersion if this is a version-bumping step
      if (step.toVersion > step.fromVersion) {
        G.state.saveVersion = step.toVersion;
      }
    }
    
    // Ensure final version is set
    G.state.saveVersion = targetVersion;
    
    // Emit complete event with migrated state
    this._emitMigrationProgress({ complete: true, state: G.state });
    
  } catch (error) {
    // Emit error event
    this._emitMigrationProgress({
      error: true,
      message: error.message,
      step: stepIndex
    });
    throw error;
  }
};

SaveSystem.validateSave = function(state) {
    if (!state || typeof state !== 'object' || Array.isArray(state)) return { valid: false, reason: 'state is not an object' };
    // Allow missing saveVersion for legacy saves (treated as v0)
    if (state.saveVersion !== undefined && typeof state.saveVersion !== 'number') {
      return { valid: false, reason: 'invalid saveVersion' };
    }
    return { valid: true };
  };

SaveSystem.load = function(slot) {
  const loadSlot = slot ?? G.state.lastSaveSlot ?? 0;
  G.state.lastSaveSlot = loadSlot;
  return this.loadFromSlot(loadSlot);
};

// Download the current save as a JSON file (manual backup).
SaveSystem.exportFile = function() {
  try {
    if (typeof ZoneRewardSystem !== 'undefined' && ZoneRewardSystem.normalize) {
      ZoneRewardSystem.normalize();
    }
    const data = JSON.stringify({
      state: (function() {
        const snap = JSON.parse(JSON.stringify(G.state));
        if (snap && snap.diagnostics) delete snap.diagnostics;
        return snap;
      })(),
      version: 1,
      timestamp: Date.now()
    }, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'mythika-save.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(a.href);
    return true;
  } catch (e) {
    console.warn('Export failed:', e);
    return false;
  }
};

// Restore from a previously exported JSON file. cb(ok, message).
SaveSystem.importFile = function(file, cb) {
  if (!file) { cb(false, 'No file chosen'); return; }
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const data = JSON.parse(reader.result);
      if (!data || data.version !== 1 || !data.state) { cb(false, 'Invalid save file'); return; }
      if (!Array.isArray(data.state.party) || !data.state.party.length) { cb(false, 'Save missing party data'); return; }
      if (!this.hydrate(data.state)) { cb(false, 'Invalid save file'); return; }
      // Mirror load(): imported saves may carry a text-size preference.
      if (typeof R !== 'undefined' && R.applyFontScale) R.applyFontScale(G.state.uiFontScale || 1);
      cb(true, 'Save imported!');
    } catch (e) {
      cb(false, 'Corrupted save file');
    }
  };
  reader.onerror = () => cb(false, 'Could not read file');
  reader.readAsText(file);
};

SaveSystem.delete = function() {
  try {
    localStorage.removeItem(this.SAVE_KEY);
    return true;
  } catch (e) {
    return false;
  }
};

SaveSystem.hasSave = function() {
  return localStorage.getItem(this.SAVE_KEY) !== null;
};

SaveSystem.autoSave = function() {
  // Emit start event
  this._emitAutoSave({ type: 'start', timestamp: Date.now() });
  
  // Perform the save
  const result = this.save();
  
  // Emit complete or error event
  if (result) {
    this._emitAutoSave({ type: 'complete', timestamp: Date.now() });
  } else {
    this._emitAutoSave({ type: 'error', timestamp: Date.now(), error: 'Save failed' });
  }
  
  return result;
};

SaveSystem.startAutoSave = function() {
  // Local auto-save only — Firebase cloud save removed in v13.0
  this.stopAutoSave();
  this._timer = setInterval(() => this.autoSave(), this.autoSaveInterval);
};

SaveSystem.stopAutoSave = function() {
  if (this._timer) {
    clearInterval(this._timer);
    this._timer = null;
  }
};

SaveSystem.getSaveInfo = function() {
  try {
    const raw = localStorage.getItem(this.SAVE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    return {
      gold: data.state.gold || 0,
      realm: data.state.realm || 'manushya',
      partySize: (data.state.party || []).length,
      timestamp: data.timestamp || 0,
      playTime: data.state.totalPlayTime || 0
    };
  } catch (e) {
    return null;
  }
};

SaveSystem.listSaves = function() {
  const saves = [];
  for (let slot = 0; slot < 10; slot++) {
    const key = slot === 0 ? this.SAVE_KEY : this.SAVE_KEY + '_' + slot;
    const raw = localStorage.getItem(key);
    if (raw) {
      try {
        const data = JSON.parse(raw);
        if (data && data.state) {
          saves.push({
            slot: slot,
            version: data.version || 1,
            timestamp: data.timestamp || 0,
            state: data.state
          });
        }
      } catch (e) {
        // Skip corrupted saves
      }
    }
  }
  return saves;
};

SaveSystem.saveToSlot = function(slot) {
  const key = slot === 0 ? this.SAVE_KEY : this.SAVE_KEY + '_' + slot;
  try {
    if (typeof ZoneRewardSystem !== 'undefined' && ZoneRewardSystem.normalize) {
      ZoneRewardSystem.normalize();
    }
    this.backupSave(key);
    const snap = JSON.parse(JSON.stringify(G.state));
    if (snap && snap.diagnostics) delete snap.diagnostics;
    const compacted = this.compactSave(snap);
    const data = {
      state: snap,
      version: 1,
      timestamp: Date.now()
    };
    localStorage.setItem(key, JSON.stringify(data));
    return true;
  } catch (e) {
    console.warn('Save to slot failed:', e);
    return false;
  }
};

SaveSystem.backupSave = function(key) {
  key = key || this.SAVE_KEY;
  try {
    const existing = localStorage.getItem(key);
    if (existing) {
      localStorage.setItem(key + '.bak', existing);
      return true;
    }
    return false;
  } catch (e) {
    console.warn('Save backup failed:', e);
    return false;
  }
};

SaveSystem.delete = function(slot) {
  const key = slot !== undefined && slot !== 0 ? this.SAVE_KEY + '_' + slot : this.SAVE_KEY;
  try {
    localStorage.removeItem(key);
    return true;
  } catch (e) {
    return false;
  }
};

SaveSystem.loadFromSlot = function(slot) {
  const key = slot !== undefined && slot !== 0 ? this.SAVE_KEY + '_' + slot : this.SAVE_KEY;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return false;
    const data = JSON.parse(raw);
    if (data.version !== 1) return false;
    const now = Date.now();
    const elapsed = data.timestamp ? Math.max(0, Math.min((now - data.timestamp) / 1000, 28800)) : 0;
    if (!this.hydrate(data.state)) return false;
    if (typeof R !== 'undefined' && R.applyFontScale) R.applyFontScale(G.state.uiFontScale || 1);
    const farmResult = typeof FarmSystem !== 'undefined' && FarmSystem.tick
      ? FarmSystem.tick(elapsed, { notify: false, save: false })
      : { changed: false, harvested: 0, ready: 0 };
    const worldEventsChanged = typeof WorldEvents !== 'undefined' && WorldEvents.tick
      ? WorldEvents.tick(elapsed)
      : false;
    if (elapsed > 60) {
      const cultPerSec = getCultivationPerSecond(G.state.ashramLevel || 1);
      const pranaPerSec = getPranaPerSecond(G.state.ashramLevel || 1);
      const cultGain = Math.floor(elapsed * cultPerSec);
      const pranaGain = Math.floor(elapsed * pranaPerSec);
      G.state.cultivationBase = (G.state.cultivationBase || 0) + cultGain;
      G.state.prana = (G.state.prana || 0) + pranaGain;
      let awayMsg = 'While you were away: +' + cultGain + ' cultivation, +' + pranaGain + ' prana';
      if (farmResult.harvested > 0) awayMsg += ', harvested ' + farmResult.harvested + ' herb' + (farmResult.harvested > 1 ? 's' : '');
      if (farmResult.ready > 0) awayMsg += ', ' + farmResult.ready + ' plot' + (farmResult.ready > 1 ? 's' : '') + ' ready to replant';
      Notify.show(awayMsg, 5, R.colors.gold);
    }
    if (farmResult.changed || worldEventsChanged) this.save();
    return true;
  } catch (e) {
    console.warn('Load from slot failed:', e);
    return false;
  }
};

SaveSystem.cloudSave = async function() {
  Notify.show('Cloud save unavailable (offline mode)', 2, R.colors.textDim);
};

SaveSystem.cloudLoad = async function() {
  return false;
};

// Export for Node.js testing
if (typeof module !== 'undefined' && module.exports) {
  module.exports = SaveSystem;
}

