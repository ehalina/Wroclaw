import * as THREE from './vendor/three/three.module.js';

// All distances are metres. The opening faces +Z, the paving is at y = 0.
const radius = 1.38;
const spring = 2.08;
const halfDepth = .49;
const wallStart = 1.92;
const wallAngle = .32;
const wallLength = 9;
const rule = { x: 2.28, z: 1.12 };

// Footprints of the bases, independent of the triangles used for rendering.
export function courtyardObstacles() {
  const boxes = [];
  function box(x, z, width, depth, angle = 0) {
    boxes.push({ x, z, halfWidth: width / 2, halfDepth: depth / 2,
      cos: Math.cos(angle), sin: Math.sin(angle) });
  }
  for (const sign of [-1, 1]) {
    box(sign * (radius + .31), 0, .85, 1.28);
    box(sign * (wallStart + wallLength / 2 * Math.cos(wallAngle)),
      -wallLength / 2 * Math.sin(wallAngle), wallLength, .86, sign * wallAngle);
  }
  box(rule.x, rule.z, .34, .3);
  return boxes;
}
const palette = {
  stone: 0xf4e4cc, trim: 0xfff0d7, wall: 0xd1bbac, base: 0xb29277,
  joint: 0x78615a, paving: 0xe0d4c6, iron: 0x182b34, brass: 0xffb03f
};

function profile(points, depth, bevel) {
  const shape = new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y)));
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: depth - 2 * bevel, bevelEnabled: bevel > 0, bevelSegments: 1,
    bevelSize: bevel, bevelThickness: bevel
  });
  return geo.translate(0, 0, bevel - depth / 2);
}

// The masonry is static. Bake the transforms and colour variations into a
// single vertex buffer so even the individual scale ticks cost no extra draws.
function masonry() {
  const positions = [], normals = [], colors = [];
  const blocks = new Map();
  const rotation = new THREE.Matrix4();
  const point = new THREE.Vector3();
  const normal = new THREE.Vector3();
  function add(geometry, tone, x, y, z, yaw = 0, shade = 1) {
    rotation.makeRotationY(yaw);
    const color = new THREE.Color(tone).multiplyScalar(shade);
    const { position, normal: n } = geometry.attributes;
    for (let i = 0; i < position.count; i++) {
      point.fromBufferAttribute(position, i).applyMatrix4(rotation);
      point.x += x;
      point.y += y;
      point.z += z;
      normal.fromBufferAttribute(n, i).applyMatrix4(rotation);
      positions.push(point.x, point.y, point.z);
      normals.push(normal.x, normal.y, normal.z);
      // Approximate contact shading from the two piers and the walls behind them.
      const dx = Math.abs(point.x) - radius;
      const dz = Math.abs(point.z) - halfDepth;
      const pier = Math.hypot(Math.max(0, -dx, dx - .64), Math.max(0, dz));
      const wall = dx > .55 ? Math.abs(point.z + (dx - .54) * Math.tan(wallAngle)) - .3 : Infinity;
      const ground = Math.hypot(Math.min(pier, Math.max(wall, 0)), Math.max(0, point.y));
      const ao = 1 - .58 * Math.exp(-2.6 * ground);
      colors.push(color.r * ao, color.g * ao, color.b * ao);
    }
  }

  function block(x, y, z, w, h, d, tone, bevel = .008, yaw = 0, shade = 1) {
    // Extrude each distinct block just once, including the hundreds of paving slabs.
    const key = [w, h, d, bevel].join('/');
    if (!blocks.has(key)) {
      const a = w / 2 - bevel, b = h / 2 - bevel;
      blocks.set(key, profile([[-a,-b], [a,-b], [a,b], [-a,b]], d, bevel));
    }
    add(blocks.get(key), tone, x, y, z, yaw, shade);
  }

  function finish() {
    const geometry = new THREE.BufferGeometry();
    for (const [name, data] of Object.entries({ position: positions, normal: normals, color: colors })) {
      geometry.setAttribute(name, new THREE.Float32BufferAttribute(data, 3));
    }
    const mesh = new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ vertexColors: true }));
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  }
  return { add, block, finish };
}

