// import dependency: map_layout.js is loaded before this scene by index.html.
const TAP_THRESHOLD = 15;
const GRID_SIZE = 100;
const GRID_PADDING = 8;
const REGION_H = 20;

const travelMapScene = Scene.create({
  name: 'travelMap',

  data: {
    buttons: [],
    selectedZone: null,
    scrollY: 0,
    contentHeight: 0,
    mapX: 0,
    mapY: 0,
    isDragging: false,
    startX: 0,
    startY: 0,
    startMapX: 0,
    startMapY: 0,
    didDrag: false,
    selectedLandmark: null,
    selectedEvent: null,
    newlyDiscovered: [],
    backBtn: null,
    enterBtn: null,
    closeBtn: null,
    _eventResolveArea: null,
    _cachedMetrics: null,
    _cachedRects: null,
    _descCache: null,
    _gridCanvas: null,
    _gridCanvasKey: null,
    _bgAlpha: 0,
    _regionBgKeys: [],
    zonePanel: null,
    panelAnim: null
  },

  enter: function() {
    this.data.layout = (typeof Scene.responsive === 'function') ? Scene.responsive() : {};
    Hints.show('map', 'Tap a region to inspect it. Drag to pan.');
    this.resetState();
    this.buildButtons();
    this.checkLandmarkDiscoveries();
    this.data._bgAlpha = 0;
    // Pulse animations for landmark/event discovery indicators (Task 1)
    this.data.pulseTime = 0;
    this.data.pulseSprings = (typeof R !== 'undefined' && R.spring) ? {
      landmark: R.spring({ stiffness: 100, damping: 10, target: 1 }),
      event: R.spring({ stiffness: 100, damping: 10, target: 1 })
    } : { landmark: { value: 1, velocity: 0 }, event: { value: 1, velocity: 0 } };
    // Minimap configuration (Task 2)
    this.data.minimap = {
      x: G.W - 136, y: 8, w: 120, h: 80, zoneSize: 3,
      realmBounds: {}
    };
    // Calculate realm bounds from zone positions for minimap scaling
    this.calculateMinimapBounds();
    // Selected zone highlight animation (Task 3)
    this.data.selectSpring = (typeof R !== 'undefined' && R.spring) ? R.spring({ stiffness: 300, damping: 30, target: 1 }) : { value: 1, velocity: 0 };
    // Zone info panel animation (Task 1 - Plan 02)
    this.data.panelAnim = (typeof R !== 'undefined' && R.spring) ? R.spring({ stiffness: 400, damping: 35, target: 0 }) : { value: 0, velocity: 0 };
    // Register background slots for all map regions
    this.data._regionBgKeys = [];
    for (const entry of MapLayout.ENTRIES) {
      const region = (typeof MapHelpers.getRegion === 'function') ? MapHelpers.getRegion(entry.zoneId) : null;
      if (region) {
        const key = 'map:' + region.toLowerCase();
        R.Backgrounds.registerSlot(key);
        this.data._regionBgKeys.push({ zoneId: entry.zoneId, key: key });
      }
    }
    // Onboarding integration
    if (G.state.onboarding && !G.state.onboarding.travelMapIntroSeen) {
      OnboardingSystem.currentScene = 'travelMap';
      TourSystem.start('travelMapIntro');
    }
  },

  leave: function() {
    this.resetState();
  },

  resetState: function() {
    this.data.buttons = [];
    this.data.selectedZone = null;
    this.data.scrollY = 0;
    this.data.contentHeight = 0;
    this.data.mapX = 0;
    this.data.mapY = 0;
    this.data.isDragging = false;
    this.data.startX = 0;
    this.data.startY = 0;
    this.data.startMapX = 0;
    this.data.startMapY = 0;
    this.data.didDrag = false;
    this.data.selectedLandmark = null;
    this.data.selectedEvent = null;
    this.data.newlyDiscovered = [];
    this.data.backBtn = null;
    this.data.enterBtn = null;
    this.data.closeBtn = null;
    this.data._eventResolveArea = null;
    this.data._cachedMetrics = null;
    this.data._cachedRects = null;
    this.data._descCache = null;
    this.data.zonePanel = null;
    // Don't reset panelAnim here - it persists for animations
  },

  buildButtons: function() {
    const backBtn = UI.MagneticBtn(16, G.CONTENT_TOP + 8, 92, 40, '\u2190 Back', {
      variant: 'ghost'
    });
    backBtn.onClick = function() {
      Scene.navigate('ashram', { fade: true, enterOptions: { restoreScroll: true } });
    };

    const enterBtn = UI.MagneticBtn(110, G.H - 64, 180, 44, 'Enter Zone', {
      variant: 'primary'
    });
    enterBtn.visible = false;
    enterBtn.onClick = () => {
      if (this.data.selectedEvent) {
        const evt = this._findEventById(this.data.selectedEvent);
        if (evt && evt.status === 'active') {
          const result = WorldEvents.resolve(this.data.selectedEvent);
          if (result) {
            const reward = evt.resolveReward || {};
            const parts = [];
            if (reward.gold) parts.push('+' + reward.gold + 'g');
            if (reward.karma) parts.push('+' + reward.karma + ' karma');
            if (reward.divineFragments) parts.push('+' + reward.divineFragments + ' DF');
            Notify.show('Event resolved: ' + (parts.length ? parts.join(', ') : 'Rewards claimed'), 3, R.colors.gold);
            if (typeof UI !== 'undefined' && UI.Feedback) UI.Feedback.Toast('Event resolved: ' + (parts.length ? parts.join(', ') : 'Rewards claimed'), { color: R.colors.gold, icon: '✓' });
          }
          this.data.selectedEvent = null;
        }
        return true;
      }
      const zoneId = this.data.selectedZone;
      if (!zoneId || MapHelpers.getStatus(zoneId) === MapLayout.ZONE_STATE.LOCKED) {
        if (zoneId && typeof UI !== 'undefined' && UI.Feedback) UI.Feedback.Toast(MapHelpers.getLockReason(zoneId) || 'Zone locked.', { color: R.colors.danger, icon: '🔒' });
        return false;
      }
      G.state.currentZone = zoneId;
      Scene.navigate('zoneExploration', { fade: true });
      return true;
    };

    const closeBtn = UI.MagneticBtn(G.W - 58, G.H - 244, 42, 38, '\u00d7', {
      variant: 'ghost'
    });
    closeBtn.visible = false;
    closeBtn.onClick = () => {
      if (this.data.selectedEvent) {
        this.data.selectedEvent = null;
      } else if (this.data.selectedLandmark) {
        this.data.selectedLandmark = null;
      } else {
        this.selectZone(null);
      }
    };

    this.data.backBtn = backBtn;
    this.data.enterBtn = enterBtn;
    this.data.closeBtn = closeBtn;
    this.data.buttons = [backBtn, enterBtn, closeBtn];
  },

  checkLandmarkDiscoveries: function() {
    const progress = G.state.zoneProgress || {};
    const discovered = [];
    for (const zoneId of Object.keys(ZONES)) {
      if ((Number(progress[zoneId]) || 0) <= 0) continue;
      const newly = Landmarks.checkZone(zoneId);
      for (const landmarkId of newly) {
        discovered.push(landmarkId);
        if (!WorldState.markLandmarkNotified(landmarkId)) continue;
        const landmark = LANDMARKS[landmarkId];
        Notify.show('Discovered: ' + (landmark ? landmark.name : landmarkId), 3, R.colors.gold);
        if (typeof UI !== 'undefined' && UI.Feedback) UI.Feedback.Toast('Discovered: ' + (landmark ? landmark.name : landmarkId), { color: R.colors.gold, icon: '★' });
      }
    }
    this.data.newlyDiscovered = discovered;
  },

  getMapViewport: function() {
    return {
      x: 0,
      y: G.CONTENT_TOP + 56,
      w: G.W,
      h: G.H - G.CONTENT_TOP - 64
    };
  },

  getMapMetrics: function() {
    if (this.data._cachedMetrics) return this.data._cachedMetrics;
    const viewport = this.getMapViewport();
    const padding = GRID_PADDING;
    const scale = (G.W - padding * 2) / GRID_SIZE;
    return { viewport, padding, scale };
  },

  getRegionRect: function(entry) {
    if (this.data._cachedRects && this.data._cachedRects.has(entry.zoneId)) {
      return this.data._cachedRects.get(entry.zoneId);
    }
    const metrics = this.getMapMetrics();
    return {
      x: metrics.padding + entry.x * GRID_SIZE * metrics.scale + this.data.mapX,
      y: metrics.viewport.y + metrics.padding + entry.y * GRID_SIZE * metrics.scale + this.data.mapY,
      w: entry.w * GRID_SIZE * metrics.scale,
      h: entry.h * GRID_SIZE * metrics.scale
    };
  },

  _intersectsViewport: function(rect, viewport) {
    return rect.x + rect.w > viewport.x && rect.x < viewport.x + viewport.w &&
           rect.y + rect.h > viewport.y && rect.y < viewport.y + viewport.h;
  },

  getPointer: function() {
    if (Input._touchStart && Input._touchCurrent) return Input._touchCurrent;
    if (Input._pressPos) return Input._pressPos;
    return null;
  },

  isInMapArea: function(x, y) {
    const viewport = this.getMapViewport();
    const detailTop = this.data.selectedZone ? G.H - 252 : G.H;
    return x >= viewport.x && x <= viewport.x + viewport.w &&
      y >= viewport.y && y <= Math.min(viewport.y + viewport.h, detailTop);
  },

  clampPan: function() {
    const metrics = this.getMapMetrics();
    const entries = MapLayout.ENTRIES;
    if (!entries.length) return;

    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    for (const entry of entries) {
      const left = metrics.padding + entry.x * GRID_SIZE * metrics.scale;
      const top = metrics.viewport.y + metrics.padding + entry.y * GRID_SIZE * metrics.scale;
      const right = left + entry.w * GRID_SIZE * metrics.scale;
      const bottom = top + Math.max(entry.h * GRID_SIZE, REGION_H) * metrics.scale;
      minX = Math.min(minX, left);
      minY = Math.min(minY, top);
      maxX = Math.max(maxX, right);
      maxY = Math.max(maxY, bottom);
    }

    const margin = 26;
    const detailTop = this.data.selectedZone ? G.H - 252 : G.H - 8;
    const minPanX = Math.min(0, G.W - margin - maxX);
    const maxPanX = Math.max(0, margin - minX);
    const minPanY = Math.min(0, detailTop - margin - maxY);
    const maxPanY = Math.max(0, metrics.viewport.y + margin - minY);
    this.data.mapX = Math.max(minPanX, Math.min(maxPanX, this.data.mapX));
    this.data.mapY = Math.max(minPanY, Math.min(maxPanY, this.data.mapY));
  },

  selectZone: function(zoneId) {
    this.data.selectedZone = zoneId;
    this.data.selectedLandmark = null;
    this.data.selectedEvent = null;
    const hasSelection = Boolean(zoneId);
    const unlocked = hasSelection && MapHelpers.getStatus(zoneId) !== MapLayout.ZONE_STATE.LOCKED;
    if (this.data.closeBtn) this.data.closeBtn.visible = hasSelection;
    if (this.data.enterBtn) {
      this.data.enterBtn.visible = Boolean(unlocked);
      this.data.enterBtn.enabled = Boolean(unlocked);
    }
    this.clampPan();
  },

  getLandmarkHitAreas: function(zoneId) {
    const entry = MapLayout.getEntry(zoneId);
    if (!entry) return [];
    const rect = this.getRegionRect(entry);
    const landmarks = Landmarks.getAll(zoneId);
    const discoveredIds = Landmarks.getDiscovered(zoneId);
    const gap = 24;
    const startX = rect.x + rect.w - 14 - Math.max(0, landmarks.length - 1) * gap;
    const centerY = rect.y + 19;
    const areas = [];

    for (let i = 0; i < landmarks.length; i++) {
      if (discoveredIds.indexOf(landmarks[i].id) === -1) continue;
      areas.push({
        landmarkId: landmarks[i].id,
        x: startX + i * gap - 11,
        y: centerY - 11,
        w: 22,
        h: 22
      });
    }
    return areas;
  },

  hitTestLandmark: function(x, y) {
    if (!this.data.selectedZone) return null;
    const areas = this.getLandmarkHitAreas(this.data.selectedZone);
    for (const area of areas) {
      if (x >= area.x && x <= area.x + area.w && y >= area.y && y <= area.y + area.h) {
        return area.landmarkId;
      }
    }
    return null;
  },

  getEventHitAreas: function(zoneId) {
    const entry = MapLayout.getEntry(zoneId);
    if (!entry) return [];
    if (!MapHelpers.getWorldEvents) return [];
    const rect = this.getRegionRect(entry);
    const events = MapHelpers.getWorldEvents(zoneId);
    if (!events.length) return [];
    const baseX = rect.x + 10;
    const baseY = rect.y + rect.h - 14;
    const gap = 16;
    const areas = [];

    for (let i = 0; i < events.length; i++) {
      areas.push({
        eventId: events[i].id,
        x: baseX + i * gap - 7,
        y: baseY - 7,
        w: 14,
        h: 14
      });
    }
    return areas;
  },

  hitTestEvent: function(x, y) {
    if (!this.data.selectedZone) return null;
    const areas = this.getEventHitAreas(this.data.selectedZone);
    for (const area of areas) {
      if (x >= area.x && x <= area.x + area.w && y >= area.y && y <= area.y + area.h) {
        return area.eventId;
      }
    }
    return null;
  },

  hitTestZone: function(x, y) {
    for (let i = MapLayout.ENTRIES.length - 1; i >= 0; i--) {
      const entry = MapLayout.ENTRIES[i];
      const rect = this.getRegionRect(entry);
      if (x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h) {
        return entry.zoneId;
      }
    }
    return null;
  },

  handleTap: function(tap) {
    if (!tap || !this.isInMapArea(tap.x, tap.y)) return false;
    // First check if tap is on existing zone panel
    if (this.data.zonePanel && this.data.zonePanel.contains && this.data.zonePanel.contains(tap.x, tap.y)) {
      if (this.data.zonePanel.click) this.data.zonePanel.click(tap.x, tap.y);
      return true;
    }
    const eventId = this.hitTestEvent(tap.x, tap.y);
    if (eventId) {
      this.data.selectedEvent = eventId;
      this.data.selectedLandmark = null;
      if (this.data.closeBtn) this.data.closeBtn.visible = true;
      if (this.data.enterBtn) {
        this.data.enterBtn.visible = true;
        this.data.enterBtn.text = 'Resolve';
      }
      return true;
    }
    const landmarkId = this.hitTestLandmark(tap.x, tap.y);
    if (landmarkId) {
      this.data.selectedLandmark = landmarkId;
      this.data.selectedEvent = null;
      return true;
    }
    const zoneId = this.hitTestZone(tap.x, tap.y);
    if (zoneId) {
      // Check if zone is locked
      const status = MapHelpers.getStatus(zoneId);
      const locked = status === MapLayout.ZONE_STATE.LOCKED;
      if (!locked) {
        this.selectZone(zoneId);
        // Trigger selection animation (Task 3)
        if (this.data.selectSpring) {
          this.data.selectSpring = (typeof R !== 'undefined' && R.spring) ? R.spring({ stiffness: 300, damping: 30, target: 1.02 }) : { value: 1.02, velocity: 0 };
        }
        // Open zone info panel (Plan 02 - Task 1)
        this.openZonePanel(zoneId);
      }
    } else if (this.data.zonePanel) {
      // Tap outside any zone - close panel
      this.closeZonePanel();
    }
    this.data.selectedEvent = null;
    return true;
  },

  // Zone info panel methods (Plan 02 - Task 1)
  openZonePanel: function(zoneId) {
    const zone = ZONES[zoneId];
    if (!zone) return;

    const events = (typeof WorldEvents !== 'undefined' && WorldEvents.getForZone) ? WorldEvents.getForZone(zoneId) : [];
    const landmarks = (typeof Landmarks !== 'undefined' && Landmarks.getAll) ? Landmarks.getAll(zoneId) : [];
    const discoveredIds = (typeof Landmarks !== 'undefined' && Landmarks.getDiscovered) ? Landmarks.getDiscovered(zoneId) : [];
    const encounters = zone.encounters || [];

    // Calculate completion percentage
    const totalLandmarks = landmarks.length;
    const completedLandmarks = landmarks.filter(l => discoveredIds.indexOf(l.id) !== -1).length;
    const completedEncounters = 0; // Encounter completion tracked separately
    const totalItems = totalLandmarks + encounters.length;
    const completedItems = completedLandmarks + completedEncounters;
    const completion = totalItems > 0 ? Math.round((completedItems / totalItems) * 100) : 100;

    // Position panel at bottom
    const panelY = G.H - 220;
    const panelW = G.W - 40;
    const panelH = 200;
    const panelX = 20;

    // Create panel first so children can reference its bounds
    this.data.zonePanel = UI.Panel(panelX, panelY, panelW, panelH, null, null, 'elevated');
    this.data.zonePanel.onClose = () => this.closeZonePanel();

    // Build panel children as components with render functions
    // Following UI.Dialog pattern: children have render functions that position relative to panel
    const children = [];

    let ty = panelY + R.spacing.m; // Start below panel top with margin

    // Title: zone name — realm
    children.push({
      render: function(ctx) {
        R.textCenter(ctx, zone.name + ' \u2014 ' + zone.realm, panelX + panelW / 2, ty, R.colors.gold, R.fonts.lg);
      }
    });
    ty += R.spacing.l;

    // Description
    children.push({
      render: function(ctx) {
        R.textCenter(ctx, zone.desc || 'A region waiting to be explored.', panelX + panelW / 2, ty, R.colors.textSecondary, R.fonts.sm);
      }
    });
    ty += R.spacing.m;

    // Divider
    children.push({
      render: function(ctx) {
        ctx.strokeStyle = R.colors.borderHairline;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(panelX + R.spacing.m, ty);
        ctx.lineTo(panelX + panelW - R.spacing.m, ty);
        ctx.stroke();
      }
    });
    ty += R.spacing.s;

    // Landmarks header
    children.push({
      render: function(ctx) {
        R.text(ctx, 'Landmarks', panelX + R.spacing.m, ty, R.colors.gold, R.fonts.sm);
      }
    });
    ty += R.spacing.m;

    // Landmark items
    for (const lm of landmarks) {
      const discovered = discoveredIds.indexOf(lm.id) !== -1;
      const yPos = ty;
      children.push({
        render: function(ctx) {
          const prefix = discovered ? '\u2713 ' : '\u2717 ';
          const color = discovered ? R.colors.success : R.colors.textMuted;
          R.text(ctx, prefix + lm.name, panelX + R.spacing.m * 2, yPos, color, R.fonts.xs);
        }
      });
      ty += R.spacing.s;
    }

    // Encounters header
    children.push({
      render: function(ctx) {
        R.text(ctx, 'Encounters', panelX + R.spacing.m, ty, R.colors.gold, R.fonts.sm);
      }
    });
    ty += R.spacing.m;

    // Encounter items
    for (const enc of encounters) {
      const yPos = ty;
      children.push({
        render: function(ctx) {
          R.text(ctx, '\u2717 ' + enc, panelX + R.spacing.m * 2, yPos, R.colors.textMuted, R.fonts.xs);
        }
      });
      ty += R.spacing.s;
    }

    // Completion
    children.push({
      render: function(ctx) {
        R.text(ctx, 'Completion: ' + completion + '%', panelX + R.spacing.m, ty, R.colors.gold, R.fonts.sm);
      }
    });
    ty += R.spacing.l;

    // Active events if any
    if (events.length > 0) {
      // Divider
      children.push({
        render: function(ctx) {
          ctx.strokeStyle = R.colors.borderHairline;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(panelX + R.spacing.m, ty);
          ctx.lineTo(panelX + panelW - R.spacing.m, ty);
          ctx.stroke();
        }
      });
      ty += R.spacing.s;

      // Active Events header
      children.push({
        render: function(ctx) {
          R.text(ctx, 'Active Events', panelX + R.spacing.m, ty, R.colors.gold, R.fonts.sm);
        }
      });
      ty += R.spacing.m;

      for (const evt of events) {
        const eventY = ty;
        // Event label + description
        children.push({
          render: function(ctx) {
            R.text(ctx, evt.label + ' \u2014 ' + (evt.desc || ''), panelX + R.spacing.m * 2, eventY, R.colors.textPrimary, R.fonts.xs);
          }
        });
        ty += R.spacing.s;

        // Event time
        children.push({
          render: function(ctx) {
            R.text(ctx, 'Time: ' + (typeof this.formatRemainingTime === 'function' ? this.formatRemainingTime(evt.remainingTime) : ''), panelX + R.spacing.m * 2, ty, R.colors.textSecondary, R.fonts.xs);
          }.bind(this)
        });
        ty += R.spacing.s;

        // Resolve button
        const btnW = 100;
        const btnH = 32;
        const btnX = panelX + panelW - R.spacing.m - btnW;
        const btnY = eventY - 4;
        const resolveBtn = UI.Button(btnX, btnY, btnW, btnH, 'Resolve', null, null, null, 8);
        resolveBtn.onClick = () => this.resolveEvent(evt.id, zoneId);
        children.push(resolveBtn);

        ty += R.spacing.m;
      }
    }

    // Add children to panel
    for (const child of children) {
      this.data.zonePanel.addChild(child);
    }

    // Animate in
    if (this.data.panelAnim) {
      this.data.panelAnim = (typeof R !== 'undefined' && R.spring) ? R.spring({ stiffness: 400, damping: 35, target: 1 }) : { value: 1, velocity: 0 };
    }
  },

  closeZonePanel: function() {
    this.data.zonePanel = null;
    this.data.selectedZone = null;
    if (this.data.selectSpring) {
      this.data.selectSpring = (typeof R !== 'undefined' && R.spring) ? R.spring({ stiffness: 300, damping: 30, target: 1.0 }) : { value: 1.0, velocity: 0 };
    }
  },

  // Event resolution flow (Plan 02 - Task 2)
  resolveEvent: function(eventId, zoneId) {
    if (typeof WorldEvents !== 'undefined' && WorldEvents.resolve) {
      const result = WorldEvents.resolve(eventId);
      if (result) {
        const parts = [];
        if (result.gold) parts.push(result.gold + ' gold');
        if (result.xp) parts.push(result.xp + ' XP');
        if (result.items && result.items.length) {
          parts.push(result.items.map(i => i.qty + 'x ' + i.id).join(', '));
        }
        if (typeof UI !== 'undefined' && UI.Feedback && UI.Feedback.Toast) {
          UI.Feedback.Toast('Resolved! ' + parts.join(', '), { color: R.colors.gold, icon: '\u2713' });
        } else if (typeof Notify !== 'undefined' && Notify.show) {
          Notify.show('Resolved! ' + parts.join(', '), 3, R.colors.gold);
        }
      }
    }
    this.closeZonePanel();
  },

  update: function(dt) {
    if (UI.Modal.active) {
      UI.Modal.handleInput();
      return;
    }
    // Handle onboarding tour
    if (TourSystem.isActive() && TourSystem.active === 'travelMapIntro') {
      const tap = Input.peekTap();
      if (tap) {
        Input.getTap();
        TourSystem.advance();
        if (!TourSystem.isActive() && G.state.onboarding) {
          G.state.onboarding.travelMapIntroSeen = true;
          OnboardingSystem.advance('travelMap');
        }
      }
      UI.updateButtons(this.data.buttons, dt);
      return;
    }

    // Update pulse animations for landmark/event indicators (Task 1)
    this.data.pulseTime += dt;
    if (this.data.pulseSprings && typeof R !== 'undefined' && R.spring && R.spring.step) {
      this.data.pulseSprings.landmark = R.spring.step(this.data.pulseSprings.landmark, dt);
      this.data.pulseSprings.event = R.spring.step(this.data.pulseSprings.event, dt);
    }
    // Update selected zone highlight spring (Task 3)
    if (this.data.selectSpring && typeof R !== 'undefined' && R.spring && R.spring.step) {
      this.data.selectSpring = R.spring.step(this.data.selectSpring, dt);
    }
    // Update zone info panel animation (Task 1 - Plan 02)
    if (this.data.panelAnim && typeof R !== 'undefined' && R.spring && R.spring.step) {
      this.data.panelAnim = R.spring.step(this.data.panelAnim, dt);
    }
    // Update zone panel if open
    if (this.data.zonePanel && this.data.zonePanel.update) {
      this.data.zonePanel.update(dt);
    }

    UI.updateButtons(this.data.buttons, dt);
    if (UI.handleButtons(this.data.buttons)) return;

    const pointer = this.getPointer();
    if (pointer && !this.data.isDragging && this.isInMapArea(pointer.x, pointer.y)) {
      this.data.isDragging = true;
      this.data.startX = pointer.x;
      this.data.startY = pointer.y;
      this.data.startMapX = this.data.mapX;
      this.data.startMapY = this.data.mapY;
      this.data.didDrag = false;
    }

    if (pointer && this.data.isDragging) {
      const dx = pointer.x - this.data.startX;
      const dy = pointer.y - this.data.startY;
      if (Math.hypot(dx, dy) >= TAP_THRESHOLD) this.data.didDrag = true;
      if (this.data.didDrag) {
        this.data.mapX = this.data.startMapX + dx;
        this.data.mapY = this.data.startMapY + dy;
        this.clampPan();
        // A drag must never replay a queued zone tap after release.
        Input.getTap();
      }
    } else if (this.data.isDragging) {
      this.data.isDragging = false;
      this.data.didDrag = false;
    }

    const tap = Input.peekTap();
    if (tap) {
      Input.getTap();
      this.handleTap(tap);
    }
  },

  render: function(ctx) {
    // Render background first (behind everything)
    const bgAlpha = this.data._bgAlpha < 1 ? Math.min(1, this.data._bgAlpha + (G.dt || 0.016) * 2) : 1;
    this.data._bgAlpha = bgAlpha;
    
    // Render region backgrounds behind markers
    for (const entry of MapLayout.ENTRIES) {
      const region = (typeof MapHelpers.getRegion === 'function') ? MapHelpers.getRegion(entry.zoneId) : null;
      if (region) {
        const key = 'map:' + region.toLowerCase();
        const regionEntry = this.data._regionBgKeys.find(r => r.zoneId === entry.zoneId);
        if (regionEntry) {
          const rect = this.getRegionRect(entry);
          ctx.save();
          ctx.globalAlpha = bgAlpha;
          ctx.globalCompositeOperation = 'destination-over';
          const bg = R.Backgrounds.get(key);
          if (bg.fallback) {
            ctx.drawImage(bg.fallback, rect.x, rect.y, rect.w, rect.h);
          }
          ctx.restore();
        }
      }
    }

    ctx.fillStyle = R.colors.bg;
    ctx.fillRect(0, 0, G.W, G.H);
    // Compute and cache per-frame metrics and region rects once
    this.data._cachedMetrics = this.getMapMetrics();
    this.data._cachedRects = new Map();
    const m = this.data._cachedMetrics;
    for (const entry of MapLayout.ENTRIES) {
      this.data._cachedRects.set(entry.zoneId, {
        x: m.padding + entry.x * GRID_SIZE * m.scale + this.data.mapX,
        y: m.viewport.y + m.padding + entry.y * GRID_SIZE * m.scale + this.data.mapY,
        w: entry.w * GRID_SIZE * m.scale,
        h: entry.h * GRID_SIZE * m.scale
      });
    }
    this.renderHeader(ctx);
    this.renderMap(ctx);
    // Render minimap in top-right (Task 2)
    this.renderMinimap(ctx);
    // Render zone info panel (Plan 02 - Task 1)
    if (this.data.zonePanel) {
      ctx.save();
      // Apply entrance animation
      const panelAlpha = this.data.panelAnim ? this.data.panelAnim.value : 1;
      const panelOffset = this.data.panelAnim ? (1 - this.data.panelAnim.value) * 20 : 0;
      ctx.globalAlpha = panelAlpha;
      ctx.translate(0, panelOffset);
      this.data.zonePanel.render(ctx);
      ctx.restore();
    }
    // Render realm progress section at bottom of map (when no detail panel is open)
    if (!this.data.selectedEvent && !this.data.selectedLandmark && !this.data.selectedZone && !this.data.zonePanel) {
      this.renderRealmProgress(ctx);
    }
    if (this.data.selectedEvent) this.renderEventDetail(ctx);
    else if (this.data.selectedLandmark) this.renderLandmarkDetail(ctx);
    else if (this.data.selectedZone && !this.data.zonePanel) this.renderDetailPanel(ctx);
    for (const button of this.data.buttons) {
      if (button.visible !== false) button.render(ctx);
    }
    // Render onboarding tour callout
    if (typeof TourSystem !== 'undefined' && TourSystem.isActive() && TourSystem.active === 'travelMapIntro') {
      TourSystem.render(ctx);
    }
  },

  renderHeader: function(ctx) {
    const semantic = R.colors.semantic || {};
    const headerSurface = semantic.surfaceObsidian || semantic.surfaceElevated || R.colors.surface;
    ctx.fillStyle = headerSurface;
    ctx.fillRect(112, G.CONTENT_TOP + 8, G.W - 128, 48);
    ctx.strokeStyle = semantic.borderFocus || semantic.borderHairline || R.colors.borderHairline;
    ctx.lineWidth = 1;
    ctx.strokeRect(112.5, G.CONTENT_TOP + 8.5, G.W - 129, 47);
    R.textCenter(ctx, 'REGION MAP', G.W / 2, G.CONTENT_TOP + 24, R.colors.textPrimary, R.fonts.lg);
    R.textCenter(ctx, 'Tap to inspect  \u2022  Drag to pan', G.W / 2, G.CONTENT_TOP + 44, R.colors.textSecondary, R.fonts.xs);
  },

  renderMap: function(ctx) {
    const metrics = this.getMapMetrics();
    const viewport = metrics.viewport;
    const detailTop = this.data.selectedZone ? G.H - 252 : G.H;

    ctx.save();
    ctx.beginPath();
    ctx.rect(viewport.x, viewport.y, viewport.w, Math.max(0, detailTop - viewport.y));
    ctx.clip();

    this.renderMapTexture(ctx, viewport);
    this.renderConnections(ctx);
    for (const entry of MapLayout.ENTRIES) {
      const rect = this.data._cachedRects ? this.data._cachedRects.get(entry.zoneId) : null;
      if (rect && !this._intersectsViewport(rect, viewport)) continue;
      this.renderRegion(ctx, entry);
    }
    ctx.restore();

    // Region Completion bar at bottom (Realm X/Y — Y% complete)
    this.renderRealmProgress(ctx);

    // Bottom action bar: Back to Ashram (left), center realm emblem (right-aligned)
    const barY = G.H - 60;
    const barH = 44;
    const backBtn = UI.Button(14, barY, 160, barH, '\u2190  Back to Ashram', R.colors.surface, R.colors.borderHairline, R.colors.textPrimary, 8);
    backBtn.onClick = function() { gScene('ashram', true); };
    backBtn.render(ctx);

    // Centered realm emblem above bottom bar
    const cx = G.W / 2;
    const emblemY = barY - 20;
    ctx.fillStyle = R.colors.goldLight;
    ctx.beginPath();
    ctx.arc(cx, emblemY, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = R.colors.gold;
    ctx.lineWidth = 2;
    ctx.stroke();

    for (const b of this.data.buttons) b.render(ctx);
    UI.Modal.render(ctx);
  },

  _buildGridCanvas: function() {
    if (typeof document === 'undefined') return;
    const key = G.W + 'x' + G.H;
    if (this.data._gridCanvas && this.data._gridCanvasKey === key) return;
    const c = document.createElement('canvas');
    c.width = G.W + 48;
    c.height = G.H + 48;
    const gctx = c.getContext('2d');
    gctx.strokeStyle = R.colors.borderHairline;
    gctx.lineWidth = 1;
    for (let x = 0; x < c.width; x += 24) {
      gctx.beginPath();
      gctx.moveTo(x, 0);
      gctx.lineTo(x, c.height);
      gctx.stroke();
    }
    for (let y = 0; y < c.height; y += 24) {
      gctx.beginPath();
      gctx.moveTo(0, y);
      gctx.lineTo(c.width, y);
      gctx.stroke();
    }
    this.data._gridCanvas = c;
    this.data._gridCanvasKey = key;
  },

  renderMapTexture: function(ctx, viewport) {
    this._buildGridCanvas();
    const reduced = R.reducedMotion ? R.reducedMotion() : false;
    const drift = reduced ? 0 : (performance.now() / 7000) % 24;
    ctx.drawImage(this.data._gridCanvas, -24 + drift, viewport.y - 24);
  },

  renderConnections: function(ctx) {
    const viewport = this.data._cachedMetrics ? this.data._cachedMetrics.viewport : this.getMapViewport();
    const margin = R.radius.l;
    const expandedViewport = {
      x: viewport.x - margin,
      y: viewport.y - margin,
      w: viewport.w + 2 * margin,
      h: viewport.h + 2 * margin
    };
    ctx.save();
    ctx.strokeStyle = R.colors.borderFocus;
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 6]);
    for (const entry of MapLayout.ENTRIES) {
      const from = this.getRegionRect(entry);
      const fromOutside = !this._intersectsViewport(from, expandedViewport);
      for (const targetId of entry.connections || []) {
        const target = MapLayout.getEntry(targetId);
        if (!target) continue;
        const to = this.getRegionRect(target);
        const toOutside = !this._intersectsViewport(to, expandedViewport);
        if (fromOutside && toOutside) continue;
        const x1 = from.x + from.w / 2;
        const y1 = from.y + from.h + 2;
        const x2 = to.x + to.w / 2;
        const y2 = to.y - 2;
        // Route the vertical elbow outside every card intersecting the
        // connection's Y corridor, not merely outside the two endpoints.
        const corridorTop = Math.min(y1, y2);
        const corridorBottom = Math.max(y1, y2);
        let corridorLeft = Math.min(x1, x2);
        let corridorRight = Math.max(x1, x2);
        for (const middle of MapLayout.ENTRIES) {
          if (middle.zoneId === entry.zoneId || middle.zoneId === targetId) continue;
          const obstacle = this.getRegionRect(middle);
          if (obstacle.y < corridorBottom && obstacle.y + obstacle.h > corridorTop) {
            corridorLeft = Math.min(corridorLeft, obstacle.x);
            corridorRight = Math.max(corridorRight, obstacle.x + obstacle.w);
          }
        }
        const leftBend = corridorLeft - 12;
        const rightBend = corridorRight + 12;
        const leftDistance = Math.abs(x1 - leftBend) + Math.abs(x2 - leftBend);
        const rightDistance = Math.abs(x1 - rightBend) + Math.abs(x2 - rightBend);
        const bendX = leftDistance <= rightDistance ? leftBend : rightBend;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(bendX, y1);
        ctx.lineTo(bendX, y2);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }
    }
    ctx.restore();
  },

  // Calculate minimap bounds for scaling zone positions (Task 2)
  calculateMinimapBounds: function() {
    const entries = MapLayout.ENTRIES;
    if (!entries.length) return;
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (const entry of entries) {
      minX = Math.min(minX, entry.x);
      minY = Math.min(minY, entry.y);
      maxX = Math.max(maxX, entry.x + entry.w);
      maxY = Math.max(maxY, entry.y + entry.h);
    }
    this.data.minimap.realmBounds = { minX, minY, maxX, maxY, width: maxX - minX, height: maxY - minY };
  },

  // Render minimap in top-right corner (Task 2)
  renderMinimap: function(ctx) {
    const mm = this.data.minimap;
    if (!mm || !mm.realmBounds || !mm.realmBounds.width) return;
    const bounds = mm.realmBounds;
    
    // Minimap background (with fallback for test env)
    if (typeof R !== 'undefined' && R.strokeRoundRect) {
      R.strokeRoundRect(ctx, mm.x, mm.y, mm.w, mm.h, 4, R.colors.surfaceElevated, R.colors.borderHairline);
    } else {
      // Fallback: simple rounded rect with stroke
      const r = 4;
      ctx.fillStyle = (typeof R !== 'undefined' && R.colors && R.colors.surfaceElevated) ? R.colors.surfaceElevated : '#222240';
      R.roundRect(ctx, mm.x, mm.y, mm.w, mm.h, r, ctx.fillStyle);
      ctx.strokeStyle = (typeof R !== 'undefined' && R.colors && R.colors.borderHairline) ? R.colors.borderHairline : 'rgba(232,160,48,0.12)';
      ctx.lineWidth = 1;
      ctx.strokeRect(mm.x + 0.5, mm.y + 0.5, mm.w - 1, mm.h - 1);
    }
    
    // Draw zones grouped by realm
    const realms = ['manushya', 'sadhaka', 'yogi', 'siddha', 'mukta'];
    
    for (const realm of realms) {
      const realmEntries = MapLayout.ENTRIES.filter(e => e.realm === realm);
      if (!realmEntries.length) continue;
      
      // Draw realm separator line (subtle)
      const firstY = realmEntries[0].y;
      const ly = mm.y + 2 + (firstY - bounds.minY) / bounds.height * (mm.h - 4);
      if (realm !== 'manushya') {
        ctx.strokeStyle = R.colors.accentMuted;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(mm.x + 2, Math.floor(ly));
        ctx.lineTo(mm.x + mm.w - 2, Math.floor(ly));
        ctx.stroke();
      }
      
      // Draw zones in this realm
      for (const entry of realmEntries) {
        const mx = mm.x + 2 + (entry.x - bounds.minX) / bounds.width * (mm.w - 4);
        const my = mm.y + 2 + (entry.y - bounds.minY) / bounds.height * (mm.h - 4);
        const mw = Math.max(1, entry.w / bounds.width * (mm.w - 4));
        const mh = Math.max(1, entry.h / bounds.height * (mm.h - 4));
        ctx.fillStyle = (typeof R !== 'undefined' && R.colors && R.colors.textMuted) ? R.colors.textMuted : '#6a7088';
        ctx.fillRect(Math.floor(mx), Math.floor(my), Math.floor(mw), Math.floor(mh));
      }
    }
    
    // Draw current viewport rectangle (gold stroke)
    const viewport = this.getMapViewport();
    const metrics = this.getMapMetrics();
    const scale = metrics.scale;
    
    // Visible area in logical coordinates
    const viewLeft = (-this.data.mapX) / scale;
    const viewTop = (viewport.y - metrics.viewport.y - this.data.mapY) / scale;
    const viewRight = viewLeft + viewport.w / scale;
    const viewBottom = viewTop + (viewport.h - 8) / scale; // account for detail panel
    
    const vx = mm.x + 2 + (viewLeft - bounds.minX) / bounds.width * (mm.w - 4);
    const vy = mm.y + 2 + (viewTop - bounds.minY) / bounds.height * (mm.h - 4);
    const vw = Math.max(2, (viewRight - viewLeft) / bounds.width * (mm.w - 4));
    const vh = Math.max(2, (viewBottom - viewTop) / bounds.height * (mm.h - 4));
    
    ctx.strokeStyle = R.colors.gold;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(Math.floor(vx), Math.floor(vy), Math.floor(vw), Math.floor(vh));
  },

  renderRegion: function(ctx, entry) {
    const rect = this.getRegionRect(entry);
    const status = MapHelpers.getStatus(entry.zoneId);
    const completion = MapHelpers.getCompletion(entry.zoneId);
    const statusColor = MapHelpers.getStatusColor(status);
    const selected = this.data.selectedZone === entry.zoneId;
    const locked = status === MapLayout.ZONE_STATE.LOCKED;
    
    // Get zone data for requirements and progress
    const zone = (typeof ZONES !== 'undefined') ? ZONES[entry.zoneId] : null;
    const worldState = G.state.worldState || {};
    const zoneProgress = zone ? this.calculateZoneProgress(zone, worldState) : { current: 0, total: 0, percentage: 0 };
    const requirementText = locked && zone ? this.getZoneRequirementText(zone, ZONES) : '';

    // Selected zone highlight with scale animation (Task 3)
    const selectScale = (selected && this.data.selectSpring) ? this.data.selectSpring.value : 1;
    const cx = rect.x + rect.w / 2;
    const cy = rect.y + rect.h / 2;
    
    ctx.save();
    if (selected && selectScale !== 1) {
      ctx.translate(cx, cy);
      ctx.scale(selectScale, selectScale);
      ctx.translate(-cx, -cy);
    }
    if (locked) ctx.globalAlpha = 0.58;
    R.roundRect(ctx, rect.x, rect.y, rect.w, rect.h, R.radius.l, entry.color);
    ctx.fillStyle = locked ? R.colors.overlayMedium : R.colors.overlayMuted;
    R.roundRect(ctx, rect.x, rect.y, rect.w, rect.h, R.radius.l, ctx.fillStyle);
    // Gold stroke (R.colors.focus) for selected zone (Task 3)
    ctx.strokeStyle = selected ? (R.colors.focus || R.colors.gold) : statusColor;
    ctx.lineWidth = selected ? 2 : 2;
    ctx.strokeRect(rect.x + 1, rect.y + 1, rect.w - 2, rect.h - 2);

    const icon = locked ? '\u25c7' : (status === MapLayout.ZONE_STATE.COMPLETED ? '\u2713' : '\u25cf');
    ctx.textAlign = 'left';
    ctx.font = R.fonts.sm;
    ctx.fillStyle = entry.textColor || R.colors.textPrimary;
    ctx.fillText(icon + ' ' + entry.name, rect.x + 10, rect.y + 19);
    
    // Pulsing landmark/event discovery indicators (Task 1)
    if (!locked && !R.reducedMotion()) {
      const reduced = false;
      // Check for undiscovered landmarks
      const landmarks = Landmarks.getAll(entry.zoneId);
      const discoveredIds = Landmarks.getDiscovered(entry.zoneId);
      const hasUndiscoveredLandmarks = landmarks.some(l => discoveredIds.indexOf(l.id) === -1);
      // Check for active events
      const events = MapHelpers.getWorldEvents(entry.zoneId);
      const hasActiveEvents = events.length > 0;
      
      let indicatorX = rect.x + 10 + ctx.measureText(icon + ' ' + entry.name).width + 8;
      const indicatorY = rect.y + 19;
      
       if (hasUndiscoveredLandmarks) {
         // Pulsing gold dot (🔶)
         const springVal = this.data.pulseSprings ? this.data.pulseSprings.landmark.value : 1;
         ctx.save();
         ctx.translate(indicatorX, indicatorY - 7);
         ctx.scale(springVal, springVal);
         ctx.font = R.fonts.md;
         ctx.fillStyle = R.colors.gold;
         ctx.fillText('\uD83D\uD38E', 0, 0); // 🔶 (large orange diamond)
         ctx.restore();
         indicatorX += 18 * (this.data.pulseSprings ? this.data.pulseSprings.landmark.value : 1);
      }
       
       if (hasActiveEvents) {
         // Pulsing scroll icon (📜)
         const springVal = this.data.pulseSprings ? this.data.pulseSprings.event.value : 1;
         ctx.save();
         ctx.translate(indicatorX, indicatorY - 7);
         ctx.scale(springVal, springVal);
         ctx.font = R.fonts.md;
         ctx.fillStyle = R.colors.gold;
         ctx.fillText('\uD83D\uDCDC', 0, 0); // 📜 (scroll)
         ctx.restore();
       }
    }
    
    let textY = rect.y + 36;
    
    // Lock indicator and requirement text for locked zones
    if (locked && requirementText) {
      ctx.font = R.fonts.xs;
      ctx.fillStyle = R.colors.gold;
      ctx.fillText('\uD83D\uDD12', rect.x + 10, textY); // Lock icon 🔒
      ctx.fillStyle = R.colors.textMuted;
      const maxRequirementWidth = rect.w - 38;
      let requirementDraw = requirementText;
      while (requirementDraw.length > 1 && ctx.measureText(requirementDraw + '\u2026').width > maxRequirementWidth) {
        requirementDraw = requirementDraw.slice(0, -1);
      }
      ctx.fillText(requirementDraw === requirementText ? requirementDraw : requirementDraw + '\u2026', rect.x + 26, textY);
      textY += 16;
    }
    
    // Status text
    ctx.font = R.fonts.xs;
    ctx.fillStyle = locked ? R.colors.textSecondary : statusColor;
    ctx.fillText(locked ? 'LOCKED' : status.toUpperCase() + '  ' + completion + '%', rect.x + 10, rect.y + rect.h - 10);

    // Progress bar for ALL zones (4px height, gold fill, surfaceElevated background)
    const barX = rect.x + 10;
    const barY = rect.y + rect.h - 6;
    const barW = rect.w - 20;
    const barH = (R.spacing && R.spacing.xs) ? R.spacing.xs : 4; // 4px
    const barR = 2; // small radius for progress bar
    const bgColor = (R.colors && R.colors.surfaceElevated) ? R.colors.surfaceElevated : '#222240';
    const fillColor = (R.colors && R.colors.gold) ? R.colors.gold : '#e8a030';
    R.roundRect(ctx, barX, barY, barW, barH, barR, bgColor);
    if (zoneProgress.percentage > 0) {
      R.roundRect(ctx, barX, barY, Math.floor(barW * zoneProgress.percentage / 100), barH, barR, fillColor);
    }

    this.renderLandmarkIndicators(ctx, entry, rect, locked);
    this.renderEchoIndicators(ctx, entry, rect, locked);
    this.renderEventIndicators(ctx, entry, rect, locked);
    ctx.restore();
  },

  renderEchoIndicators: function(ctx, entry, rect, locked) {
    if (locked) return;
    const echoes = MapHelpers.getNarrativeEchoes(entry.zoneId);
    if (!echoes.length) return;
    const reduced = R.reducedMotion ? R.reducedMotion() : false;
    const baseX = rect.x + 10;
    const baseY = rect.y + rect.h - 28;
    const gap = 16;

    for (let i = 0; i < echoes.length; i++) {
      const echo = echoes[i];
      const color = echo.markerColor || R.colors.textDim;
      const cx = baseX + i * gap;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(cx, baseY, 4, 0, Math.PI * 2);
      ctx.fill();
      if (reduced) continue;
      ctx.fillStyle = R.colors.textPrimary;
      ctx.font = R.fonts.xs;
      ctx.textAlign = 'left';
      ctx.fillText(echo.label, cx + 7, baseY + 3);
    }
  },

  renderEventIndicators: function(ctx, entry, rect, locked) {
    if (locked) return;
    if (!MapHelpers.getWorldEvents) return;
    const events = MapHelpers.getWorldEvents(entry.zoneId);
    if (!events.length) return;
    const reduced = R.reducedMotion ? R.reducedMotion() : false;
    const baseX = rect.x + 10;
    const baseY = rect.y + rect.h - 14;
    const gap = 16;

    for (let i = 0; i < events.length; i++) {
      const evt = events[i];
      const color = evt.markerColor || R.colors.accent;
      const cx = baseX + i * gap;
      const isExpiring = evt.remainingTime < 300;
      const drawColor = isExpiring ? R.colors.danger : color;
      const radius = reduced ? 5 : 5 + Math.sin(performance.now() / 400 + i) * 1.5;

      ctx.fillStyle = drawColor;
      ctx.beginPath();
      ctx.arc(cx, baseY, radius, 0, Math.PI * 2);
      ctx.fill();

      if (isExpiring) {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(cx, baseY, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  },

  renderLandmarkIndicators: function(ctx, entry, rect, locked) {
    const landmarks = Landmarks.getAll(entry.zoneId);
    if (!landmarks.length) return;
    const discoveredIds = Landmarks.getDiscovered(entry.zoneId);
    const gap = 24;
    const startX = rect.x + rect.w - 14 - Math.max(0, landmarks.length - 1) * gap;
    const centerY = rect.y + 19;

    for (let i = 0; i < landmarks.length; i++) {
      const landmark = landmarks[i];
      const discovered = discoveredIds.indexOf(landmark.id) !== -1;
      const fresh = this.data.newlyDiscovered.indexOf(landmark.id) !== -1;
      ctx.beginPath();
      ctx.fillStyle = discovered ? (fresh ? R.colors.goldLight : R.colors.gold) : R.colors.textDim;
      ctx.arc(startX + i * gap, centerY, discovered ? 5 : 4, 0, Math.PI * 2);
      ctx.fill();
      if (locked || !discovered) continue;
      ctx.fillStyle = R.colors.textPrimary;
      ctx.font = R.fonts.xs;
      ctx.textAlign = 'center';
      ctx.fillText(landmark.icon, startX + i * gap, centerY + 4);
    }
  },

  wrapText: function(ctx, text, maxWidth) {
    const words = String(text || '').split(/\s+/);
    const lines = [];
    let line = '';
    for (const word of words) {
      const next = line ? line + ' ' + word : word;
      if (line && ctx.measureText(next).width > maxWidth) {
        lines.push(line);
        line = word;
      } else {
        line = next;
      }
    }
    if (line) lines.push(line);
    return lines;
  },

  renderLandmarkDetail: function(ctx) {
    const landmark = LANDMARKS[this.data.selectedLandmark];
    if (!landmark) return;
    const x = 12;
    const y = G.H - 252;
    const w = G.W - 24;
    const h = 244;

    // Living Zones (Phase 28, ZON-02): oath-companion note appended to
    // relevance at read time; byte-identical rendering when unbonded.
    var bondNote = null;
    try {
      if (typeof LivingZones !== 'undefined' && LivingZones && typeof LivingZones.landmarkBondNote === 'function') {
        var bn = LivingZones.landmarkBondNote(landmark.zoneId);
        if (typeof bn === 'string' && bn.length > 0) bondNote = bn;
      }
    } catch (e) { bondNote = null; }

    // Cache wrapText results keyed by landmark ID + bond note (bond state changes refresh the note)
    const cacheKey = 'landmark_' + this.data.selectedLandmark + '|' + (bondNote || '');
    if (!this.data._descCache || this.data._descCache.key !== cacheKey) {
      this.data._descCache = {
        key: cacheKey,
        descLines: this.wrapText(ctx, landmark.description, w - 36).slice(0, 3),
        relevanceLines: this.wrapText(ctx, landmark.relevance + (bondNote ? ' ' + bondNote : ''), w - 36).slice(0, bondNote ? 3 : 2)
      };
    }

    R.roundRect(ctx, x, y, w, h, R.radius.l, R.colors.surfaceElevated);
    ctx.strokeStyle = R.colors.gold;
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);

    ctx.textAlign = 'left';
    ctx.fillStyle = R.colors.goldLight;
    ctx.font = R.fonts.xl || R.fonts.lg;
    ctx.fillText(landmark.icon, x + 18, y + 36);
    ctx.fillStyle = R.colors.textPrimary;
    ctx.font = R.fonts.lg;
    ctx.fillText(landmark.name, x + 58, y + 32);

    ctx.font = R.fonts.sm;
    ctx.fillStyle = R.colors.textSecondary;
    const descriptionLines = this.data._descCache.descLines;
    for (let i = 0; i < descriptionLines.length; i++) {
      ctx.fillText(descriptionLines[i], x + 18, y + 70 + i * 18);
    }

    const relevanceY = y + 130;
    ctx.fillStyle = R.colors.gold;
    ctx.font = R.fonts.xs;
    ctx.fillText('REGIONAL RELEVANCE', x + 18, relevanceY);
    ctx.fillStyle = R.colors.textSecondary;
    ctx.font = R.fonts.sm;
    const relevanceLines = this.data._descCache.relevanceLines;
    for (let i = 0; i < relevanceLines.length; i++) {
      ctx.fillText(relevanceLines[i], x + 18, relevanceY + 20 + i * 18);
    }

    if (landmark.action && landmark.action.label) {
      ctx.fillStyle = R.colors.goldLight;
      ctx.font = R.fonts.xs;
      ctx.fillText(landmark.action.label, x + 18, y + h - 18);
    }
  },

  formatRemainingTime: function(seconds) {
    if (seconds < 0) seconds = 0;
    if (seconds < 60) return '< 1 min';
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    if (h > 0) return h + 'h ' + m + 'm';
    return m + 'm';
  },

  _findEventById: function(eventId) {
    const events = this.data.selectedZone ? MapHelpers.getWorldEvents(this.data.selectedZone) : [];
    for (const evt of events) {
      if (evt.id === eventId) return evt;
    }
    return null;
  },

  renderEventDetail: function(ctx) {
    const evt = this._findEventById(this.data.selectedEvent);
    if (!evt) return;
    const x = 12;
    const y = G.H - 252;
    const w = G.W - 24;
    const h = 244;

    // Cache wrapText results keyed by event ID
    const cacheKey = 'event_' + this.data.selectedEvent;
    if (!this.data._descCache || this.data._descCache.key !== cacheKey) {
      this.data._descCache = {
        key: cacheKey,
        descLines: this.wrapText(ctx, evt.desc, w - 36).slice(0, 3)
      };
    }

    R.roundRect(ctx, x, y, w, h, R.radius.l, R.colors.surfaceElevated);
    ctx.strokeStyle = evt.markerColor || R.colors.accent;
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);

    ctx.textAlign = 'left';
    ctx.fillStyle = evt.markerColor || R.colors.textPrimary;
    ctx.font = R.fonts.xl || R.fonts.lg;
    ctx.fillText(evt.icon || '\u2733\uFE0F', x + 18, y + 36);
    ctx.fillStyle = R.colors.textPrimary;
    ctx.font = R.fonts.lg;
    ctx.fillText(evt.label, x + 58, y + 32);

    ctx.font = R.fonts.sm;
    ctx.fillStyle = R.colors.textSecondary;
    const descriptionLines = this.data._descCache.descLines;
    for (let i = 0; i < descriptionLines.length; i++) {
      ctx.fillText(descriptionLines[i], x + 18, y + 70 + i * 18);
    }

    const timeY = y + 140;
    if (evt.status === 'expired') {
      ctx.fillStyle = R.colors.textSecondary;
      ctx.font = R.fonts.sm;
      ctx.fillText(evt.expiryLabel || 'Event expired', x + 18, timeY);
    } else {
      ctx.fillStyle = R.colors.accent;
      ctx.font = R.fonts.xs;
      ctx.fillText('REMAINING', x + 18, timeY);
      ctx.fillStyle = R.colors.textPrimary;
      ctx.font = R.fonts.sm;
      ctx.fillText(this.formatRemainingTime(evt.remainingTime), x + 18, timeY + 18);
    }

    if (evt.status === 'active') {
      const btnX = x + 18;
      const btnY = y + h - 50;
      const btnW = w - 36;
      const btnH = 36;

      R.roundRect(ctx, btnX, btnY, btnW, btnH, R.radius.m, R.colors.goldDark);
      ctx.fillStyle = R.colors.textPrimary;
      ctx.font = R.fonts.sm;
      ctx.textAlign = 'center';
      ctx.fillText(evt.resolveLabel || 'Resolve', btnX + btnW / 2, btnY + 22);
      ctx.textAlign = 'left';

      this.data._eventResolveArea = { x: btnX, y: btnY, w: btnW, h: btnH };
    } else {
      this.data._eventResolveArea = null;
    }
  },

  renderDetailPanel: function(ctx) {
    const zoneId = this.data.selectedZone;
    const zone = ZONES[zoneId];
    if (!zone) return;

    const status = MapHelpers.getStatus(zoneId);
    const completion = MapHelpers.getCompletion(zoneId);
    const statusColor = MapHelpers.getStatusColor(status);
    const lockReason = MapHelpers.getLockReason(zoneId);
    const region = MapHelpers.getControlState(zoneId);
    const x = 12;
    const y = G.H - 252;
    const w = G.W - 24;
    const h = 244;

    R.roundRect(ctx, x, y, w, h, R.radius.l, R.colors.surfaceElevated);
    ctx.strokeStyle = statusColor;
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);

    ctx.textAlign = 'left';
    ctx.fillStyle = R.colors.textPrimary;
    ctx.font = R.fonts.lg;
    ctx.fillText(zone.name, x + 18, y + 31);
    ctx.fillStyle = statusColor;
    ctx.font = R.fonts.sm;
    ctx.fillText(status.toUpperCase(), x + 18, y + 54);

    const description = zone.desc || 'A region waiting to be explored.';
    ctx.fillStyle = R.colors.textSecondary;
    ctx.font = R.fonts.sm;
    ctx.fillText(description.length > 54 ? description.slice(0, 51) + '\u2026' : description, x + 18, y + 79);

    R.roundRect(ctx, x + 18, y + 94, w - 36, 8, R.radius.s, R.colors.overlayDark);
    if (completion > 0) R.roundRect(ctx, x + 18, y + 94, (w - 36) * completion / 100, 8, R.radius.s, statusColor);
    ctx.fillStyle = R.colors.textSecondary;
    ctx.font = R.fonts.xs;
    ctx.fillText('Exploration ' + completion + '%', x + 18, y + 120);

    const echoes = MapHelpers.getNarrativeEchoes(zoneId);
    if (echoes.length && !lockReason) {
      const echo = echoes[0];
      ctx.fillStyle = echo.markerColor || R.colors.goldLight;
      ctx.font = R.fonts.sm;
      ctx.fillText(echo.label, x + 18, y + 145);
      ctx.fillStyle = R.colors.textSecondary;
      ctx.font = R.fonts.xs;
      // Living Zones (Phase 28, ZON-02): oath witness suffix; identical when null.
      const echoText = (echo.desc || '') + (typeof echo.companion === 'string' ? echo.companion : '');
      ctx.fillText(echoText.length > 50 ? echoText.slice(0, 47) + '\u2026' : echoText, x + 18, y + 160);
    }

    if (lockReason) {
      ctx.fillStyle = R.colors.warning;
      ctx.font = R.fonts.sm;
      ctx.fillText(lockReason, x + 18, y + 148);
    } else {
      ctx.fillStyle = R.colors.textSecondary;
      ctx.font = R.fonts.sm;
      ctx.fillText('Level range ' + zone.minLvl + '\u2013' + zone.maxLvl, x + 18, y + 148);
    }

    if (region) {
      const control = region.control || 'neutral';
      ctx.fillStyle = R.colors.textSecondary;
      ctx.font = R.fonts.xs;
      ctx.fillText('Influence: ' + Math.floor(region.value || 0) + '  \u2022  ' + control.toUpperCase(), x + 18, y + 171);
    }
  },

  // Helper: Get zone requirement text for locked zones
  getZoneRequirementText: function(zone, allZones) {
    if (!zone) return '';
    const prereqs = [];
    
    // Zone prerequisite
    if (zone.reqZone && allZones) {
      const reqZone = allZones[zone.reqZone];
      if (reqZone) {
        prereqs.push('Complete ' + reqZone.name);
      } else {
        prereqs.push('Complete ' + zone.reqZone);
      }
    }
    
    // Level prerequisite
    if (zone.reqLevel && zone.reqLevel > 1) {
      prereqs.push('Reach Level ' + zone.reqLevel);
    }
    
    return prereqs.join(', ');
  },

  // Helper: Calculate zone progress based on landmarks and encounters
  calculateZoneProgress: function(zone, worldState) {
    if (!zone) return { current: 0, total: 0, percentage: 100 };
    
    // Get landmarks for this zone from ZONE_LANDMARKS (real data structure)
    const landmarkIds = (typeof ZONE_LANDMARKS !== 'undefined') ? (ZONE_LANDMARKS[zone.id] || []) : (zone.landmarks || []);
    
    // Get encounters for this zone - try WorldEvents or zone.encounters
    let encounterIds = zone.encounters || [];
    if (encounterIds.length === 0 && typeof WorldEvents !== 'undefined' && WorldEvents.getForZone) {
      const events = WorldEvents.getForZone(zone.id);
      encounterIds = events.map(function(e) { return e.id; });
    }
    
    const total = landmarkIds.length + encounterIds.length;
    
    if (total === 0) return { current: 0, total: 0, percentage: 100 };
    
    const discoveredLandmarks = (worldState && worldState.discoveredLandmarks) || [];
    const encounterHistory = (worldState && worldState.encounterHistory) || [];
    
    // Count discovered landmarks in this zone
    let current = 0;
    for (const landmarkId of landmarkIds) {
      if (discoveredLandmarks.indexOf(landmarkId) !== -1) current++;
    }
    
    // Count cleared encounters in this zone
    for (const encounterId of encounterIds) {
      const cleared = encounterHistory.some(function(h) {
        return h.zone === zone.id && h.encounter === encounterId && h.result === 'victory';
      });
      if (cleared) current++;
    }
    
    const percentage = Math.min(100, Math.max(0, Math.floor((current / total) * 100)));
    return { current, total, percentage };
  },

  // Helper: Calculate realm progress
  calculateRealmProgress: function(realmName, zones, worldState) {
    if (!zones) return { completed: 0, total: 0, percentage: 0, remaining: 0 };
    
    // Filter zones in this realm
    const realmZones = [];
    for (const zoneId of Object.keys(zones)) {
      if (zones[zoneId].realm === realmName) realmZones.push(zones[zoneId]);
    }
    
    if (realmZones.length === 0) return { completed: 0, total: 0, percentage: 0, remaining: 0 };
    
    let completed = 0;
    for (const zone of realmZones) {
      const progress = this.calculateZoneProgress(zone, worldState);
      if (progress.percentage >= 100) completed++;
    }
    
    const total = realmZones.length;
    const percentage = Math.floor((completed / total) * 100);
    const remaining = total - completed;
    
    return { completed, total, percentage, remaining, realmName };
  },

  // Render realm progress section at bottom of map
  renderRealmProgress: function(ctx) {
    const worldState = G.state.worldState || {};
    const zones = (typeof ZONES !== 'undefined') ? ZONES : {};
    
    // Determine current realm from player's highest completed zone or current zone
    let currentRealm = 'manushya';
    const realmOrder = ['manushya', 'sadhaka', 'yogi', 'siddha', 'mukta'];
    let highestCompletedIndex = 0;
    
    for (const zoneId of Object.keys(zones)) {
      const zone = zones[zoneId];
      const progress = this.calculateZoneProgress(zone, worldState);
      if (progress.percentage >= 100) {
        const realmIdx = realmOrder.indexOf(zone.realm);
        if (realmIdx > highestCompletedIndex) {
          highestCompletedIndex = realmIdx;
          currentRealm = zone.realm;
        }
      }
    }
    
    // Also check current zone
    if (G.state.currentZone && zones[G.state.currentZone]) {
      const currentZoneRealm = zones[G.state.currentZone].realm;
      const realmIdx = realmOrder.indexOf(currentZoneRealm);
      if (realmIdx > highestCompletedIndex) {
        currentRealm = currentZoneRealm;
      }
    }
    
    const realmProgress = this.calculateRealmProgress(currentRealm, zones, worldState);
    const totalRealms = realmOrder.length;
    const currentRealmIndex = realmOrder.indexOf(currentRealm) + 1;
    
    // Position at bottom of map
    const margin = 16;
    const panelW = G.W - margin * 2;
    const panelH = 72;
    const panelX = margin;
    const panelY = G.H - panelH - margin;
    
    // Double-bezel panel (with fallback for test environments)
    if (R.doubleBezel) {
      R.doubleBezel(ctx, panelX, panelY, panelW, panelH, {
        fill: (R.colors && R.colors.semantic && R.colors.semantic.surface) ? R.colors.semantic.surface : '#1a1a30',
        border: (R.colors && R.colors.gold) ? R.colors.gold : '#e8a030'
      });
    } else {
      // Fallback: simple rounded rect with border
      const panelR = R.radius ? R.radius.l : 10;
      const panelFill = (R.colors && R.colors.semantic && R.colors.semantic.surface) ? R.colors.semantic.surface : '#1a1a30';
      const panelBorder = (R.colors && R.colors.gold) ? R.colors.gold : '#e8a030';
      R.roundRect(ctx, panelX, panelY, panelW, panelH, panelR, panelFill);
      ctx.strokeStyle = panelBorder;
      ctx.lineWidth = 2;
      ctx.strokeRect(panelX + 1, panelY + 1, panelW - 2, panelH - 2);
    }
    
    // Title
    ctx.textAlign = 'center';
    ctx.font = R.fonts.lg;
    ctx.fillStyle = R.colors.textPrimary;
    ctx.fillText('Realm ' + currentRealmIndex + '/' + totalRealms + ' \u2014 ' + realmProgress.percentage + '% complete', G.W / 2, panelY + 24);
    
    // Requirement text
    ctx.font = R.fonts.sm;
    ctx.fillStyle = R.colors.textMuted;
    if (realmProgress.remaining > 0) {
      ctx.fillText('Complete ' + realmProgress.remaining + ' more zone' + (realmProgress.remaining > 1 ? 's' : '') + ' in ' + currentRealm, G.W / 2, panelY + 44);
    } else {
      ctx.fillText('Realm ' + currentRealm + ' complete', G.W / 2, panelY + 44);
    }
    
    // Progress bar (16px height = 4x zone bar)
    const barX = panelX + 16;
    const barY = panelY + 52;
    const barW = panelW - 32;
    const barH = 16;
    const radius = 4;
    const bgColor = (R.colors && R.colors.semantic && R.colors.semantic.surfaceElevated) ? R.colors.semantic.surfaceElevated : '#222240';
    const fillColor = (R.colors && R.colors.gold) ? R.colors.gold : '#e8a030';
    
    R.roundRect(ctx, barX, barY, barW, barH, radius, bgColor);
    if (realmProgress.percentage > 0) {
      R.roundRect(ctx, barX, barY, Math.floor(barW * realmProgress.percentage / 100), barH, radius, fillColor);
    }
  }
});
