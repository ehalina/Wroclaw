import { terraceBounds } from './terraces.js';

// Each pair of consecutive points describes one invisible vertical wall.
// The moving camera only needs its horizontal trace, never the GLB triangles.
const clearance = .8;
// The cafe bounds already include overhanging foliage. Keep the centre
// of the cobbled street clear at the eastern corner of the second deck.
const deckClearance = .66;
const cell = 12;
const key = (x, z) => x * 65536 + z;
const empty = [];

export function islandWalls({barriers,decor}) {
  const posts = decor.lamps.map(([x,z])=>[x,z,.42]);
  for (const [x,z,height,box] of decor.trees) {
    posts.push([x,z,box ? 1.06 : .26+.031*height]);
  }
  const decks=(decor.terraces ?? []).map(terraceBounds);
  return createWalls([...barriers,...decor.railing,...decor.fence,...decor.hedges],posts,decks);
}

export function createWalls(rings, posts=[], decks=[]) {
  const grid = new Map();
  function register(wall,x,z,endX,endZ,radius) {
    for (let a = Math.floor((Math.min(x,endX)-radius)/cell); a <= (Math.max(x,endX)+radius)/cell; a++) {
      for (let b = Math.floor((Math.min(z,endZ)-radius)/cell); b <= (Math.max(z,endZ)+radius)/cell; b++) {
        const id = key(a,b);
        if (!grid.has(id)) grid.set(id, []);
        grid.get(id).push(wall);
      }
    }
  }
  function add(x,z,endX,endZ,radius) {
    const dx = endX - x, dz = endZ - z;
    register({x,z,dx,dz,length2:dx*dx+dz*dz,radius},x,z,endX,endZ,radius);
  }
  for (const ring of rings) {
    for (let i = 1; i < ring.length; i++) {
      add(...ring[i-1],...ring[i],clearance);
    }
  }
  for (const [x,z,radius] of posts) add(x,z,x,z,radius);
  // Resolve solid decks last so a nearby tree cannot push the eye inside.
  for (const deck of decks) {
    const {x,z,halfX,halfZ} = deck;
    register(deck,x,z,x,z,Math.hypot(halfX,halfZ)+deckClearance);
  }
  return (x,z) => grid.get(key(Math.floor(x/cell), Math.floor(z/cell))) || empty;
}

// Project onto the nearest face from inside, or round the corner from outside.
function clearDeck(point,{x,z,c,s,halfX,halfZ}) {
  const u=(point.x-x)*c+(point.z-z)*s;
  const v=(point.z-z)*c-(point.x-x)*s;
  const du=Math.abs(u)-halfX, dv=Math.abs(v)-halfZ;
  if (du>=deckClearance || dv>=deckClearance) return false;
  let px=0, pz=0;
  if (du>0 && dv>0) {
    const distance=Math.hypot(du,dv);
    if (distance>=deckClearance) return false;
    px=du*(deckClearance/distance-1);
    pz=dv*(deckClearance/distance-1);
  } else if (du>dv) px=deckClearance-du;
  else pz=deckClearance-dv;
  if (u<0) px=-px;
  if (v<=0) pz=-pz;
  point.x+=c*px-s*pz;
  point.z+=s*px+c*pz;
  return true;
}

export function clearTerraces(point, nearby) {
  for (const w of nearby(point.x,point.z)) {
    if (w.halfX) clearDeck(point,w);
  }
}

function slide(point, nearby) {
  for (let pass = 0; pass < 3; pass++) {
    let corrected = false;
    for (const w of nearby(point.x,point.z)) {
      if (w.halfX) {
        if (clearDeck(point,w)) corrected=true;
        continue;
      }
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
