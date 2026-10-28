// TinyRayCaster — minimal raycaster engine for vanilla Canvas 2D.
// Single-file, zero-dependency, pure JavaScript.
// Renders a 2D top-down map into a Canvas 2D context using DDA raycasting.
//
// Usage:
//   const rc = new TinyRayCaster(ctx, width, height);
//   rc.setMap(walls, floorColor, ceilingColor);
//   rc.setPlayer(x, y, angle);
//   rc.render();
//
// Each cell in the walls map is either 0 (empty) or 1 (wall).
// The renderer casts one ray per vertical screen column, finds the nearest wall,
// computes distance, and draws a vertical slice.
const TinyRayCaster = (function() {
  'use strict';

  function TinyRayCaster(ctx, width, height) {
    this.ctx = ctx;
    this.w = width || 400;
    this.h = height || 720;
    // Default map: simple room with a central pillar
    this.map = [
      [1,1,1,1,1,1,1,1,1,1],
      [1,0,0,0,0,0,0,0,0,1],
      [1,0,1,1,1,1,1,0,0,1],
      [1,0,1,0,0,0,1,0,0,1],
      [1,0,1,0,0,0,1,0,0,1],
      [1,0,1,1,1,1,1,0,0,1],
      [1,0,0,0,0,0,0,0,0,1],
      [1,1,1,1,1,1,1,1,1,1]
    ];
    this.mapW = this.map[0].length;
    this.mapH = this.map.length;
    this.floorColor = '#1a1a20';
    this.ceilingColor = '#0a0a10';
    this.wallColor = '#e8a030';
    this.player = { x: 1.5, y: 1.5, angle: 0 };
    this.fov = Math.PI / 3; // 60 degrees
    this.renderDist = 8;
    this.res = 1; // render every column (1 = full res, 2 = every other)
  }

  TinyRayCaster.prototype.setMap = function(walls, floor, ceiling) {
    if (walls && walls.length && walls[0].length) {
      this.map = walls;
      this.mapW = walls[0].length;
      this.mapH = walls.length;
    }
    if (floor) this.floorColor = floor;
    if (ceiling) this.ceilingColor = ceiling;
  };

  TinyRayCaster.prototype.setPlayer = function(x, y, angle) {
    this.player = {
      x: x || 1.5,
      y: y || 1.5,
      angle: angle || 0
    };
  };

  // LOS-01: Cast a single ray from origin at angle, return first wall hit with distance
  TinyRayCaster.prototype.castRay = function(originX, originY, angle, maxDist) {
    const map = this.map;
    const mapW = this.mapW;
    const mapH = this.mapH;
    const renderDist = maxDist || this.renderDist;

    const sinA = Math.sin(angle);
    const cosA = Math.cos(angle);

    let mapX = Math.floor(originX);
    let mapY = Math.floor(originY);

    const deltaDistX = sinA !== 0 ? Math.abs(1 / sinA) : Infinity;
    const deltaDistY = cosA !== 0 ? Math.abs(1 / cosA) : Infinity;

    let distX, distY;
    let stepX, stepY;
    let mapX_int, mapY_int;

    if (sinA < 0) {
      stepX = -1;
      distX = (originX - mapX) * deltaDistX;
    } else {
      stepX = 1;
      distX = (mapX + 1.0 - originX) * deltaDistX;
    }
    if (cosA < 0) {
      stepY = -1;
      distY = (originY - mapY) * deltaDistY;
    } else {
      stepY = 1;
      distY = (mapY + 1.0 - originY) * deltaDistY;
    }

    let hit = false;
    let side = 0;
    let dist = 0;
    let hitX = originX;
    let hitY = originY;

    while (dist < renderDist) {
      if (distX < distY) {
        distX += deltaDistX;
        mapX_int = mapX + stepX;
        side = 0;
        dist = distX;
      } else {
        distY += deltaDistY;
        mapY_int = mapY + stepY;
        side = 1;
        dist = distY;
      }

      if (mapX_int < 0 || mapX_int >= mapW || mapY_int < 0 || mapY_int >= mapH) {
        hit = true;
        hitX = originX + Math.cos(angle) * dist;
        hitY = originY + Math.sin(angle) * dist;
        break;
      }

      if (map[mapY_int][mapX_int] > 0) {
        hit = true;
        hitX = originX + Math.cos(angle) * dist;
        hitY = originY + Math.sin(angle) * dist;
        break;
      }
    }

    return {
      hit: hit,
      distance: hit ? dist : renderDist,
      hitX: hitX,
      hitY: hitY,
      side: side,
      mapX: mapX_int,
      mapY: mapY_int
    };
  };

  // LOS-02: Boolean line-of-sight check between two points
  TinyRayCaster.prototype.hasLineOfSight = function(fromX, fromY, toX, toY) {
    const dx = toX - fromX;
    const dy = toY - fromY;
    const distance = Math.sqrt(dx * dx + dy * dy);
    if (distance === 0) return true;

    const angle = Math.atan2(dy, dx);
    const result = this.castRay(fromX, fromY, angle, distance + 0.1);
    return !result.hit || result.distance >= distance;
  };

  // Vision cone: returns array of ray results for a cone
  TinyRayCaster.prototype.getVisionCone = function(originX, originY, centerAngle, fov, numRays, maxDist) {
    const rays = [];
    const halfFov = fov / 2;
    for (let i = 0; i < numRays; i++) {
      const rayAngle = centerAngle - halfFov + (i / (numRays - 1)) * fov;
      rays.push(this.castRay(originX, originY, rayAngle, maxDist));
    }
    return rays;
  };

  TinyRayCaster.prototype.render = function() {
    const ctx = this.ctx;
    const w = this.w;
    const h = this.h;
    const map = this.map;
    const mapW = this.mapW;
    const mapH = this.mapH;
    const player = this.player;
    const fov = this.fov;
    const renderDist = this.renderDist;

    // Clear floor (bottom half) and ceiling (top half)
    ctx.fillStyle = this.floorColor;
    ctx.fillRect(0, h / 2, w, h / 2);
    ctx.fillStyle = this.ceilingColor;
    ctx.fillRect(0, 0, w, h / 2);

    const playerX = player.x;
    const playerY = player.y;
    const playerAngle = player.angle;

    for (let x = 0; x < w; x += this.res) {
      // Calculate ray angle relative to player direction
      const rayAngle = (playerAngle - fov / 2) + (x / w) * fov;

      const sinA = Math.sin(rayAngle);
      const cosA = Math.cos(rayAngle);

      // DDA raycasting
      let mapX = Math.floor(playerX);
      let mapY = Math.floor(playerY);

      const deltaDistX = Math.abs(1 / sinA);
      const deltaDistY = Math.abs(1 / cosA);

      let distX, distY;
      let stepX, stepY;
      let mapX_int, mapY_int;

      if (sinA < 0) {
        stepX = -1;
        distX = (playerX - mapX) * deltaDistX;
      } else {
        stepX = 1;
        distX = (mapX + 1.0 - playerX) * deltaDistX;
      }
      if (cosA < 0) {
        stepY = -1;
        distY = (playerY - mapY) * deltaDistY;
      } else {
        stepY = 1;
        distY = (mapY + 1.0 - playerY) * deltaDistY;
      }

      // DDA loop
      let hit = false;
      let side = 0;
      let dist = 0;

      while (dist < renderDist) {
        if (distX < distY) {
          distX += deltaDistX;
          mapX_int = mapX + stepX;
          side = 0;
          dist = distX;
        } else {
          distY += deltaDistY;
          mapY_int = mapY + stepY;
          side = 1;
          dist = distY;
        }

        if (mapX_int < 0 || mapX_int >= mapW || mapY_int < 0 || mapY_int >= mapH) {
          hit = true;
          break;
        }

        if (map[mapY_int][mapX_int] > 0) {
          hit = true;
          break;
        }
      }

      if (hit && dist > 0 && dist < renderDist) {
        // Fix fisheye distortion
        const perpDist = side === 0
          ? (mapX_int - playerX + (1 - stepX) / 2) / sinA
          : (mapY_int - playerY + (1 - stepY) / 2) / cosA;

        const lineHeight = Math.floor(h / perpDist);

        // Wall color with distance shading
        const d = Math.min(1, perpDist / renderDist);
        const wallCol = this.wallColor;

        const r = parseInt(wallCol.substr(1, 2), 16);
        const g = parseInt(wallCol.substr(3, 2), 16);
        const b = parseInt(wallCol.substr(5, 2), 16);
        const shade = Math.floor(255 * (1 - d * 0.6));
        ctx.fillStyle = 'rgb(' + Math.floor(r * shade) + ',' + Math.floor(g * shade) + ',' + Math.floor(b * shade) + ')';

        // Darker on side walls for 3D effect
        if (side === 1) {
          ctx.fillStyle = 'rgb(' + Math.floor(r * shade * 0.7) + ',' + Math.floor(g * shade * 0.7) + ',' + Math.floor(b * shade * 0.7) + ')';
        }

        ctx.fillRect(x, (h / 2) - (lineHeight / 2), this.res, lineHeight);
      }
    }
  };

  // Export for Node.js / browser
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = TinyRayCaster;
  } else if (typeof window !== 'undefined') {
    window.TinyRayCaster = TinyRayCaster;
  }

  return TinyRayCaster;
})();
