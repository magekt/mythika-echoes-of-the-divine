// MapGenerator — procedural dungeon maps, boss arenas, and zone map features
// Provides: procedural generation, interactive elements, and minimap helpers

const MapGenerator = {
  // Seed-based RNG for deterministic maps
  _seed: 1,

  setSeed: function(seed) {
    this._seed = seed || 1;
  },

  // Simple LCG for procedural generation
  _rand: function() {
    this._seed = (this._seed * 1664525 + 1013904223) & 0x7fffffff;
    return this._seed / 0x7fffffff;
  },

  // MAP-01: Procedural dungeon map generator (rooms + corridors)
  generateDungeon: function(width, height, roomCount, seed) {
    if (seed !== undefined) this.setSeed(seed);
    const w = width || 20;
    const h = height || 15;
    const numRooms = roomCount || 5;

    // Initialize with all walls
    const map = [];
    for (let y = 0; y < h; y++) {
      map[y] = [];
      for (let x = 0; x < w; x++) {
        map[y][x] = (x === 0 || x === w-1 || y === 0 || y === h-1) ? 1 : 0;
      }
    }

    // Place rooms randomly
    const rooms = [];
    for (let i = 0; i < numRooms; i++) {
      const roomW = 3 + Math.floor(this._rand() * 4); // 3-6
      const roomH = 3 + Math.floor(this._rand() * 3); // 3-5
      const roomX = 1 + Math.floor(this._rand() * (w - roomW - 2));
      const roomY = 1 + Math.floor(this._rand() * (h - roomH - 2));

      rooms.push({ x: roomX, y: roomY, w: roomW, h: roomH });

      // Carve room
      for (let ry = roomY; ry < roomY + roomH; ry++) {
        for (let rx = roomX; rx < roomX + roomW; rx++) {
          if (ry >= 1 && ry < h-1 && rx >= 1 && rx < w-1) {
            map[ry][rx] = 0;
          }
        }
      }
    }

    // Connect rooms with corridors (L-shaped)
    for (let i = 1; i < rooms.length; i++) {
      const a = rooms[i-1];
      const b = rooms[i];
      const ax = a.x + Math.floor(a.w / 2);
      const ay = a.y + Math.floor(a.h / 2);
      const bx = b.x + Math.floor(b.w / 2);
      const by = b.y + Math.floor(b.h / 2);

      // Horizontal corridor
      if (this._rand() < 0.5) {
        for (let x = Math.min(ax, bx); x <= Math.max(ax, bx); x++) {
          if (ay >= 1 && ay < h-1) map[ay][x] = 0;
        }
        // Vertical corridor
        for (let y = Math.min(ay, by); y <= Math.max(ay, by); y++) {
          if (bx >= 1 && bx < w-1) map[y][bx] = 0;
        }
      } else {
        // Vertical first, then horizontal
        for (let y = Math.min(ay, by); y <= Math.max(ay, by); y++) {
          if (ax >= 1 && ax < w-1) map[y][ax] = 0;
        }
        for (let x = Math.min(ax, bx); x <= Math.max(ax, bx); x++) {
          if (by >= 1 && by < h-1) map[by][x] = 0;
        }
      }
    }

    // Add a central pillar for interest
    const cx = Math.floor(w / 2);
    const cy = Math.floor(h / 2);
    if (cx > 2 && cx < w-2 && cy > 2 && cy < h-2) {
      map[cy][cx] = 1;
    }

    return { map: map, rooms: rooms };
  },

  // MAP-02: Boss arena maps
  generateBossArena: function(zoneId) {
    // Custom arena per zone with strategic pillars and chokepoints
    const arenas = {
      aryavarta: [
        [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
        [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
        [1,0,0,0,1,1,0,0,0,0,0,0,0,0,0,1,1,0,0,1],
        [1,0,0,0,1,1,0,0,0,0,0,0,0,0,0,1,1,0,0,1],
        [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
        [1,0,0,0,0,0,0,1,1,1,1,1,1,0,0,0,0,0,0,1],
        [1,0,0,0,0,0,0,1,0,0,0,0,1,0,0,0,0,0,0,1],
        [1,0,0,0,0,0,0,1,0,0,0,0,1,0,0,0,0,0,0,1],
        [1,0,0,0,0,0,0,1,1,1,1,1,1,0,0,0,0,0,0,1],
        [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
        [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
        [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
        [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
        [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
        [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
        [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]
      ],
      dandaka: [
        [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
        [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
        [1,0,1,0,0,0,0,0,1,1,1,1,0,0,0,0,0,1,0,1],
        [1,0,1,0,0,0,0,0,1,0,0,1,0,0,0,0,0,1,0,1],
        [1,0,1,0,0,0,0,0,1,0,0,1,0,0,0,0,0,1,0,1],
        [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
        [1,0,0,0,0,0,0,1,0,0,0,0,1,0,0,0,0,0,0,1],
        [1,0,0,0,0,0,0,1,0,0,0,0,1,0,0,0,0,0,0,1],
        [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
        [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
        [1,0,0,0,0,0,0,1,0,0,0,0,1,0,0,0,0,0,0,1],
        [1,0,0,0,0,0,0,1,0,0,0,0,1,0,0,0,0,0,0,1],
        [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
        [1,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,1],
        [1,0,1,0,0,0,0,0,1,0,0,1,0,0,0,0,0,1,0,1],
        [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]
      ],
      meru: [
        [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
        [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
        [1,0,0,0,1,1,1,0,0,0,0,0,0,1,1,1,0,0,0,1],
        [1,0,0,0,1,0,1,0,0,0,0,0,0,1,0,1,0,0,0,1],
        [1,0,0,0,1,0,1,0,0,0,0,0,0,1,0,1,0,0,0,1],
        [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
        [1,0,0,0,0,0,0,0,1,0,0,1,0,0,0,0,0,0,0,1],
        [1,0,0,0,0,0,0,0,1,0,0,1,0,0,0,0,0,0,0,1],
        [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
        [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
        [1,0,0,0,0,0,0,0,1,0,0,1,0,0,0,0,0,0,0,1],
        [1,0,0,0,0,0,0,0,1,0,0,1,0,0,0,0,0,0,0,1],
        [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
        [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
        [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
        [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]
      ],
      patala: [
        [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
        [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
        [1,0,1,1,1,0,0,0,1,1,1,1,0,0,0,1,1,1,0,1],
        [1,0,1,0,1,0,0,0,1,0,0,1,0,0,0,1,0,1,0,1],
        [1,0,1,0,1,0,0,0,0,0,0,0,0,0,0,0,0,1,0,1],
        [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
        [1,0,0,0,0,0,0,1,0,0,0,0,1,0,0,0,0,0,0,1],
        [1,0,0,0,0,0,0,1,0,0,0,0,1,0,0,0,0,0,0,1],
        [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
        [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
        [1,0,0,0,0,0,0,1,0,0,0,0,1,0,0,0,0,0,0,1],
        [1,0,0,0,0,0,0,1,0,0,0,0,1,0,0,0,0,0,0,1],
        [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
        [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
        [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
        [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]
      ],
      svarga: [
        [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
        [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
        [1,0,1,0,0,1,1,0,0,0,0,0,0,1,1,0,0,1,0,1],
        [1,0,1,0,0,1,1,0,0,0,0,0,0,1,1,0,0,1,0,1],
        [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
        [1,0,0,0,0,0,0,1,0,0,0,0,1,0,0,0,0,0,0,1],
        [1,0,0,0,0,0,0,1,0,0,0,0,1,0,0,0,0,0,0,1],
        [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
        [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
        [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
        [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
        [1,0,0,0,0,0,0,1,0,0,0,0,1,0,0,0,0,0,0,1],
        [1,0,0,0,0,0,0,1,0,0,0,0,1,0,0,0,0,0,0,1],
        [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
        [1,0,1,0,0,1,1,0,0,0,0,0,0,1,1,0,0,1,0,1],
        [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]
      ],
      tapobhumi: [
        [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
        [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
        [1,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,1],
        [1,0,1,0,0,0,0,0,1,0,0,1,0,0,0,0,0,1,0,1],
        [1,0,0,0,0,0,0,0,1,0,0,1,0,0,0,0,0,0,0,1],
        [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
        [1,0,0,0,0,0,0,1,0,0,0,0,1,0,0,0,0,0,0,1],
        [1,0,0,0,0,0,0,1,0,0,0,0,1,0,0,0,0,0,0,1],
        [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
        [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
        [1,0,0,0,0,0,0,1,0,0,0,0,1,0,0,0,0,0,0,1],
        [1,0,0,0,0,0,0,1,0,0,0,0,1,0,0,0,0,0,0,1],
        [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
        [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
        [1,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,1],
        [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]
      ]
    };

    return arenas[zoneId] || arenas.aryavarta;
  },

  // MAP-03: Zone theme info
  getZoneTheme: function(zoneId) {
    const themes = {
      aryavarta: { name: 'Open Plains', floor: '#1a1a20', wall: '#e8a030', ceiling: '#0a0a1a' },
      dandaka: { name: 'Dense Forest', floor: '#0a0a10', wall: '#5a4030', ceiling: '#05050a' },
      meru: { name: 'Mountain Paths', floor: '#1a1a3a', wall: '#8080a0', ceiling: '#0a0a2a' },
      patala: { name: 'Underworld Depths', floor: '#1a0510', wall: '#802020', ceiling: '#05050a' },
      svarga: { name: 'Celestial Realm', floor: '#1a2040', wall: '#a0c0e0', ceiling: '#0a0a2a' },
      tapobhumi: { name: 'Burning Ground', floor: '#2a1030', wall: '#c83030', ceiling: '#1a050a' }
    };
    return themes[zoneId] || themes.aryavarta;
  },

  // MAP-04: Interactive map elements
  // elements[zoneId] = [{ x, y, type: 'door'|'destructible'|'teleporter', state, targetZone }]
  elements: {},

  addElement: function(zoneId, element) {
    if (!this.elements[zoneId]) this.elements[zoneId] = [];
    this.elements[zoneId].push(element);
    return element;
  },

  getElementAt: function(zoneId, x, y) {
    const elements = this.elements[zoneId] || [];
    return elements.find(e => e.x === Math.floor(x) && e.y === Math.floor(y)) || null;
  },

  // Destroy wall at position (destructible element)
  destroyWall: function(map, x, y) {
    const mapX = Math.floor(x);
    const mapY = Math.floor(y);
    if (map[mapY] && map[mapY][mapX] > 0) {
      map[mapY][mapX] = 0;
      return true;
    }
    return false;
  },

  // MAP-05: Minimap helpers
  getMinimapData: function(zoneId, map, explored, tileSize) {
    if (!map) return null;
    const mapW = map[0].length;
    const mapH = map.length;
    const data = [];

    for (let y = 0; y < mapH; y++) {
      for (let x = 0; x < mapW; x++) {
        const isWall = map[y][x] > 0;
        const isExplored = explored ? (explored[y * mapW + x] > 0) : true;
        data.push({
          x: x,
          y: y,
          isWall: isWall,
          isExplored: isExplored
        });
      }
    }

    return {
      map: data,
      mapW: mapW,
      mapH: mapH,
      tileSize: tileSize || 4
    };
  },

  // Render minimap to canvas
  renderMinimap: function(ctx, zoneId, map, explored, tileSize, offsetX, offsetY) {
    if (!map || !map.length) return;
    const mapW = map[0].length;
    const mapH = map.length;

    // Background
    ctx.fillStyle = 'rgba(10,10,26,0.8)';
    ctx.fillRect(offsetX - 2, offsetY - 2, mapW * tileSize + 4, mapH * tileSize + 4);

    for (let y = 0; y < mapH; y++) {
      for (let x = 0; x < mapW; x++) {
        const isExplored = explored ? (explored[y * mapW + x] > 0) : true;
        if (!isExplored) continue;

        if (map[y][x] > 0) {
          // Wall
          ctx.fillStyle = 'rgba(100,100,120,0.8)';
        } else {
          // Floor
          ctx.fillStyle = 'rgba(30,30,50,0.6)';
        }
        ctx.fillRect(
          offsetX + x * tileSize,
          offsetY + y * tileSize,
          tileSize,
          tileSize
        );
      }
    }

    // Border
    ctx.strokeStyle = 'rgba(232,160,48,0.4)';
    ctx.lineWidth = 1;
    ctx.strokeRect(offsetX - 1, offsetY - 1, mapW * tileSize + 2, mapH * tileSize + 2);
  },

  // Serialize for save
  serialize: function() {
    return {
      elements: this.elements
    };
  },

  // Deserialize from save
  deserialize: function(data) {
    if (data) {
      this.elements = data.elements || {};
    }
  }
};

// Export
if (typeof module !== 'undefined' && module.exports) {
  module.exports = MapGenerator;
} else if (typeof window !== 'undefined') {
  window.MapGenerator = MapGenerator;
}
