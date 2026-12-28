import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as THREE from '../www/vendor/three/three.module.js';
import { GLTFLoader } from '../www/vendor/three/loaders/GLTFLoader.js';

const glb = readFileSync(new URL('../www/island.glb',import.meta.url));
const { scene } = await new GLTFLoader().parseAsync(glb.buffer,'');
const cathedral = scene.getObjectByName('Cathedral');
cathedral.material.side = THREE.DoubleSide;
const c = Math.cos(.208), s = Math.sin(.208);
function hit(u, y, v, direction) {
  const origin = new THREE.Vector3(71.85+u*c+v*s,y,-28.25-u*s+v*c);
  return new THREE.Raycaster(origin,direction).intersectObject(cathedral)[0];
}

test('two full roof slopes, measured spires and a recessed west door', () => {
  const down = new THREE.Vector3(0,-1,0);
  for (const sign of [-1,1]) {
    const roof = hit(40,100,3*sign,down);
    assert.ok(Math.abs(roof.point.y-(31.77-8.67*3/5.96))<.01);
    assert.ok(roof.face.normal.y>0);
    const top = hit(sign<0 ? 5.24 : 5.04,100,sign<0 ? -8.12 : 8.43,down);
    assert.ok(Math.abs(top.point.y-(sign<0 ? 94.7 : 94.86))<.01);
  }
  const east = new THREE.Vector3(c,0,-s);
  const pier = hit(-6,1.65,2.88,east);
  const door = hit(-6,1.65,0,east);
  assert.ok(pier.distance<4.2 && door.distance>7.5 && door.distance<7.8);
  assert.ok(hit(-6,6.6,0,east).distance>4.5);
});