function arch({ add, block }) {
  const { stone, base, trim, joint } = palette;
  for (const side of [-1, 1]) {
    const x = side * (radius + .31);
    block(x, .09, 0, .85, .18, 1.28, base, .018);
    block(x, .27, 0, .76, .18, 1.18, stone, .012);
    block(x, .395, 0, .8, .07, 1.22, trim);
    for (let j = 0; j < 5; j++) {
      block(x, .57 + .28 * j, 0, .62, .28, .98, stone, .009, 0, j % 2 ? .99 : .94);
    }
    block(x, 1.855, 0, .69, .05, 1.05, base);
    block(x, 1.885, 0, .74, .03, 1.11, trim);
    block(x, 1.93, 0, .77, .1, 1.14, stone);
    block(x, 2.03, 0, .87, .1, 1.26, trim, .013);
  }

  // Each voussoir has its own inner and outer arcs and a real underside.
  function ring(inner, outer, depth, count, tone, gap, keystone = false) {
    for (let i = 0; i < count; i++) {
      const key = keystone && i === (count - 1) / 2;
      const a = i * Math.PI / count + gap;
      const b = (i + 1) * Math.PI / count - gap;
      const points = [];
      for (const r of [outer + (key ? .105 : 0), inner - (key ? .075 : 0)]) {
        for (let j = 0; j <= 4; j++) {
          const t = r >= outer ? j / 4 : 1 - j / 4;
          const angle = a + (b - a) * t;
          points.push([r * Math.cos(angle), r * Math.sin(angle)]);
        }
      }
      add(profile(points, depth + (key ? .15 : 0), .006),
        key ? trim : tone, 0, spring, 0, 0, 1 - .025 * ((i * 3) % 4));
    }
  }
  ring(radius + .02, radius + .6, .93, 17, joint, 0);
  ring(radius + .005, radius + .092, 1.055, 17, trim, .004);
  ring(radius + .103, radius + .53, 1, 17, stone, .008, true);
  ring(radius + .54, radius + .62, 1.09, 17, trim, .004);
  ring(radius + .64, radius + .68, 1.02, 17, base, .002);
}

function walls({ block }) {
  const { wall, base, stone, trim } = palette;
  for (const sign of [-1, 1]) {
    const angle = sign * wallAngle;
    const length = wallLength;
    const middle = sign * (wallStart + length / 2 * Math.cos(angle));
    const back = -length / 2 * Math.sin(wallAngle);
    block(middle, 1.08, back, length, 2.16, .47, base, .016, angle);
    for (let row = 0; row < 5; row++) {
      const step = length / 7;
      const shift = row % 2 ? step / 2 : 0;
      for (let i = 0; i < 7 + row % 2; i++) {
        const start = Math.max(0, i * step - shift);
        const end = Math.min(length, (i + 1) * step - shift);
        const offset = (start + end) / 2;
        const shade = .91 + .045 * Math.cos(i * 35 + row * 52);
        block(sign * (wallStart + offset * Math.cos(angle)), .535 + row * .35,
          -offset * Math.sin(wallAngle), end - start - .004, .347, .51, wall, .005, angle, shade);
      }
    }
    block(middle, .14, back, length, .28, .68, base, .012, angle);
    block(middle, .32, back, length, .08, .73, stone, .009, angle);
    block(middle, 2.11, back, length, .08, .60, base, .005, angle);
    block(middle, 2.215, back, length, .13, .72, trim, .014, angle);

    for (const offset of [2.4, 5.3, 8.2]) {
      const x = sign * (wallStart + offset * Math.cos(angle));
      const z = -offset * Math.sin(wallAngle);
      block(x, 1.15, z, .45, 2.3, .72, wall, .013, angle);
      block(x, .18, z, .59, .36, .86, base, .015, angle);
      block(x, 2.36, z, .62, .14, .9, stone, .012, angle);
    }
  }
}

function paving({ block }) {
  const { paving } = palette;
  block(0, -.09, -14, 75, .14, 60, paving, 0);
  for (let row = -14; row < 15; row++) {
    const z = (row + .5) * .72;
    for (const sign of [-1, 1]) {
      for (let i = 0; i < 7; i++) {
        const w = i === 0 ? 1.15 : i === 1 ? .21 : 1.32;
        const x = i === 0 ? .575 : i === 1 ? 1.255 : 1.36 + (i - 1.5) * w;
        const shade = .92 + .072 * Math.sin(row * 34 + sign * i * 18);
        block(sign * x, -.035, z, w - .004, .07, .716,
          i === 1 ? palette.base : paving, .006, 0, shade);
      }
    }
  }
}

function metre({ block }) {
  const { x, z } = rule;
  const { iron, brass, trim } = palette;
  block(x, .03, z, .34, .06, .3, iron, .008);
  block(x, .514, z, .15, .95, .115, iron, .005);
  block(x, .988, z, .18, .024, .142, brass, .003);
  for (let j = 1; j <= 9; j++) {
    const width = j === 5 ? .123 : .065;
    block(x - .075 + width / 2, j / 10, z + .059, width, .012, .008, j === 5 ? brass : trim, 0);
  }
  // The “1 m” plaque is geometry too, with no external typeface.
  block(x, .83, z + .061, .27, .146, .014, brass, .003);
  const mark = (dx, dy, w, h) => block(x + dx, .83 + dy, z + .069, w, h, .004, iron, 0);
  mark(-.058, 0, .014, .087);
  mark(-.07, .032, .027, .013);
  mark(-.058, -.038, .046, .012);
  for (const dx of [-.008, .035, .078]) mark(dx, -.011, .013, .063);
  mark(.035, .02, .098, .012);
}

export function createCourtyard() {
  const batch = masonry();
  arch(batch);
  walls(batch);
  paving(batch);
  metre(batch);
  return batch.finish();
}
