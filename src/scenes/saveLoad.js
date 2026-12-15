// Save/Load Scene — Rich save slot preview cards
// Uses SaveSlotCard from src/ui/card.js

// Import SaveSlotCard
const SaveSlotCard = UI.SaveSlotCard;

const SaveLoadScene = {
  data: {
    slotCards: [],
    selectedSlot: -1,
    scrollY: 0,
    confirmDelete: false,
    deleteSlot: -1
  },

  enter: function() {
    // Load all save slots
    const saves = SaveSystem.listSaves ? SaveSystem.listSaves() : [];
    this.data.slotCards = [];
    this.data.selectedSlot = -1;
    this.data.scrollY = 0;
    this.data.confirmDelete = false;
    this.data.deleteSlot = -1;

    // Create 10 slot cards (slots 0-9)
    const cardWidth = Math.min(360, R.responsiveScale ? R.responsiveScale(360, 320, 380) : 360);
    const cardHeight = 80;
    const gap = R.spacing.l || 24;
    const startY = R.spacing.xl || 32;
    const centerX = Math.floor((G.W - cardWidth) / 2);

    for (let slot = 0; slot < 10; slot++) {
      const saveData = saves.find(s => s.slot === slot) || null;
      const card = SaveSlotCard(centerX, startY + slot * (cardHeight + gap), cardWidth, cardHeight, {
        slot: slot,
        data: saveData ? this.formatSaveData(saveData) : null,
        expanded: false,
        onSelect: (selectedSlot, data) => this.onSlotSelect(selectedSlot, data)
      });
      this.data.slotCards.push(card);
    }
  },

  leave: function() {
    this.data.slotCards = [];
    this.data.selectedSlot = -1;
  },

  formatSaveData: function(save) {
    // Convert save metadata to the format expected by SaveSlotCard
    const state = save.state || {};
    const party = state.party || [];
    const totalPlayTime = state.totalPlayTime || 0;
    
    // Calculate completion percentage based on zone progress
    let completion = 0;
    if (state.zoneProgress) {
      const zones = Object.keys(state.zoneProgress);
      if (zones.length > 0) {
        const total = zones.reduce((sum, z) => sum + (state.zoneProgress[z] || 0), 0);
        completion = Math.floor(total / zones.length);
      }
    }

    return {
      level: state.player ? (state.player.level || 1) : 1,
      zone: state.currentZone || (state.zone && state.zone.current) || 'Aryavarta Grasslands',
      playtime: totalPlayTime,
      lastPlayed: save.timestamp || Date.now(),
      party: party.map(h => ({ name: h.name, level: h.level || 1 })),
      gold: state.gold || 0,
      completion: completion,
      saveVersion: state.saveVersion || 0
    };
  },

  onSlotSelect: function(slot, data) {
    this.data.selectedSlot = slot;
    
    // Toggle expanded state for the selected card
    this.data.slotCards.forEach((card, index) => {
      if (index === slot) {
        card.setExpanded(!card.expanded);
      } else {
        card.setExpanded(false);
      }
    });

    // If empty slot, prepare for new game
    if (data === null) {
      G.state.pendingSaveSlot = slot;
      G.state.newGameFromEmptySlot = true;
    } else {
      G.state.pendingSaveSlot = slot;
      G.state.newGameFromEmptySlot = false;
    }
  },

  update: function(dt) {
    // Update all slot cards (for animations)
    this.data.slotCards.forEach(card => {
      if (card.update) card.update(dt);
    });

    // Handle keyboard navigation
    if (Input.wasPressed('ArrowUp') || Input.wasPressed('KeyW')) {
      this.navigateSelection(-1);
    }
    if (Input.wasPressed('ArrowDown') || Input.wasPressed('KeyS')) {
      this.navigateSelection(1);
    }
    if (Input.wasPressed('Enter') || Input.wasPressed('Space')) {
      this.confirmSelection();
    }
    if (Input.wasPressed('Escape') || Input.wasPressed('KeyQ')) {
      if (this.data.confirmDelete) {
        this.data.confirmDelete = false;
      } else {
        gScene('ashram');
      }
    }
    if (Input.wasPressed('Delete') || Input.wasPressed('Backspace')) {
      if (this.data.selectedSlot >= 0 && !this.data.confirmDelete) {
        this.data.confirmDelete = true;
        this.data.deleteSlot = this.data.selectedSlot;
      }
    }
  },

  navigateSelection: function(direction) {
    if (this.data.slotCards.length === 0) return;
    
    let newIndex = this.data.selectedSlot;
    if (newIndex < 0) {
      newIndex = direction > 0 ? 0 : this.data.slotCards.length - 1;
    } else {
      newIndex = Math.max(0, Math.min(this.data.slotCards.length - 1, newIndex + direction));
    }
    this.data.selectedSlot = newIndex;
    
    // Scroll to keep selected card visible
    const cardHeight = 80;
    const gap = R.spacing.l || 24;
    const visibleHeight = G.H - (R.spacing.xl || 32) * 2;
    const cardTop = newIndex * (cardHeight + gap);
    const cardBottom = cardTop + cardHeight;
    
    if (cardTop < this.data.scrollY) {
      this.data.scrollY = cardTop;
    } else if (cardBottom > this.data.scrollY + visibleHeight) {
      this.data.scrollY = cardBottom - visibleHeight;
    }
  },

  confirmSelection: function() {
    if (this.data.selectedSlot < 0) return;
    
    if (this.data.confirmDelete && this.data.deleteSlot === this.data.selectedSlot) {
      // Confirm delete
      SaveSystem.delete(this.data.selectedSlot);
      this.data.confirmDelete = false;
      this.data.deleteSlot = -1;
      // Refresh
      this.enter();
    } else if (this.data.confirmDelete) {
      // Cancel delete
      this.data.confirmDelete = false;
      this.data.deleteSlot = -1;
    } else {
      const card = this.data.slotCards[this.data.selectedSlot];
      const data = card.data;
      
      if (data === null) {
        // Empty slot -> new game
        G.state.pendingSaveSlot = this.data.selectedSlot;
        G.state.newGameFromEmptySlot = true;
        gScene('characterCreate');
      } else {
        // Populated slot -> load game with migration support
        this.loadWithMigration(this.data.selectedSlot, data);
      }
    }
  },

  loadWithMigration: function(slot, saveData) {
    const saveVersion = saveData.saveVersion || 0;
    
    // Check if migration is needed
    if (saveVersion < SaveSystem.SAVE_VERSION) {
      // Show migration progress modal
      this.showMigrationModal(slot);
    } else {
      // No migration needed, load directly
      SaveSystem.load(slot);
      gScene('ashram');
    }
  },

  showMigrationModal: function(slot) {
    // Subscribe to migration progress events
    const unsubscribe = SaveSystem.onMigrationProgress((event) => {
      if (this.migrationModal) {
        this.migrationModal.update(event);
      }
      
      if (event.complete) {
        unsubscribe();
        this.migrationModal = null;
        // Migration complete, save the migrated state and go to ashram
        SaveSystem.save(slot);
        gScene('ashram');
      } else if (event.error) {
        unsubscribe();
        // Error will be shown in modal with retry option
        // Modal handles retry via its own logic
      }
    });
    
    // Create and show the modal
    this.migrationModal = UI.MigrationProgressModal({
      onComplete: (state) => {
        // Migration completed successfully
        // State is already saved by SaveSystem.migrate()
      },
      onError: (message) => {
        // Migration failed - modal will show retry button
        // User can retry by tapping the modal
      }
    });
    
    // Load the save which will trigger migration
    SaveSystem.load(slot);
  },

  render: function(ctx) {
    // Draw background
    const grad = ctx.createLinearGradient(0, 0, 0, G.H);
    grad.addColorStop(0, R.colors.legacy.bg);
    grad.addColorStop(0.5, R.colors.legacy.bg2);
    grad.addColorStop(1, R.colors.legacy.bg);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, G.W, G.H);

    // Title
    R.textCenter(ctx, 'Save / Load', G.W / 2, R.spacing.m, R.colors.gold, R.fonts.displaySm);

    // Render slot cards
    this.data.slotCards.forEach((card, index) => {
      // Apply selection highlight
      if (index === this.data.selectedSlot) {
        card.highlighted = true;
      } else {
        card.highlighted = false;
      }
      
      // Handle delete confirmation overlay
      if (this.data.confirmDelete && this.data.deleteSlot === index) {
        // Draw delete confirmation overlay on this card
        this.renderDeleteConfirm(ctx, card);
      }
      
      card.render(ctx);
    });

    // Instructions
    const instrY = G.H - R.spacing.xl;
    R.textCenter(ctx, '↑/↓ Navigate  •  Enter Select  •  Del Delete  •  Esc Back', G.W / 2, instrY, R.colors.textDim, R.fonts.xs);
  },

  renderDeleteConfirm: function(ctx, card) {
    // Semi-transparent overlay
    ctx.fillStyle = R.colors.semantic.overlayDark;
    ctx.fillRect(card.x, card.y, card.w, card.h);
    
    // Confirmation box
    const boxW = Math.min(card.w - 20, 280);
    const boxH = 80;
    const boxX = card.x + (card.w - boxW) / 2;
    const boxY = card.y + (card.h - boxH) / 2;
    
    R.roundRect(ctx, boxX, boxY, boxW, boxH, R.radius.l, R.colors.surfaceElevated);
    ctx.strokeStyle = R.colors.danger;
    ctx.lineWidth = 2;
    ctx.strokeRect(boxX + 0.5, boxY + 0.5, boxW - 1, boxH - 1);
    
    R.textCenter(ctx, 'Delete this save?', boxX + boxW / 2, boxY + R.spacing.m, R.colors.danger, R.fonts.md);
    R.textCenter(ctx, 'Enter=Confirm  Esc=Cancel', boxX + boxW / 2, boxY + R.spacing.m * 3, R.colors.textDim, R.fonts.sm);
  }
};

// Register scene
if (typeof G !== 'undefined' && G.scenes) {
  G.scenes.saveLoad = SaveLoadScene;
}

// Expose on window for script-tag loading (e.g., boot test harness)
if (typeof window !== 'undefined') {
  window.SaveLoadScene = SaveLoadScene;
}

// Export for Node.js testing
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { SaveLoadScene };
}