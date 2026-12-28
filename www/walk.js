// Each pair of consecutive points describes one invisible vertical wall.
// The moving camera only needs its horizontal trace, never the GLB triangles.
const clearance = .8;
const cell = 12;
const key = (x, z) => x * 65536 + z;
const empty = [];

export function createWalls(rings) {
  const grid = new Map();
  for (const ring of rings) {
    for (let i = 1; i < ring.length; i++) {
      const [x,z] = ring[i-1], [endX,endZ] = ring[i];
      const dx = endX - x, dz = endZ - z;
      const length2 = dx*dx + dz*dz;
      if (!length2) continue;
      const wall = { x, z, dx, dz, length2 };
      for (let a = Math.floor((Math.min(x,endX)-clearance)/cell); a <= (Math.max(x,endX)+clearance)/cell; a++) {
        for (let b = Math.floor((Math.min(z,endZ)-clearance)/cell); b <= (Math.max(z,endZ)+clearance)/cell; b++) {
          const id = key(a,b);
          if (!grid.has(id)) grid.set(id, []);
          grid.get(id).push(wall);
        }
      }
    }
  }
  return (x,z) => grid.get(key(Math.floor(x/cell), Math.floor(z/cell))) || empty;
}

function slide(point, nearby) {
  for (let pass = 0; pass < 3; pass++) {
    let corrected = false;
    for (const w of nearby(point.x,point.z)) {
      const x = point.x-w.x, z = point.z-w.z;
      const t = Math.max(0, Math.min(1, (x*w.dx + z*w.dz)/w.length2));
      const nx = x - t*w.dx, nz = z - t*w.dz;
      const distance2 = nx*nx + nz*nz;
      if (distance2 >= clearance*clearance || !distance2) continue;
      const push = clearance / Math.sqrt(distance2) - 1;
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
