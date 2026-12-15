// SPDX-License-Identifier: MIT
// Rasterizer adapter wrapper around TinyRayCaster.
// Game code calls this adapter, never TinyRayCaster directly.
// Provides: init(ctx, w, h), setMap(walls, floor, ceiling), setPlayer(x, y, angle), getPlayer(),
// castRay(originX, originY, angle, maxDist), hasLineOfSight(fromX, fromY, toX, toY),
// getVisionCone(originX, originY, centerAngle, fov, numRays, maxDist), render()

const Rasterizer = {
  ctx: null,
  w: 0,
  h: 0,
  raycaster: null,

  init(canvasCtx, width, height) {
    this.ctx = canvasCtx;
    this.w = width || 400;
    this.h = height || 720;
    this.raycaster = new TinyRayCaster(canvasCtx, width, height);
  },

  setMap(walls, floor, ceiling) {
    if (!this.raycaster) return;
    this.raycaster.setMap(walls, floor, ceiling);
  },

  setPlayer(x, y, angle) {
    if (!this.raycaster) return;
    this.raycaster.setPlayer(x, y, angle);
  },

  getPlayer() {
    if (!this.raycaster) return { x: 1.5, y: 1.5, angle: 0 };
    return { x: this.raycaster.player.x, y: this.raycaster.player.y, angle: this.raycaster.player.angle };
  },

  // LOS-01: Cast a single ray
  castRay(originX, originY, angle, maxDist) {
    if (!this.raycaster) return { hit: false, distance: maxDist || 8, hitX: originX, hitY: originY };
    return this.raycaster.castRay(originX, originY, angle, maxDist);
  },

  // LOS-02: Boolean line-of-sight check
  hasLineOfSight(fromX, fromY, toX, toY) {
    if (!this.raycaster) return true;
    return this.raycaster.hasLineOfSight(fromX, fromY, toX, toY);
  },

  // Vision cone for fog of war / minimap
  getVisionCone(originX, originY, centerAngle, fov, numRays, maxDist) {
    if (!this.raycaster) return [];
    return this.raycaster.getVisionCone(originX, originY, centerAngle, fov, numRays, maxDist);
  },

  render() {
    if (!this.raycaster || !this.ctx) return;

    // Reduced motion: skip 3D rendering entirely for instant frame budget
    if (typeof R !== 'undefined' && R.reducedMotion && R.reducedMotion()) return;

    // Clear Canvas 2D state before 3D render to protect UI rendering state
    this.ctx.save();

    // Clear canvas
    this.ctx.fillStyle = '#0a0a1a';
    this.ctx.fillRect(0, 0, this.w, this.h);

    this.raycaster.render();

    this.ctx.restore();
  }
};

// Node.js export for testability
if (typeof module !== 'undefined' && module.exports) {
  module.exports = Rasterizer;
}
