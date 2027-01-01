import * as THREE from './vendor/three/three.module.js';
import { atlasSize, gutter, panels, tiles } from './facade-data.js';
import { groundHeight } from './terrain.js';

// Split the foot of the print wherever it crosses an edge of the height grid.
function cuts(grid, x, z, dx, dz) {
  const u = (x-grid.x)/grid.step, v = (z-grid.z)/grid.step;
  const stops = new Set([0,1]);
  for (const [a,span] of [[u,dx],[v,dz],[u+v,dx+dz]]) {
    const b = a + span/grid.step;
    for (let k=Math.floor(Math.min(a,b))+1; k<Math.max(a,b); k++) stops.add((k-a)/(b-a));
  }
  return [...stops].sort((a,b) => a-b);
}

export function screenGeometry({buildings,terrain}) {
  const ranges = [];
  const positions = [], uv = [], indices = [], colors = [], strips = [];
  for (const panel of panels) {
    const { id, tile, wall:[x,z,endX,endZ], height } = panel;
    const [key,,,base] = buildings.find(([key]) => key.split('-')[1] === id);
    const first = indices.length/3;
    // Offset towards the street, clear of the model's window ledges but
    // inside the walking clearance. Winding hides the reverse of the print.
    const dx = endX-x, dz = endZ-z;
    const offset = .32 / Math.hypot(dx,dz);
    const left = x-dz*offset, a = z+dx*offset;
    const [frame,u,v,w,h] = tiles[tile];
    const pad = gutter/atlasSize;
    const u0 = u/16+pad, u1 = (u+w)/16-pad;
    const v0 = 1-(v+h)/16+pad, v1 = 1-v/16-pad;
    // The camera faced the sun at the bridge. Light those two prints more.
    const light = frame === 'tumski_03' ? 3.2 : 1;
    for (const t of cuts(terrain,left,a,dx,dz)) {
      const px = left+t*dx, pz = a+t*dz, s = u0+(u1-u0)*t;
      const i = positions.length/3;
      positions.push(px,groundHeight(terrain,px,pz)-.01,pz, px,base+height,pz);
      uv.push(s,v0,s,v1);
      colors.push(light,light,light, light,light,light);
      if (t > 0) {
        indices.push(i-2,i,i+1, i-2,i+1,i-1);
        strips.push(panel);
      }
    }
    ranges.push({id:key,first,end:indices.length/3});
  }
  const geometry = new THREE.BufferGeometry();
  geometry.userData.ranges = ranges;
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions,3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv,2));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors,3));
  geometry.setIndex(indices);
  geometry.userData.strips = strips;
  return geometry;
}

export async function loadAtlas() {
  // A damaged optional atlas must not keep the island from opening.
  return new THREE.TextureLoader().loadAsync('./facades.jpg').catch(() => null);
}

export function createFacades(map, island) {
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  return new THREE.Mesh(screenGeometry(island), new THREE.MeshBasicMaterial({ map, vertexColors:true }));
}

export function inspectFacade(mesh, model, camera, point) {
  if (!mesh?.visible) return null;
  const ray = new THREE.Raycaster();
  ray.setFromCamera(point,camera);
  const [hit] = ray.intersectObject(mesh);
  if (!hit) return null;
  // Only test the island mesh on a tap, never during a walk.
  ray.far = hit.distance;
  if (ray.intersectObject(model).length) return null;
  const panel = mesh.geometry.userData.strips[Math.floor(hit.faceIndex/2)];
  return { ...panel, file: tiles[panel.tile][0] + '.jpg' };
}
