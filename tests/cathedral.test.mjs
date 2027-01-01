import test from 'node:test';
import { cathedralLight } from '../www/cathedral-light.js';
import { textureBytes } from '../www/diagnostics.js';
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

test('every triangle has one finish, positive UV area and metre-scale edges', () => {
  const {attributes:{position:p,uv,_masonry:finish},index} = cathedral.geometry;
  assert.equal(uv.count,p.count);
  assert.equal(finish.count,p.count);
  const a = new THREE.Vector2(), b = new THREE.Vector2(), d = new THREE.Vector2();
  const x = new THREE.Vector3(), y = new THREE.Vector3();
  const ids = new Set();
  for (let i=0;i<index.count;i+=3) {
    const start = index.getX(i);
    const kind = finish.getX(start)*255;
    ids.add(Math.round(kind));
    for (let j=0;j<3;j++) {
      const first = index.getX(i+j), second = index.getX(i+(j+1)%3);
      assert.equal(finish.getX(first)*255,kind);
      x.fromBufferAttribute(p,first);
      y.fromBufferAttribute(p,second);
      a.fromBufferAttribute(uv,first);
      b.fromBufferAttribute(uv,second);
      // Positions are rounded to the nearest millimetre in all three axes.
      assert.ok(Math.abs(a.distanceTo(b)-x.distanceTo(y))<.002);
    }
    d.fromBufferAttribute(uv,index.getX(i+1));
    assert.ok(b.sub(a).cross(d.sub(a))>0);
  }
  assert.deepEqual([...ids].sort((a,b)=>a-b),Array.from({length:16},(_,i)=>i+1));
});

test('Katedralna elevations follow both street fronts in one reproducible mesh', async () => {
  const { katedralna } = await import('../www/katedralna.js');
  const map = JSON.parse(readFileSync(new URL('../www/island.json',import.meta.url)));
  const mesh = katedralna(map,{}, {value:3});
  const geo = mesh.geometry;
  assert.ok(geo.index.count/3 < 55000);
  assert.equal(geo.attributes.position.count,geo.attributes.site.count);
  assert.ok(geo.attributes.position.array.every(Number.isFinite));
  assert.deepEqual(geo.attributes.position.array,katedralna(map,{}, {value:3}).geometry.attributes.position.array);
  mesh.material.side = THREE.DoubleSide;
  for (const [sign,distance] of [[-1,7.6],[1,13.2]]) {
    const ray = new THREE.Raycaster(new THREE.Vector3(24,5,-46),new THREE.Vector3(0,0,sign));
    const [wall] = ray.intersectObject(mesh);
    assert.ok(Math.abs(wall.distance-distance)<1);
  }
});

test('the brick eave steps down from the dormer wing without a leftover District storey', async () => {
  const { katedralna } = await import('../www/katedralna.js');
  const map = JSON.parse(readFileSync(new URL('../www/island.json',import.meta.url)));
  const district = scene.getObjectByName('District').clone();
  district.geometry = district.geometry.clone();
  district.material = new THREE.MeshBasicMaterial({side:THREE.DoubleSide});
  const front = katedralna(map,{}, {value:3},district.geometry);
  function depth(x,y) {
    const ray = new THREE.Raycaster(new THREE.Vector3(x,y,-44),new THREE.Vector3(0,0,-1));
    return ray.intersectObjects([front,district])[0].distance;
  }
  assert.ok(depth(22,10)>depth(22,6)+1.8);
  assert.ok(Math.abs(depth(40,10)-depth(40,6))<.5);
  assert.ok(district.geometry.attributes.normal.array.every(Number.isFinite));
});

test('west light covers the portal and towers and only redraws after invalidation',()=>{
  const light=cathedralLight(cathedral);
  assert.equal(light.textures.reduce((sum,t)=>sum+textureBytes(t),0),6*1024*1024);
  const position=cathedral.geometry.attributes.position;
  const p=new THREE.Vector3();
  for(let i=0;i<position.count;i++){
    p.fromBufferAttribute(position,i);
    if((p.x-71.85)*c-(p.z+28.25)*s>=19) continue;
    p.applyMatrix4(light.uniforms.squareProjection.value);
    assert.ok(Math.max(Math.abs(p.x),Math.abs(p.y),Math.abs(p.z))<1);
  }
  const screen={};
  let active=screen, captures=0;
  const renderer={
    getRenderTarget:()=>active,
    setRenderTarget:t=>{active=t;},
    render:scene=>{
      assert.equal(scene.children.length,1);
      assert.equal(scene.children[0].geometry,cathedral.geometry);
      assert.equal(active.depthTexture,light.uniforms.squareDepth.value);
      captures++;
    }
  };
  light.update(renderer);
  light.update(renderer);
  assert.equal(active,screen);
  assert.equal(captures,1);
  light.invalidate();
  light.update(renderer);
  assert.equal(captures,2);
  assert.equal(active,screen);
  light.dispose();
});
