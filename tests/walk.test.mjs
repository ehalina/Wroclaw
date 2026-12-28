import test from 'node:test';
import assert from 'node:assert/strict';
import { courtyardObstacles } from '../www/courtyard.js';
import { walk } from '../www/walk.js';

const boxes = courtyardObstacles();
function run(x, z, right, forward, seconds, fps = 60, yaw = 0) {
  const pos = { x, y: 1.6, z };
  for (let i = 0; i < fps * seconds; i++) walk(pos, yaw, right, forward, 1 / fps, boxes);
  assert.equal(pos.y, 1.6);
  return pos;
}

test('same walking speed at 30 and 60 fps, including diagonal and sideways motion', () => {
  for (const fps of [30, 60]) {
    for (const [x, z] of [[1, 0], [1, 1], [0, -1], [-1, 1]]) {
      const pos = run(0, 5, x, z, 1, fps, Math.PI / 3);
      assert(Math.abs(Math.hypot(pos.x, pos.z - 5) - 2.2) < 1e-6);
    }
  }
});

test('holding W from the initial desktop view leads through the arch', () => {
  const pos = run(-1.6, 5.8, 0, 1, 4, 30, -Math.atan2(1.76, 5.8));
  assert(pos.z < -2 && pos.x > .7);
});

test('piers, ruler and oblique walls stop the walker on either side', () => {
  for (const sign of [-1, 1]) {
    assert(run(1.69, sign * 4, 0, sign, 4).z * sign >= .91);
    const alongWall = run(sign * 3, 3, 0, 1, 4);
    assert(alongWall.x * sign > 4 && alongWall.z > -1);
  }
  assert(run(2.28, 4, 0, 1, 4).z >= 1.54);
  assert(run(0, 0, 1, 0, 4).x < 1);
  assert(run(0, 0, 0, -1, 10).z < 10);
});
