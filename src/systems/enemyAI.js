// EnemyAI — 3D-aware enemy behavior using LOS, cover, flanking, and positioning
// Works with TinyRayCaster LOS, PositioningSystem, and StealthSystem

const EnemyAI = {
  // Behavior tree node types
  NODE_TYPE: {
    SEQUENCE: 'sequence',
    SELECTOR: 'selector',
    ACTION: 'action',
    CONDITION: 'condition'
  },

  // AI states
  STATES: {
    IDLE: 'idle',
    PATROL: 'patrol',
    INVESTIGATE: 'investigate',
    CHASE: 'chase',
    ATTACK: 'attack',
    SEEK_COVER: 'seek_cover',
    FLANK: 'flank',
    RETREAT: 'retreat',
    USE_ABILITY: 'use_ability'
  },

  // Default AI config
  defaults: {
    patrolRadius: 3,
    detectionRadius: 8,
    chaseRadius: 12,
    attackRange: 1.5,
    rangedAttackRange: 6,
    flankDistance: 2,
    coverSearchRadius: 4,
    retreatThreshold: 0.2, // HP ratio
    investigationDuration: 3,
    coverDuration: 2,
    flankDuration: 3,
    updateInterval: 0.5 // seconds between AI updates
  },

  // Initialize AI for an enemy
  initEnemy: function(enemyId, enemyData) {
    if (!this._instances) this._instances = [];
    if (!this._instances.includes(enemyData)) this._instances.push(enemyData);
    if (!enemyData.ai) enemyData.ai = {};
    const ai = enemyData.ai;
    ai.state = ai.state || this.STATES.IDLE;
    ai.stateTimer = 0;
    ai.targetId = null;
    ai.lastKnownTargetPos = null;
    ai.patrolPoint = null;
    ai.coverPosition = null;
    ai.flankPosition = null;
    ai.lastAIUpdate = 0;
    ai.turnCount = 0;
    ai.lastArenaAttackTurn = 0;
    ai.desperateUsed = false;
    ai.renderX = enemyData.x || 0;
    ai.renderY = enemyData.y || 0;
    ai.memory = {
      lastSeenTarget: null,
      lastSeenTargetTime: 0,
      investigatedPositions: [],
      knownCoverPositions: [],
      lastAttackTime: 0
    };
    ai.behaviorTree = this.buildBehaviorTree(enemyData);
    ai.blackboard = {
      enemy: enemyData,
      combat: null,
      zoneId: null
    };
  },

  // Build behavior tree for enemy type
  buildBehaviorTree: function(enemyData) {
    const isRanged = enemyData.attackType === 'ranged' || 
                     (enemyData.abilities && enemyData.abilities.some(a => ENEMY_ABILITIES[a] && ENEMY_ABILITIES[a].intent === 'ranged'));
    const isBoss = enemyData.isBoss || false;

    if (isBoss) {
      return this.buildBossTree(enemyData);
    } else if (isRanged) {
      return this.buildRangedTree(enemyData);
    } else {
      return this.buildMeleeTree(enemyData);
    }
  },

  // Boss behavior tree - uses arena geometry, phases
  buildBossTree: function(enemyData) {
    return {
      type: this.NODE_TYPE.SELECTOR,
      children: [
        // Phase 1: Low HP -> desperate measures
        {
          type: this.NODE_TYPE.SEQUENCE,
          children: [
            { type: this.NODE_TYPE.CONDITION, check: 'hpBelowThreshold', params: { threshold: 0.3 } },
            { type: this.NODE_TYPE.SELECTOR, children: [
              { type: this.NODE_TYPE.SEQUENCE, children: [
                { type: this.NODE_TYPE.CONDITION, check: 'hasArenaGeometry', params: {} },
                { type: this.NODE_TYPE.ACTION, action: 'bossArenaAttack', params: {} }
              ]},
              { type: this.NODE_TYPE.ACTION, action: 'bossDesperateAttack', params: {} }
            ]}
          ]
        },
        // Phase 2: Use cover when available
        {
          type: this.NODE_TYPE.SEQUENCE,
          children: [
            { type: this.NODE_TYPE.CONDITION, check: 'underFire', params: {} },
            { type: this.NODE_TYPE.ACTION, action: 'seekCover', params: {} }
          ]
        },
        // Phase 3: Flank when player is in cover
        {
          type: this.NODE_TYPE.SEQUENCE,
          children: [
            { type: this.NODE_TYPE.CONDITION, check: 'targetInCover', params: {} },
            { type: this.NODE_TYPE.ACTION, action: 'flankTarget', params: {} }
          ]
        },
        // Phase 4: Group coordination
        {
          type: this.NODE_TYPE.SEQUENCE, children: [
            { type: this.NODE_TYPE.CONDITION, check: 'hasAllies', params: {} },
            { type: this.NODE_TYPE.ACTION, action: 'coordinateAttack', params: {} }
          ]
        },
        // Default: standard behavior
        { type: this.NODE_TYPE.ACTION, action: 'standardBehavior', params: {} }
      ]
    };
  },

  // Ranged enemy behavior tree
  buildRangedTree: function(enemyData) {
    return {
      type: this.NODE_TYPE.SELECTOR,
      children: [
        // Seek cover when under fire
        {
          type: this.NODE_TYPE.SEQUENCE,
          children: [
            { type: this.NODE_TYPE.CONDITION, check: 'underFire', params: {} },
            { type: this.NODE_TYPE.ACTION, action: 'seekCover', params: {} }
          ]
        },
        // Flank when target in cover
        {
          type: this.NODE_TYPE.SEQUENCE,
          children: [
            { type: this.NODE_TYPE.CONDITION, check: 'targetInCover', params: {} },
            { type: this.NODE_TYPE.ACTION, action: 'flankTarget', params: {} }
          ]
        },
        // Attack from cover
        {
          type: this.NODE_TYPE.SEQUENCE,
          children: [
            { type: this.NODE_TYPE.CONDITION, check: 'inCover', params: {} },
            { type: this.NODE_TYPE.ACTION, action: 'attackFromCover', params: {} }
          ]
        },
        // Move to cover
        {
          type: this.NODE_TYPE.SEQUENCE,
          children: [
            { type: this.NODE_TYPE.CONDITION, check: 'hasCover', params: {} },
            { type: this.NODE_TYPE.ACTION, action: 'moveToCover', params: {} }
          ]
        },
        // Standard ranged attack
        { type: this.NODE_TYPE.ACTION, action: 'rangedAttack', params: {} }
      ]
    };
  },

  // Melee enemy behavior tree
  buildMeleeTree: function(enemyData) {
    return {
      type: this.NODE_TYPE.SELECTOR,
      children: [
        // Flank when target in cover
        {
          type: this.NODE_TYPE.SEQUENCE,
          children: [
            { type: this.NODE_TYPE.CONDITION, check: 'targetInCover', params: {} },
            { type: this.NODE_TYPE.ACTION, action: 'flankTarget', params: {} }
          ]
        },
        // Chase if target visible but out of range
        {
          type: this.NODE_TYPE.SEQUENCE,
          children: [
            { type: this.NODE_TYPE.CONDITION, check: 'targetVisible', params: {} },
            { type: this.NODE_TYPE.CONDITION, check: 'outOfRange', params: {} },
            { type: this.NODE_TYPE.ACTION, action: 'chaseTarget', params: {} }
          ]
        },
        // Attack if in range
        {
          type: this.NODE_TYPE.SEQUENCE,
          children: [
            { type: this.NODE_TYPE.CONDITION, check: 'inRange', params: {} },
            { type: this.NODE_TYPE.ACTION, action: 'meleeAttack', params: {} }
          ]
        },
        // Investigate last known position
        {
          type: this.NODE_TYPE.SEQUENCE,
          children: [
            { type: this.NODE_TYPE.CONDITION, check: 'hasLastKnownPos', params: {} },
            { type: this.NODE_TYPE.ACTION, action: 'investigate', params: {} }
          ]
        },
        // Patrol
        { type: this.NODE_TYPE.ACTION, action: 'patrol', params: {} }
      ]
    };
  },

  // Execute behavior tree
  executeTree: function(tree, blackboard, dt) {
    return this.executeNode(tree, blackboard, dt);
  },

  executeNode: function(node, blackboard, dt) {
    switch (node.type) {
      case this.NODE_TYPE.SEQUENCE:
        for (const child of node.children) {
          const result = this.executeNode(child, blackboard, dt);
          if (result !== 'success') return result;
        }
        return 'success';

      case this.NODE_TYPE.SELECTOR:
        for (const child of node.children) {
          const result = this.executeNode(child, blackboard, dt);
          if (result === 'success' || result === 'running') return result;
        }
        return 'failure';

      case this.NODE_TYPE.CONDITION:
        return this.checkCondition(node.check, node.params, blackboard) ? 'success' : 'failure';

      case this.NODE_TYPE.ACTION:
        return this.executeAction(node.action, node.params, blackboard, dt);

      default:
        return 'failure';
    }
  },

  // Condition checks
  checkCondition: function(check, params, blackboard) {
    const enemy = blackboard.enemy;
    const combat = blackboard.combat;
    const zoneId = blackboard.zoneId;

    switch (check) {
      case 'hpBelowThreshold':
        return enemy.hp / enemy.maxHp <= (params.threshold || 0.3);

      case 'hasArenaGeometry':
        return typeof Rasterizer !== 'undefined' && Rasterizer.raycaster && Rasterizer.raycaster.map;

      case 'underFire':
        // Check if enemy was attacked recently
        return enemy.ai && enemy.ai.memory && 
               (Date.now() - enemy.ai.memory.lastAttackTime) < 2000;

      case 'targetInCover':
        const target = combat && combat.heroes ? combat.heroes[0] : null;
        if (!target || typeof PositioningSystem === 'undefined') return false;
        const cover = PositioningSystem.getCoverAt(zoneId, target.x, target.y);
        return cover.type !== 'none';

      case 'hasAllies':
        // Check if other living enemies exist
        return combat && combat.enemies && combat.enemies.filter(e => e.hp > 0 && e !== enemy).length > 0;

      case 'inCover':
        if (!enemy || typeof PositioningSystem === 'undefined') return false;
        const eCover = PositioningSystem.getCoverAt(zoneId, enemy.x, enemy.y);
        return eCover.type !== 'none';

      case 'hasCover':
        if (!enemy || typeof PositioningSystem === 'undefined') return false;
        // Check for nearby cover
        const nearbyCover = this.findNearbyCover(enemy, zoneId);
        return nearbyCover !== null;

      case 'targetVisible':
        {
          const t = combat && combat.heroes ? combat.heroes[0] : null;
          if (!t || typeof Rasterizer === 'undefined') return false;
          return Rasterizer.hasLineOfSight(enemy.x, enemy.y, t.x, t.y);
        }

      case 'outOfRange':
        {
          const target = combat && combat.heroes ? combat.heroes[0] : null;
          if (!target) return true;
          const dist = Math.sqrt((target.x - enemy.x)**2 + (target.y - enemy.y)**2);
          return dist > (enemy.attackRange || 1.5);
        }

      case 'inRange':
        {
          const t2 = combat && combat.heroes ? combat.heroes[0] : null;
          if (!t2) return false;
          const d = Math.sqrt((t2.x - enemy.x)**2 + (t2.y - enemy.y)**2);
          return d <= (enemy.attackRange || 1.5);
        }

      case 'hasLastKnownPos':
        return enemy.ai && enemy.ai.memory && enemy.ai.memory.lastKnownTargetPos !== null;

      case 'inRangedRange':
        {
          const t3 = combat && combat.heroes ? combat.heroes[0] : null;
          if (!t3) return false;
          const d3 = Math.sqrt((t3.x - enemy.x)**2 + (t3.y - enemy.y)**2);
          return d3 <= (enemy.rangedAttackRange || 6);
        }

      case 'hasRangedAbility':
        return enemy.abilities && enemy.abilities.some(a => {
          const ab = ENEMY_ABILITIES[a];
          return ab && ab.intent === 'ranged';
        });

      default:
        return false;
    }
  },

  // Action executions
  executeAction: function(action, params, blackboard, dt) {
    const enemy = blackboard.enemy;
    const combat = blackboard.combat;
    const zoneId = blackboard.zoneId;

    if (!enemy.ai) this.initEnemy(enemy.id, enemy);

    switch (action) {
      case 'standardBehavior':
        return this.standardBehavior(enemy, combat, zoneId, dt);

      case 'patrol':
        return this.patrol(enemy, zoneId, dt);

      case 'investigate':
        return this.investigate(enemy, zoneId, dt);

      case 'chaseTarget':
        return this.chaseTarget(enemy, combat, zoneId, dt);

      case 'meleeAttack':
        return this.meleeAttack(enemy, combat, zoneId);

      case 'rangedAttack':
        return this.rangedAttack(enemy, combat, zoneId);

      case 'seekCover':
        return this.seekCover(enemy, zoneId, dt);

      case 'moveToCover':
        return this.moveToCover(enemy, zoneId, dt);

      case 'attackFromCover':
        return this.attackFromCover(enemy, combat, zoneId);

      case 'flankTarget':
        return this.flankTarget(enemy, combat, zoneId, dt);

      case 'coordinateAttack':
        return this.coordinateAttack(enemy, combat, zoneId);

      case 'bossArenaAttack':
        return this.bossArenaAttack(enemy, combat, zoneId);

      case 'bossDesperateAttack':
        return this.bossDesperateAttack(enemy, combat, zoneId);

      case 'investigate':
        return this.investigate(enemy, zoneId, dt);

      default:
        return 'failure';
    }
  },

  // Standard behavior: patrol -> detect -> chase/attack
  standardBehavior: function(enemy, combat, zoneId, dt) {
    if (!enemy.ai) this.initEnemy(enemy.id, enemy);
    enemy.ai.stateTimer += dt;
    enemy.ai.lastAIUpdate += dt;

    // Update memory
    this.updateMemory(enemy, combat);

    // Run behavior tree
    if (enemy.ai.behaviorTree) {
      enemy.ai.blackboard.enemy = enemy;
      enemy.ai.blackboard.combat = combat;
      enemy.ai.blackboard.zoneId = zoneId;
      this.executeTree(enemy.ai.behaviorTree, enemy.ai.blackboard, dt);
    }

    return 'running';
  },

  // Update enemy memory
  updateMemory: function(enemy, combat) {
    if (!enemy.ai || !enemy.ai.memory) return;

    const target = combat && combat.heroes ? combat.heroes[0] : null;
    if (target && typeof Rasterizer !== 'undefined' && Rasterizer.hasLineOfSight(enemy.x, enemy.y, target.x, target.y)) {
      enemy.ai.memory.lastSeenTarget = { x: target.x, y: target.y };
      enemy.ai.memory.lastSeenTargetTime = Date.now();
    }
  },

  // Patrol behavior
  patrol: function(enemy, zoneId, dt) {
    if (!enemy.ai.patrolPoint) {
      // Pick random patrol point
      const map = Rasterizer && Rasterizer.raycaster ? Rasterizer.raycaster.map : null;
      if (map) {
        const emptyCells = [];
        for (let y = 0; y < map.length; y++) {
          for (let x = 0; x < map[0].length; x++) {
            if (map[y][x] === 0) emptyCells.push({ x, y });
          }
        }
        if (emptyCells.length > 0) {
          const p = emptyCells[Math.floor(Math.random() * emptyCells.length)];
          enemy.ai.patrolPoint = { x: p.x + 0.5, y: p.y + 0.5 };
        }
      }
    }

    if (enemy.ai.patrolPoint) {
      const dx = enemy.ai.patrolPoint.x - enemy.x;
      const dy = enemy.ai.patrolPoint.y - enemy.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      
      if (dist < 0.5) {
        enemy.ai.patrolPoint = null; // Reached, pick new
      } else {
        // Move toward patrol point
        const speed = (enemy.speed || 2) * dt;
        enemy.x += (dx / dist) * speed;
        enemy.y += (dy / dist) * speed;
      }
    }
    return 'running';
  },

  // Investigate last known position
  investigate: function(enemy, zoneId, dt) {
    if (!enemy.ai.memory.lastKnownTargetPos) return 'failure';

    const target = enemy.ai.memory.lastKnownTargetPos;
    const dx = target.x - enemy.x;
    const dy = target.y - enemy.y;
    const dist = Math.sqrt(dx * dx + dy * dy);

    if (dist < 0.5) {
      // Reached investigation point, clear memory
      enemy.ai.memory.lastKnownTargetPos = null;
      return 'success';
    }

    // Move toward last known position
    const speed = (enemy.speed || 2) * dt;
    enemy.x += (dx / dist) * speed;
    enemy.y += (dy / dist) * speed;

    return 'running';
  },

  // Chase target
  chaseTarget: function(enemy, combat, zoneId, dt) {
    const target = combat && combat.heroes ? combat.heroes[0] : null;
    if (!target) return 'failure';

    // Check LOS
    if (typeof Rasterizer !== 'undefined' && Rasterizer.hasLineOfSight(enemy.x, enemy.y, target.x, target.y)) {
      enemy.ai.memory.lastKnownTargetPos = { x: target.x, y: target.y };
      enemy.ai.memory.lastSeenTargetTime = Date.now();
    }

    const dx = target.x - enemy.x;
    const dy = target.y - enemy.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    const attackRange = enemy.attackRange || 1.5;

    if (dist <= attackRange) {
      return 'success'; // In range, let attack action handle
    }

    // Move toward target, avoiding walls
    const speed = (enemy.speed || 2) * dt;
    const newX = enemy.x + (dx / dist) * speed;
    const newY = enemy.y + (dy / dist) * speed;

    // Check if new position is walkable
    if (this.isWalkable(newX, newY, zoneId)) {
      enemy.x = newX;
      enemy.y = newY;
    } else {
      // Try to pathfind around obstacle
      this.pathfindAround(enemy, target, zoneId, dt);
    }

    return 'running';
  },

  // Melee attack
  meleeAttack: function(enemy, combat, zoneId) {
    const target = combat && combat.heroes ? combat.heroes[0] : null;
    if (!target) return 'failure';

    // Check for flanking bonus
    if (typeof PositioningSystem !== 'undefined') {
      const flankBonus = PositioningSystem.getFlankingBonus(enemy.x, enemy.y, enemy.angle || 0, target.x, target.y, target.angle || 0);
      if (flankBonus > 0) {
        enemy.ai.memory.lastAttackTime = Date.now();
        // Apply flanking damage bonus through combat system
        enemy.flankBonus = flankBonus;
      }
    }

    enemy.ai.memory.lastAttackTime = Date.now();
    return 'success'; // Combat system handles actual attack
  },

  // Ranged attack
  rangedAttack: function(enemy, combat, zoneId) {
    const target = combat && combat.heroes ? combat.heroes[0] : null;
    if (!target) return 'failure';

    // Check LOS
    if (typeof Rasterizer !== 'undefined' && !Rasterizer.hasLineOfSight(enemy.x, enemy.y, target.x, target.y)) {
      return 'failure'; // Can't shoot through walls
    }

    enemy.ai.memory.lastAttackTime = Date.now();
    return 'success';
  },

  // Seek cover
  seekCover: function(enemy, zoneId, dt) {
    const cover = this.findNearbyCover(enemy, zoneId);
    if (!cover) return 'failure';

    enemy.ai.coverPosition = cover;
    const dx = cover.x - enemy.x;
    const dy = cover.y - enemy.y;
    const dist = Math.sqrt(dx * dx + dy * dy);

    if (dist < 0.5) {
      return 'success';
    }

    const speed = (enemy.speed || 2) * dt;
    enemy.x += (dx / dist) * speed;
    enemy.y += (dy / dist) * speed;

    return 'running';
  },

  // Move to specific cover
  moveToCover: function(enemy, zoneId, dt) {
    return this.seekCover(enemy, zoneId, dt);
  },

  // Attack from cover
  attackFromCover: function(enemy, combat, zoneId) {
    // Peek out, shoot, duck back
    // This is handled by combat system with cover bonuses
    return this.rangedAttack(enemy, combat, zoneId);
  },

  // Flank target
  flankTarget: function(enemy, combat, zoneId, dt) {
    const target = combat && combat.heroes ? combat.heroes[0] : null;
    if (!target) return 'failure';

    // Calculate flank position (behind target)
    if (!enemy.ai.flankPosition) {
      const angle = target.angle || 0;
      const flankDist = 2;
      enemy.ai.flankPosition = {
        x: target.x - Math.cos(angle) * flankDist,
        y: target.y - Math.sin(angle) * flankDist
      };
    }

    const dx = enemy.ai.flankPosition.x - enemy.x;
    const dy = enemy.ai.flankPosition.y - enemy.y;
    const dist = Math.sqrt(dx * dx + dy * dy);

    if (dist < 0.5) {
      enemy.ai.flankPosition = null;
      return 'success'; // In flank position
    }

    const speed = (enemy.speed || 2) * dt * 1.2; // Faster when flanking
    const newX = enemy.x + (dx / dist) * speed;
    const newY = enemy.y + (dy / dist) * speed;

    if (this.isWalkable(newX, newY, zoneId)) {
      enemy.x = newX;
      enemy.y = newY;
    }

    return 'running';
  },

  // Coordinate with allies
  coordinateAttack: function(enemy, combat, zoneId) {
    // Signal allies to attack from different angles
    if (combat && combat.enemies) {
      for (const ally of combat.enemies) {
        if (ally !== enemy && ally.hp > 0 && ally.ai) {
          ally.ai.state = this.STATES.FLANK;
        }
      }
    }
    return 'success';
  },

  // Boss arena attack — uses arena geometry (AI-03)
  bossArenaAttack: function(enemy, combat, zoneId) {
    const target = combat && combat.heroes ? combat.heroes.find(h => h.hp > 0) : null;
    if (!target) return 'failure';

    // Rate limit: max once per 3 AI turns
    const currentTurn = enemy.ai && enemy.ai.lastArenaAttackTurn !== undefined ? enemy.ai.lastArenaAttackTurn : 0;
    if (enemy.ai && enemy.ai.turnCount !== undefined && enemy.ai.turnCount - currentTurn < 3) {
      return 'failure';
    }

    // Check for nearby cover/pillar to use for LOS break
    if (typeof Rasterizer !== 'undefined' && Rasterizer.hasLineOfSight) {
      const hasLOS = Rasterizer.hasLineOfSight(enemy.x, enemy.y, target.x, target.y);
      if (!hasLOS) {
        // No LOS: use arena pillar to reposition
        const pillar = this.findArenaPillar(enemy, zoneId);
        if (pillar) {
          enemy.x = pillar.x;
          enemy.y = pillar.y;
        }
      }
    }

    // Trigger arena-based AoE zone (if PositioningSystem available)
    if (typeof PositioningSystem !== 'undefined' && PositioningSystem.createZoneControl) {
      PositioningSystem.createZoneControl(
        zoneId,
        target.x, target.y,
        2, // radius
        'boss_aoe',
        enemy.id,
        4, // duration
        { damagePerTick: 8, slow: 0.5 }
      );
    }

    // Direct damage to hero (1.5x base attack)
    if (typeof Combat !== 'undefined' && Combat.performEnemyAbility) {
      Combat.performEnemyAbility(enemy, target, { name: 'arena_attack', dmg: 1.5 });
    }
    if (enemy.ai) enemy.ai.lastArenaAttackTurn = enemy.ai.turnCount !== undefined ? enemy.ai.turnCount : 0;

    return 'success';
  },

  // Boss desperate attack — high-damage attack when low HP (AI-03)
  bossDesperateAttack: function(enemy, combat, zoneId) {
    const target = combat && combat.heroes ? combat.heroes.find(h => h.hp > 0) : null;
    if (!target) return 'failure';

    // Once per battle — skip if already used
    if (enemy.ai && enemy.ai.desperateUsed) return 'failure';

    // Desperate: full-power attack with bonus damage, ignore cover reduction
    if (enemy.ai) enemy.ai.memory.lastAttackTime = Date.now();

    // Also trigger a desperate AoE burst
    if (typeof PositioningSystem !== 'undefined' && PositioningSystem.createZoneControl) {
      PositioningSystem.createZoneControl(
        zoneId,
        target.x, target.y,
        3, // radius
        'desperate_aoe',
        enemy.id,
        2, // short duration
        { damagePerTick: 15 }
      );
    }

    // Direct damage to hero (2.0x base attack, ignores cover)
    if (typeof Combat !== 'undefined' && Combat.performEnemyAbility) {
      Combat.performEnemyAbility(enemy, target, { name: 'desperate_attack', dmg: 2.0 });
    }

    // Mark desperate as used for this battle
    if (enemy.ai) enemy.ai.desperateUsed = true;

    return 'success';
  },

  // Find a nearby arena pillar (wall cell adjacent to empty space)
  findArenaPillar: function(enemy, zoneId) {
    if (typeof Rasterizer === 'undefined' || !Rasterizer.raycaster || !Rasterizer.raycaster.map) return null;
    const map = Rasterizer.raycaster.map;
    const mapW = map[0].length;
    const mapH = map.length;
    const ex = Math.floor(enemy.x);
    const ey = Math.floor(enemy.y);

    for (let r = 1; r <= 4; r++) {
      for (let dy = -r; dy <= r; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          const nx = ex + dx;
          const ny = ey + dy;
          if (nx >= 0 && nx < mapW && ny >= 0 && ny < mapH) {
            if (map[ny][nx] === 1) { // wall/pillar
              return { x: nx + 0.5, y: ny + 0.5 };
            }
          }
        }
      }
    }
    return null;
  },

  // Find nearby cover position
  findNearbyCover: function(enemy, zoneId) {
    if (typeof PositioningSystem === 'undefined' || !enemy) return null;

    const map = Rasterizer && Rasterizer.raycaster ? Rasterizer.raycaster.map : null;
    if (!map) return null;

    const mapW = map[0].length;
    const mapH = map.length;
    const searchRadius = this.defaults.coverSearchRadius;
    const ex = Math.floor(enemy.x);
    const ey = Math.floor(enemy.y);

    let bestCover = null;
    let bestDist = Infinity;

    for (let y = Math.max(0, ey - searchRadius); y <= Math.min(mapH - 1, ey + searchRadius); y++) {
      for (let x = Math.max(0, ex - searchRadius); x <= Math.min(mapW - 1, ex + searchRadius); x++) {
        if (map[y][x] === 0) { // Empty cell
          const cover = PositioningSystem.getCoverAt(zoneId, x, y);
          if (cover.type !== 'none') {
            const dist = Math.sqrt((x - enemy.x)**2 + (y - enemy.y)**2);
            if (dist < bestDist) {
              bestDist = dist;
              bestCover = { x: x + 0.5, y: y + 0.5, coverType: cover.type };
            }
          }
        }
      }
    }

    return bestCover;
  },

  // Check if position is walkable
  isWalkable: function(x, y, zoneId) {
    const map = Rasterizer && Rasterizer.raycaster ? Rasterizer.raycaster.map : null;
    if (!map) return true;

    const mapX = Math.floor(x);
    const mapY = Math.floor(y);
    return mapX >= 0 && mapX < map[0].length && 
           mapY >= 0 && mapY < map.length && 
           map[mapY][mapX] === 0;
  },

  // Simple pathfinding around obstacles
  pathfindAround: function(enemy, target, zoneId, dt) {
    // Try 4 directions
    const directions = [
      { dx: 1, dy: 0 }, { dx: -1, dy: 0 },
      { dx: 0, dy: 1 }, { dx: 0, dy: -1 }
    ];

    for (const dir of directions) {
      const newX = enemy.x + dir.dx * 0.5;
      const newY = enemy.y + dir.dy * 0.5;
      if (this.isWalkable(newX, newY, zoneId)) {
        enemy.x = newX;
        enemy.y = newY;
        return;
      }
    }
  },

  // Morale check - flee when low HP
  checkMorale: function(enemy) {
    if (!enemy) return false;
    const hpRatio = enemy.hp / enemy.maxHp;
    return hpRatio < this.defaults.retreatThreshold && !enemy.isBoss;
  },

  // Update AI for all enemies in combat
  updateAll: function(combat, zoneId, dt) {
    if (!combat || !combat.enemies) return;

    for (const enemy of combat.enemies) {
      if (enemy.hp <= 0) continue;

      if (!enemy.ai) this.initEnemy(enemy.id, enemy);

      // Increment turn counter for rate limiting
      enemy.ai.turnCount = (enemy.ai.turnCount || 0) + 1;

      // Check morale
      if (this.checkMorale(enemy)) {
        enemy.ai.state = this.STATES.RETREAT;
        // Flee to nearest map edge
        this.flee(enemy, zoneId, dt);
        continue;
      }

      // Run standard behavior
      this.standardBehavior(enemy, combat, zoneId, dt);
    }
  },

  // Flee to map edge
  flee: function(enemy, zoneId, dt) {
    const map = Rasterizer && Rasterizer.raycaster ? Rasterizer.raycaster.map : null;
    if (!map) return;

    // Find nearest edge
    const mapW = map[0].length;
    const mapH = map.length;
    const edges = [
      { x: 1, y: enemy.y },
      { x: mapW - 2, y: enemy.y },
      { x: enemy.x, y: 1 },
      { x: enemy.x, y: mapH - 2 }
    ];

    let nearest = edges[0];
    let minDist = Infinity;
    for (const edge of edges) {
      const dist = Math.sqrt((edge.x - enemy.x)**2 + (edge.y - enemy.y)**2);
      if (dist < minDist) {
        minDist = dist;
        nearest = edge;
      }
    }

    const dx = nearest.x - enemy.x;
    const dy = nearest.y - enemy.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    const speed = (enemy.speed || 2) * dt * 1.5; // Flee faster

enemy.x += (dx / dist) * speed;
  enemy.y += (dy / dist) * speed;
  }
};

// Serialize for save
EnemyAI.serialize = function() {
  const data = {};
  for (const enemy of this._instances || []) {
    if (enemy.ai) {
      data[enemy.id] = {
        state: enemy.ai.state,
        targetId: enemy.ai.targetId,
        lastKnownTargetPos: enemy.ai.lastKnownTargetPos,
        desperateUsed: enemy.ai.desperateUsed
      };
    }
  }
  return data;
};

EnemyAI.deserialize = function(data) {
  if (!data) return;
  for (const enemy of this._instances || []) {
    const saved = data[enemy.id];
    if (saved && enemy.ai) {
      enemy.ai.state = saved.state || enemy.ai.state;
      enemy.ai.targetId = saved.targetId;
      enemy.ai.lastKnownTargetPos = saved.lastKnownTargetPos;
      enemy.ai.desperateUsed = saved.desperateUsed !== undefined ? saved.desperateUsed : false;
    }
  }
};

// Export for Node.js
if (typeof module !== 'undefined' && module.exports) {
  module.exports = EnemyAI;
} else if (typeof window !== 'undefined') {
  window.EnemyAI = EnemyAI;
}