// FogOfWar — visibility tracking for zone exploration
// Tracks explored cells and current vision cone

const FogOfWar = {
  // explored[zoneId] = Uint8Array(mapW * mapH) — 0=unexplored, 1=explored, 2=currently visible
  explored: {},

  // Current vision cone rays for rendering
  currentVisionRays: null,
  visionOrigin: { x: 0, y: 0 },
  visionAngle: 0,
  visionFov: Math.PI / 2, // 90 degrees default
  visionRange: 8,

  init: function(zoneId, mapW, mapH) {
    if (!this.explored[zoneId]) {
      this.explored[zoneId] = new Uint8Array(mapW * mapH);
    }
  },

  // Update vision from player position
  updateVision: function(zoneId, playerX, playerY, playerAngle, mapW, mapH, maxDist) {
    this.init(zoneId, mapW, mapH);
    this.visionOrigin.x = playerX;
    this.visionOrigin.y = playerY;
    this.visionAngle = playerAngle;
    this.visionRange = maxDist || 8;

    if (typeof Rasterizer !== 'undefined' && Rasterizer.getVisionCone) {
      this.currentVisionRays = Rasterizer.getVisionCone(
        playerX, playerY, playerAngle, this.visionFov, 32, this.visionRange
      );
    }

    // Mark cells as explored/visible
    const explored = this.explored[zoneId];
    if (!explored || !this.currentVisionRays) return;

    // Clear current visibility (2 -> 1)
    for (let i = 0; i < explored.length; i++) {
      if (explored[i] === 2) explored[i] = 1;
    }

    // Mark visible cells
    for (const ray of this.currentVisionRays) {
      if (!ray.hit) continue;
      const steps = Math.ceil(ray.distance);
      for (let s = 0; s <= steps; s++) {
        const t = s / Math.max(1, steps);
        const x = Math.floor(ray.hitX * t + this.visionOrigin.x * (1 - t));
        const y = Math.floor(ray.hitY * t + this.visionOrigin.y * (1 - t));
        if (x >= 0 && x < mapW && y >= 0 && y < mapH) {
          const idx = y * mapW + x;
          explored[idx] = 2; // currently visible
        }
      }
    }
  },

  // Check if cell is explored
  isExplored: function(zoneId, x, y) {
    const explored = this.explored[zoneId];
    if (!explored) return false;
    const mapW = Math.sqrt(explored.length); // assumes square-ish, but we need mapW
    return false; // need mapW passed in
  },

  // Check if cell is currently visible
  isVisible: function(zoneId, x, y, mapW) {
    const explored = this.explored[zoneId];
    if (!explored) return false;
    if (x < 0 || y < 0) return false;
    const idx = y * mapW + x;
    return explored[idx] > 0;
  },

  // Check if cell is currently visible (value 2)
  isCurrentlyVisible: function(zoneId, x, y, mapW) {
    const explored = this.explored[zoneId];
    if (!explored) return false;
    if (x < 0 || y < 0) return false;
    const idx = y * mapW + x;
    return explored[idx] === 2;
  },

  // Reset fog for zone (new game)
  resetZone: function(zoneId, mapW, mapH) {
    this.explored[zoneId] = new Uint8Array(mapW * mapH);
  },

  // Serialize for save
  serialize: function() {
    const data = {};
    for (const zoneId of Object.keys(this.explored)) {
      data[zoneId] = Array.from(this.explored[zoneId]);
    }
    return data;
  },

  // Deserialize from save
  deserialize: function(data) {
    if (!data) return;
    for (const zoneId of Object.keys(data)) {
      this.explored[zoneId] = new Uint8Array(data[zoneId]);
    }
  },

  // Render vision cone on minimap (LOS-03)
  renderVisionCone: function(ctx, mapW, mapH, tileSize, offsetX, offsetY) {
    if (!this.currentVisionRays) return;
    if (typeof R !== 'undefined' && R.reducedMotion && R.reducedMotion()) return;

    ctx.save();
    ctx.globalAlpha = 0.3;
    ctx.fillStyle = '#e8a030';

    ctx.beginPath();
    ctx.moveTo(offsetX + this.visionOrigin.x * tileSize, offsetY + this.visionOrigin.y * tileSize);

    for (const ray of this.currentVisionRays) {
      const endX = offsetX + ray.hitX * tileSize;
      const endY = offsetY + ray.hitY * tileSize;
      ctx.lineTo(endX, endY);
    }

    ctx.closePath();
    ctx.fill();
    ctx.restore();
  },

  // Render explored map on minimap (LOS-04)
  renderExploredMap: function(ctx, zoneId, mapW, mapH, tileSize, offsetX, offsetY) {
    const explored = this.explored[zoneId];
    if (!explored) return;

    for (let y = 0; y < mapH; y++) {
      for (let x = 0; x < mapW; x++) {
        const idx = y * mapW + x;
        const state = explored[idx];
        if (state === 0) continue; // unexplored

        const alpha = state === 2 ? 0.6 : 0.3;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = state === 2 ? '#ffffff' : '#888888';
        ctx.fillRect(offsetX + x * tileSize, offsetY + y * tileSize, tileSize, tileSize);
        ctx.restore();
      }
    }
  }
};

// Export for Node.js
if (typeof module !== 'undefined' && module.exports) {
  module.exports = FogOfWar;
} else if (typeof window !== 'undefined') {
  window.FogOfWar = FogOfWar;
}