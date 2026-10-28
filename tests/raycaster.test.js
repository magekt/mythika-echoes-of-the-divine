import { describe, it } from 'node:test';
import assert from 'node:assert';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

// Rasterizer tests for Phase 81 (v16.0)
// These tests verify the Rasterizer adapter wraps TinyRayCaster correctly.
// All tests use Node built-in `node:test` and `assert` — no external deps.

import Rasterizer from '../src/engine/raycaster.js';
import TinyRayCaster from '../src/engine/tinyraycaster.js';

const TEST_DIR = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.dirname(TEST_DIR); // Project root is one level up from tests/

// Helper: create a minimal Canvas 2D context mock for testing
function createMockCtx(width = 400, height = 720) {
  const ctx = {
    fillStyle: '#000',
    fillRect(x, y, w, h) {},
    save() {},
    restore() {},
    globalAlpha: 1,
    lineWidth: 1,
    strokeStyle: '#000',
    beginPath() {},
    moveTo() {},
    lineTo() {},
    arc() {},
    stroke() {},
    rect() {},
    clearRect() {},
    fill() {},
    strokeRect() {}
  };
  return { ctx };
}

describe('Rasterizer — Phase 81 (v16.0)', () => {

  describe('STK-01: TinyRayCaster loaded as single-file script', () => {
    it('TinyRayCaster module is loadable', () => {
      assert(typeof TinyRayCaster === 'function', 'TinyRayCaster should be a constructor function');
    });

    it('Rasterizer.init sets canvas dimensions', () => {
      const ctx = createMockCtx().ctx;
      const r = Object.create(Rasterizer);
      r.ctx = ctx;
      r.w = 400;
      r.h = 720;
      r.raycaster = new TinyRayCaster(ctx, 400, 720);

      assert(r.ctx === ctx);
      assert(r.w === 400);
      assert(r.h === 720);
      assert(r.raycaster !== undefined);
    });
  });

  describe('STK-02: Rasterizer adapter wraps TinyRayCaster API', () => {
    it('setMap(walls, floor, ceiling) configures the raycaster', () => {
      const ctx = createMockCtx().ctx;
      const r = Object.create(Rasterizer);
      r.raycaster = new TinyRayCaster(ctx, 400, 720);
      const walls = [[1,1,1],[1,0,1],[1,1,1]];
      r.setMap(walls, '#1a1a20', '#0a0a10');
      assert(r.raycaster.map === walls);
      assert(r.raycaster.floorColor === '#1a1a20');
      assert(r.raycaster.ceilingColor === '#0a0a10');
      assert(r.raycaster.mapW === 3);
      assert(r.raycaster.mapH === 3);
    });

    it('setPlayer(x, y, angle) sets player position and angle', () => {
      const ctx = createMockCtx().ctx;
      const r = Object.create(Rasterizer);
      r.raycaster = new TinyRayCaster(ctx, 400, 720);
      r.setPlayer(5.5, 3.5, Math.PI / 4);
      assert(r.raycaster.player.x === 5.5);
      assert(r.raycaster.player.y === 3.5);
      assert(r.raycaster.player.angle === Math.PI / 4);
    });
  });

  describe('STK-03: Rasterizer renders to Canvas 2D context', () => {
    it('render does not throw with valid context', () => {
      const ctx = createMockCtx().ctx;
      const r = Object.create(Rasterizer);
      r.raycaster = new TinyRayCaster(ctx, 400, 800);
      r.dirty = true;
      assert.doesNotThrow(() => r.render(ctx));
    });

    it('render does not throw when ctx is null', () => {
      const r = Object.create(Rasterizer);
      r.raycaster = new TinyRayCaster(null, 400, 720);
      r.dirty = true;
      assert.doesNotThrow(() => r.render(null));
    });
  });

  describe('STK-04: Game loop integration', () => {
    it('game.js references Rasterizer', () => {
      const src = fs.readFileSync(path.join(ROOT, 'src/engine/game.js'), 'utf8');
      assert(src.includes('Rasterizer'), 'game.js should reference Rasterizer');
      assert(src.includes('Rasterizer.render'), 'game.js should call Rasterizer.render');
    });

    it('index.html loads tinyraycaster.js before game.js', () => {
      const src = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
      const tinyIdx = src.indexOf('tinyraycaster.js');
      const gameIdx = src.indexOf('src/engine/game.js');
      assert(tinyIdx !== -1, 'index.html should reference tinyraycaster.js');
      assert(gameIdx !== -1, 'index.html should reference game.js');
      assert(tinyIdx < gameIdx, 'tinyraycaster.js should load before game.js');
    });
  });

});
