// StealthSystem — stealth mechanics for heroes and enemies
// Integrates with LOS (FogOfWar/Rasterizer) for detection

const StealthSystem = {
  // Stealth state for entities
  // entityStealth[entityId] = {
  //   isStealth: boolean,
  //   stealthLevel: number (0-100),
  //   detectionRadius: number,
  //   noiseLevel: number (0-100),
  //   lastNoiseTime: number,
  //   isHidden: boolean (true if stealth + not detected)
  // }
  entityStealth: {},

  // Default values
  defaults: {
    baseStealthLevel: 0,
    baseDetectionRadius: 5,
    baseNoiseLevel: 0,
    crouchStealthBonus: 30,
    crouchSpeedMultiplier: 0.5,
    backstabAngleThreshold: 150, // degrees from target's back
    backstabDamageMultiplier: 2.0,
    noiseDecayRate: 20, // per second
    maxNoiseLevel: 100,
    detectionCheckInterval: 0.2 // seconds
  },

  // Initialize stealth for an entity
  initEntity: function(entityId, baseStealthLevel, baseDetectionRadius) {
    this.entityStealth[entityId] = {
      isStealth: false,
      stealthLevel: baseStealthLevel || this.defaults.baseStealthLevel,
      detectionRadius: baseDetectionRadius || this.defaults.baseDetectionRadius,
      noiseLevel: this.defaults.baseNoiseLevel,
      lastNoiseTime: 0,
      isHidden: false,
      isCrouching: false
    };
  },

  // Enable/disable stealth mode (crouch/sneak)
  setStealth: function(entityId, enabled) {
    const stealth = this.entityStealth[entityId];
    if (!stealth) return;

    stealth.isStealth = enabled;
    stealth.isCrouching = enabled;
    if (enabled) {
      stealth.stealthLevel += this.defaults.crouchStealthBonus;
    } else {
      stealth.stealthLevel = Math.max(0, stealth.stealthLevel - this.defaults.crouchStealthBonus);
    }
    stealth.isHidden = enabled; // Initially hidden when entering stealth
  },

  // Check if entity is in stealth mode
  isStealthed: function(entityId) {
    const stealth = this.entityStealth[entityId];
    return stealth ? stealth.isStealth : false;
  },

  // Generate noise at position (alerts nearby enemies)
  makeNoise: function(entityId, noiseLevel, position) {
    const stealth = this.entityStealth[entityId];
    if (!stealth) return;

    stealth.noiseLevel = Math.min(this.defaults.maxNoiseLevel, stealth.noiseLevel + noiseLevel);
    stealth.lastNoiseTime = Date.now();

    // If noise is high enough, break stealth
    if (stealth.noiseLevel > 50) {
      this.setStealth(entityId, false);
    }

    // Return noise event for AI to react to
    return {
      sourceId: entityId,
      position: position,
      level: stealth.noiseLevel,
      time: stealth.lastNoiseTime
    };
  },

  // Update noise decay
  updateNoise: function(entityId, dt) {
    const stealth = this.entityStealth[entityId];
    if (!stealth) return;

    if (stealth.noiseLevel > 0) {
      stealth.noiseLevel = Math.max(0, stealth.noiseLevel - this.defaults.noiseDecayRate * dt);
    }
  },

  // Break stealth (attack, interact, etc.)
  breakStealth: function(entityId) {
    const stealth = this.entityStealth[entityId];
    if (!stealth) return;
    stealth.isStealth = false;
    stealth.isCrouching = false;
    stealth.isHidden = false;
    stealth.stealthLevel = this.defaults.baseStealthLevel;
    stealth.noiseLevel = Math.max(stealth.noiseLevel, 80); // Loud action
  },

  // Check if attacker can backstab target (STL-04)
  canBackstab: function(attackerId, targetId, attackerAngle, targetAngle) {
    const attackerStealth = this.entityStealth[attackerId];
    if (!attackerStealth || !attackerStealth.isHidden) return false;

    // Calculate angle difference from target's back
    const angleDiff = Math.abs(((attackerAngle - targetAngle + Math.PI) % (2 * Math.PI)) - Math.PI);
    const degDiff = angleDiff * 180 / Math.PI;

    return degDiff <= this.defaults.backstabAngleThreshold;
  },

  // Get backstab damage multiplier
  getBackstabMultiplier: function() {
    return this.defaults.backstabDamageMultiplier;
  },

  // Enemy detection logic (STL-02)
  // Returns true if detector detects target
  checkDetection: function(detectorId, targetId, detectorPos, targetPos, detectorAngle, targetStealthLevel) {
    const detectorStealth = this.entityStealth[detectorId];
    if (!detectorStealth) return false;

    const dx = targetPos.x - detectorPos.x;
    const dy = targetPos.y - detectorPos.y;
    const distance = Math.sqrt(dx * dx + dy * dy);

    // Base detection radius
    let effectiveRadius = detectorStealth.detectionRadius;

    // Target stealth reduces detection radius
    effectiveRadius = effectiveRadius * (1 - (targetStealthLevel || 0) / 100);

    // Target noise increases detection radius
    const targetStealth = this.entityStealth[targetId];
    if (targetStealth) {
      effectiveRadius += targetStealth.noiseLevel * 0.05;
    }

    // Check distance
    if (distance > effectiveRadius) return false;

    // Check LOS (if available)
    if (typeof Rasterizer !== 'undefined' && Rasterizer.hasLineOfSight) {
      if (!Rasterizer.hasLineOfSight(detectorPos.x, detectorPos.y, targetPos.x, targetPos.y)) {
        return false; // Wall blocks detection
      }
    }

    // Check angle (detector must be facing roughly towards target)
    const angleToTarget = Math.atan2(dy, dx);
    const angleDiff = Math.abs(((angleToTarget - detectorAngle + Math.PI) % (2 * Math.PI)) - Math.PI);
    const fov = Math.PI; // 180 degree detection cone

    if (angleDiff > fov / 2) {
      // Behind detector - harder to detect
      effectiveRadius *= 0.5;
      if (distance > effectiveRadius) return false;
    }

    return true;
  },

  // Get all entities detected by detector
  getDetectedEntities: function(detectorId, detectorPos, detectorAngle, allEntities) {
    const detected = [];
    for (const entity of allEntities) {
      if (entity.id === detectorId) continue;
      const targetStealth = this.entityStealth[entity.id];
      const stealthLevel = targetStealth ? targetStealth.stealthLevel : 0;
      if (this.checkDetection(detectorId, entity.id, detectorPos, entity, detectorAngle, stealthLevel)) {
        detected.push(entity);
      }
    }
    return detected;
  },

  // Distraction mechanics (STL-05)
  // Create a distraction at position that draws enemy investigation
  createDistraction: function(position, intensity, duration) {
    return {
      position: position,
      intensity: intensity || 50,
      duration: duration || 5, // seconds
      startTime: Date.now(),
      investigated: false
    };
  },

  // Check if entity should investigate distraction
  checkDistraction: function(entityId, distraction, entityPos) {
    if (!distraction || distraction.investigated) return false;
    if (Date.now() - distraction.startTime > distraction.duration * 1000) return false;

    const dx = distraction.position.x - entityPos.x;
    const dy = distraction.position.y - entityPos.y;
    const distance = Math.sqrt(dx * dx + dy * dy);

    // Investigation radius based on distraction intensity
    const investigateRadius = 3 + distraction.intensity * 0.05;
    return distance <= investigateRadius;
  },

  // Mark distraction as investigated
  markDistractionInvestigated: function(distraction) {
    if (distraction) distraction.investigated = true;
  },

  // Serialize for save
  serialize: function() {
    return this.entityStealth;
  },

  // Deserialize from save
  deserialize: function(data) {
    if (data) this.entityStealth = data;
  },

  // Clean up entity (on death/leave)
  removeEntity: function(entityId) {
    delete this.entityStealth[entityId];
  }
};

// Export for Node.js
if (typeof module !== 'undefined' && module.exports) {
  module.exports = StealthSystem;
} else if (typeof window !== 'undefined') {
  window.StealthSystem = StealthSystem;
}