import { terraceOutline } from './terraces.js';

// Each pair of consecutive points describes one invisible vertical wall.
// The moving camera only needs its horizontal trace, never the GLB triangles.
const clearance = .8;
const cell = 12;
const key = (x, z) => x * 65536 + z;
const empty = [];

export function islandWalls({barriers,decor}) {
  const posts = decor.lamps.map(([x,z])=>[x,z,.42]);
  for (const [x,z,height,box] of decor.trees) {
    posts.push([x,z,box ? 1.06 : .26+.031*height]);
  }
  const decks=(decor.terraces ?? []).map(terraceOutline);
  return createWalls([...barriers,...decks,...decor.railing,...decor.fence,...decor.hedges],posts);
}

export function createWalls(rings, posts=[]) {
  const grid = new Map();
  function add(x,z,endX,endZ,radius) {
    const dx = endX - x, dz = endZ - z;
    const wall = { x, z, dx, dz, length2:dx*dx + dz*dz, radius };
    for (let a = Math.floor((Math.min(x,endX)-radius)/cell); a <= (Math.max(x,endX)+radius)/cell; a++) {
      for (let b = Math.floor((Math.min(z,endZ)-radius)/cell); b <= (Math.max(z,endZ)+radius)/cell; b++) {
        const id = key(a,b);
        if (!grid.has(id)) grid.set(id, []);
        grid.get(id).push(wall);
      }
    }
  }
  for (const ring of rings) {
    for (let i = 1; i < ring.length; i++) {
      add(...ring[i-1],...ring[i],clearance);
    }
  }
  for (const [x,z,radius] of posts) add(x,z,x,z,radius);
  return (x,z) => grid.get(key(Math.floor(x/cell), Math.floor(z/cell))) || empty;
}

function slide(point, nearby) {
  for (let pass = 0; pass < 3; pass++) {
    let corrected = false;
    for (const w of nearby(point.x,point.z)) {
      const x = point.x-w.x, z = point.z-w.z;
      const t = w.length2 ? Math.max(0, Math.min(1, (x*w.dx + z*w.dz)/w.length2)) : 0;
      const nx = x - t*w.dx, nz = z - t*w.dz;
      const distance2 = nx*nx + nz*nz;
      if (distance2 >= w.radius*w.radius || !distance2) continue;
      const push = w.radius / Math.sqrt(distance2) - 1;
      point.x += nx*push;
      point.z += nz*push;
      corrected = true;
    }
    if (!corrected) break;
  }
}

export function walk(point, yaw, right, forward, seconds, nearby, run = false) {
  const distance = (run ? 26.4 : 8.8) * Math.min(seconds, .1);
  // Never cross a wall between two collision checks, even on a slow sprint frame.
  const steps = Math.max(1, Math.ceil(distance / (clearance*.45)));
  const stride = distance / (steps * Math.max(1, Math.hypot(right, forward)));
  const dx = (right * Math.cos(yaw) - forward * Math.sin(yaw)) * stride;
  const dz = (-forward * Math.cos(yaw) - right * Math.sin(yaw)) * stride;
  for (let i = 0; i < steps; i++) {
    point.x += dx;
    point.z += dz;
    slide(point, nearby);
  }
}
