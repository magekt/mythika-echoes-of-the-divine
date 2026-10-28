// PositioningSystem — tactical positioning, cover, flanking, formations
// Works with 3D map data from Rasterizer/TinyRayCaster

const PositioningSystem = {
  // Cover data: cover[zoneId] = { x, y: { type: 'half'|'full', direction: 'n'|'s'|'e'|'w' } }
  coverData: {},

  // Active zone control zones
  // zoneControls[zoneId] = [{ x, y, radius, type, sourceId, expiresAt, effect }]
  zoneControls: {},

  // Formation bonuses
  formationRadius: 1.5, // tiles

  defaults: {
    halfCoverRangedReduction: 0.5, // 50% damage reduction
    fullCoverRangedReduction: 0.8, // 80% damage reduction
    halfCoverMeleeReduction: 0.25,
    fullCoverMeleeReduction: 0.5,
    flankingBonus: 0.3, // 30% damage bonus
    rearAttackBonus: 0.5, // 50% damage bonus
    formationDefenseBonus: 0.15, // 15% defense per adjacent ally
    maxFormationBonus: 0.45, // cap at 3 allies = 45%
    heightAdvantageBonus: 0.1, // 10% per tier difference
    zoneControlSlow: 0.5, // 50% movement speed in zone
    zoneControlDamagePerTick: 5
  },

  // Initialize cover data for a zone from map
  initZoneCover: function(zoneId, map) {
    if (!map || !map.length) return;
    const cover = {};
    const mapH = map.length;
    const mapW = map[0].length;

    for (let y = 0; y < mapH; y++) {
      for (let x = 0; x < mapW; x++) {
        if (map[y][x] > 0) {
          // Wall cell - check adjacent empty cells for cover positions
          const directions = [
            { dx: 0, dy: -1, dir: 's' }, // wall north -> cover south
            { dx: 0, dy: 1, dir: 'n' },  // wall south -> cover north
            { dx: -1, dy: 0, dir: 'e' }, // wall west -> cover east
            { dx: 1, dy: 0, dir: 'w' }   // wall east -> cover west
          ];

          for (const d of directions) {
            const cx = x + d.dx;
            const cy = y + d.dy;
            if (cx >= 0 && cx < mapW && cy >= 0 && cy < mapH && map[cy][cx] === 0) {
              const key = `${cx},${cy}`;
              if (!cover[key]) cover[key] = { half: 0, full: 0, directions: [] };
              // Check if there's another wall on opposite side for full cover
              const ox = x - d.dx;
              const oy = y - d.dy;
              if (ox >= 0 && ox < mapW && oy >= 0 && oy < mapH && map[oy][ox] > 0) {
                cover[key].full++;
              } else {
                cover[key].half++;
              }
              cover[key].directions.push(d.dir);
            }
          }
        }
      }
    }

    this.coverData[zoneId] = cover;
  },

  // Get cover at position
  getCoverAt: function(zoneId, x, y) {
    const cover = this.coverData[zoneId];
    if (!cover) return { type: 'none', reduction: 0 };
    const key = `${Math.floor(x)},${Math.floor(y)}`;
    const c = cover[key];
    if (!c) return { type: 'none', reduction: 0 };

    // Determine cover type based on wall count
    if (c.full >= 2) {
      return { type: 'full', reduction: 1.0, directions: c.directions };
    } else if (c.half >= 1 || c.full >= 1) {
      return { type: 'half', reduction: 0.5, directions: c.directions };
    }
    return { type: 'none', reduction: 0 };
  },

  // Get ranged damage reduction from cover (POS-01)
  getRangedCoverReduction: function(zoneId, attackerX, attackerY, targetX, targetY, isRanged) {
    const cover = this.getCoverAt(zoneId, targetX, targetY);
    if (cover.type === 'none') return 0;

    // Check if attack direction aligns with cover direction
    const dx = targetX - attackerX;
    const dy = targetY - attackerY;
    const attackAngle = Math.atan2(dy, dx);

    // Check if attack comes from a covered direction
    for (const dir of cover.directions) {
      let coverAngle;
      switch (dir) {
        case 'n': coverAngle = -Math.PI / 2; break; // from north
        case 's': coverAngle = Math.PI / 2; break;  // from south
        case 'e': coverAngle = 0; break;            // from east
        case 'w': coverAngle = Math.PI; break;      // from west
      }
      const angleDiff = Math.abs(((attackAngle - coverAngle + Math.PI) % (2 * Math.PI)) - Math.PI);
      if (angleDiff < Math.PI / 2) { // Attack comes from covered direction
        if (isRanged) {
          return cover.type === 'full' ? this.defaults.fullCoverRangedReduction : this.defaults.halfCoverRangedReduction;
        } else {
          return cover.type === 'full' ? this.defaults.fullCoverMeleeReduction : this.defaults.halfCoverMeleeReduction;
        }
      }
    }
    return 0;
  },

  // Check flanking bonus (POS-02)
  getFlankingBonus: function(attackerX, attackerY, attackerAngle, targetX, targetY, targetAngle) {
    const dx = targetX - attackerX;
    const dy = targetY - attackerY;
    const attackAngle = Math.atan2(dy, dx);

    // Angle difference from target's back
    const angleDiff = Math.abs(((attackAngle - targetAngle + Math.PI) % (2 * Math.PI)) - Math.PI);
    const degDiff = angleDiff * 180 / Math.PI;

    if (degDiff <= 30) {
      return this.defaults.rearAttackBonus; // Directly behind
    } else if (degDiff <= 90) {
      return this.defaults.flankingBonus; // Flanking (side)
    }
    return 0;
  },

  // Zone control (POS-03)
  createZoneControl: function(zoneId, x, y, radius, type, sourceId, duration, effect) {
    if (!this.zoneControls[zoneId]) this.zoneControls[zoneId] = [];
    const control = {
      x, y, radius, type, sourceId,
      expiresAt: Date.now() + duration * 1000,
      effect: effect || {}
    };
    this.zoneControls[zoneId].push(control);
    return control;
  },

  // Get active zone controls at position
  getZoneControlsAt: function(zoneId, x, y) {
    const controls = this.zoneControls[zoneId];
    if (!controls) return [];

    const now = Date.now();
    return controls.filter(c => {
      if (c.expiresAt < now) return false;
      const dx = x - c.x;
      const dy = y - c.y;
      return Math.sqrt(dx * dx + dy * dy) <= c.radius;
    });
  },

  // Apply zone control effects
  applyZoneControlEffects: function(zoneId, entityX, entityY, entity) {
    const controls = this.getZoneControlsAt(zoneId, entityX, entityY);
    const effects = { slow: 1.0, damagePerTick: 0, defenseMod: 0 };

    for (const c of controls) {
      if (c.effect.slow) effects.slow *= c.effect.slow;
      if (c.effect.damagePerTick) effects.damagePerTick += c.effect.damagePerTick;
      if (c.effect.defenseMod) effects.defenseMod += c.effect.defenseMod;
    }

    return effects;
  },

  // Update zone controls (remove expired)
  updateZoneControls: function(zoneId) {
    const controls = this.zoneControls[zoneId];
    if (!controls) return;
    const now = Date.now();
    this.zoneControls[zoneId] = controls.filter(c => c.expiresAt > now);
  },

  // Formation bonuses (POS-05)
  // Check adjacent allies for formation bonus
  getFormationBonus: function(entityId, entityX, entityY, allEntities, isAlly) {
    let adjacentAllies = 0;

    for (const other of allEntities) {
      if (other.id === entityId) continue;
      if (isAlly !== undefined && other.isAlly !== isAlly) continue;

      const dx = other.x - entityX;
      const dy = other.y - entityY;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist <= this.formationRadius) {
        adjacentAllies++;
      }
    }

    const bonus = Math.min(
      adjacentAllies * this.defaults.formationDefenseBonus,
      this.defaults.maxFormationBonus
    );

    return { defenseBonus: bonus, adjacentAllies };
  },

  // Height advantage (POS-04) - simulated via zone tier
  getHeightAdvantage: function(attackerZoneTier, targetZoneTier) {
    const tierDiff = attackerZoneTier - targetZoneTier;
    if (tierDiff > 0) {
      return Math.min(tierDiff * this.defaults.heightAdvantageBonus, 0.3);
    }
    return 0;
  },

  // Apply all positional modifiers to attack
  calculateAttackModifiers: function(attacker, target, zoneId, isRanged) {
    const mods = {
      damageMultiplier: 1.0,
      defenseMultiplier: 1.0,
      hitChanceMod: 0,
      source: []
    };

    // Cover (POS-01)
    const coverReduction = this.getRangedCoverReduction(
      zoneId, attacker.x, attacker.y, target.x, target.y, isRanged
    );
    if (coverReduction > 0) {
      mods.damageMultiplier *= (1 - coverReduction);
      mods.source.push(`cover(${Math.round(coverReduction * 100)}%)`);
    }

    // Flanking (POS-02)
    const flankBonus = this.getFlankingBonus(
      attacker.x, attacker.y, attacker.angle || 0,
      target.x, target.y, target.angle || 0
    );
    if (flankBonus > 0) {
      mods.damageMultiplier *= (1 + flankBonus);
      mods.source.push(flankBonus >= this.defaults.rearAttackBonus ? 'rear' : 'flank');
    }

    // Zone control (POS-03)
    const zoneEffects = this.applyZoneControlEffects(zoneId, target.x, target.y, target);
    if (zoneEffects.damagePerTick > 0) {
      // Damage over time handled separately
      mods.source.push(`zone(${zoneEffects.damagePerTick}/tick)`);
    }
    if (zoneEffects.defenseMod !== 0) {
      mods.defenseMultiplier *= (1 + zoneEffects.defenseMod);
      mods.source.push('zoneDef');
    }

    // Formation (POS-05)
    const formation = this.getFormationBonus(target.id, target.x, target.y, [], true);
    if (formation.defenseBonus > 0) {
      mods.defenseMultiplier *= (1 + formation.defenseBonus);
      mods.source.push(`formation(${formation.adjacentAllies})`);
    }

    // Height advantage (POS-04)
    const heightAdv = this.getHeightAdvantage(attacker.zoneTier || 1, target.zoneTier || 1);
    if (heightAdv > 0) {
      mods.damageMultiplier *= (1 + heightAdv);
      mods.source.push('height');
    }

    return mods;
  },

  // Serialize for save
  serialize: function() {
    return {
      coverData: this.coverData,
      zoneControls: this.zoneControls
    };
  },

  // Deserialize from save
  deserialize: function(data) {
    if (data) {
      this.coverData = data.coverData || {};
      this.zoneControls = data.zoneControls || {};
    }
  }
};

// Export for Node.js
if (typeof module !== 'undefined' && module.exports) {
  module.exports = PositioningSystem;
} else if (typeof window !== 'undefined') {
  window.PositioningSystem = PositioningSystem;
}