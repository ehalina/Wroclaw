import * as THREE from './vendor/three/three.module.js';
import { atlasSize, gutter, panels, tiles } from './facade-data.js';

export function screenGeometry() {
  const positions = [], uv = [], indices = [], colors = [];
  for (const { tile, wall:[x,z,endX,endZ], height } of panels) {
    // Offset towards the street, clear of the model's window ledges but
    // inside the walking clearance. Winding hides the reverse of the print.
    const dx = endX-x, dz = endZ-z;
    const offset = .32 / Math.hypot(dx,dz);
    const left = x-dz*offset, right = endX-dz*offset;
    const a = z+dx*offset, b = endZ+dx*offset;
    const i = positions.length/3;
    positions.push(left,.08,a, right,.08,b, right,height,b, left,height,a);
    indices.push(i,i+1,i+2,i,i+2,i+3);
    const [frame,u,v,w,h] = tiles[tile];
    const pad = gutter/atlasSize;
    const u0 = u/16+pad, u1 = (u+w)/16-pad;
    const v0 = 1-(v+h)/16+pad, v1 = 1-v/16-pad;
    uv.push(u0,v0,u1,v0,u1,v1,u0,v1);
    // The camera faced the sun at the bridge. Light those two prints more.
    const light = frame === 'tumski_03' ? 3.2 : 1;
    for (let j = 0; j < 4; j++) colors.push(light,light,light);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions,3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv,2));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors,3));
  geometry.setIndex(indices);
  return geometry;
}

export async function loadFacades() {
  // A damaged optional atlas must not keep the island from opening.
  const map = await new THREE.TextureLoader().loadAsync('./facades.jpg').catch(() => null);
  if (!map) return null;
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  return new THREE.Mesh(screenGeometry(), new THREE.MeshBasicMaterial({ map, vertexColors:true }));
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
  const panel = panels[Math.floor(hit.faceIndex/2)];
  return { ...panel, file: tiles[panel.tile][0] + '.jpg' };
}
