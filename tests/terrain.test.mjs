import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { GLTFLoader } from '../www/vendor/three/loaders/GLTFLoader.js';
import { groundHeight } from '../www/terrain.js';
import { route, shortcuts } from '../www/storywalk.js';

const {terrain} = JSON.parse(readFileSync(new URL('../www/island.json',import.meta.url)));
const glb = readFileSync(new URL('../www/island.glb',import.meta.url));
const {scene} = await new GLTFLoader().parseAsync(glb.buffer,'');
const at = (x,z) => groundHeight(terrain,x,z);
const elevation = (x,z) => terrain.datum+at(x,z);

test('the March NMT profile is in metres, with east +X and south +Z', () => {
  // Independent median samples from 4.5 m squares on sheet 6.148.12.04.1.
  // Allow for smoothing, especially on the steep slope above the pond.
  for (const [x,z,height] of [
    [-151,-99,119.93],[-117,-91,119.71],[-82,-77,120.01],[-16,-52,120.73],
    [25,-43,121.12],[54,-35,120.81],[69,-28,120.73],[153,-71,119.37],
    [68,39,119.02],[174,65,120.59],[155,113,119.29],[-118,-167,120.31]
  ]) assert(Math.abs(elevation(x,z)-height)<.15, String([x,z]));
  assert(Math.abs(elevation(207,-175)-117.59)<.35);
  for (const {x,z} of [...shortcuts,...route.flatMap(s=>s.places)]) {
    assert(Number.isFinite(at(x,z)));
  }
});

test('paving, roads and gardens match the walking surface on both sides of each diagonal', () => {
  const {index,attributes:{position:p}} = scene.getObjectByName('Ground').geometry;
  let checked = 0;
  for (let k=0;k<index.count;k+=3) {
    const a=index.getX(k), b=index.getX(k+1), c=index.getX(k+2);
    // Exclude the vertical quay walls and distant scenery outside the camera grid.
    if (Math.min(p.getY(a),p.getY(b),p.getY(c)) <= -7) continue;
    const x=(p.getX(a)+p.getX(b)+p.getX(c))/3;
    const z=(p.getZ(a)+p.getZ(b)+p.getZ(c))/3;
    if (x<terrain.x || z<terrain.z || x>=terrain.x+terrain.step*(terrain.cm[0].length-1) ||
        z>=terrain.z+terrain.step*(terrain.cm.length-1)) continue;
    const y=(p.getY(a)+p.getY(b)+p.getY(c))/3;
    assert(Math.abs(at(x,z)-y)<.007, String([x,z,at(x,z),y]));
    checked++;
  }
  assert(checked>10000);
});

test('the Odra and both ponds have distinct levels, with a dry approach to Most Tumski', () => {
  const water = scene.getObjectByName('Water').geometry.attributes.position;
  const levels = new Set();
  for (let i=0;i<water.count;i++) levels.add((terrain.datum+water.getY(i)).toFixed(2));
  assert.deepEqual(levels,new Set(['115.56','115.05','119.36']));
  assert(elevation(155,121)>119);
  const bridge = scene.getObjectByName('Bridges').geometry.attributes.position;
  let ends=0;
  for (let i=0;i<bridge.count;i++) {
    const x=bridge.getX(i), z=bridge.getZ(i);
    if (Math.hypot(x+164.15,z+100.66)>4.1 || Math.abs(bridge.getY(i)-at(x,z))>.04) continue;
    assert(elevation(x,z)>119.5);
    ends++;
  }
  assert(ends>=2);
});

test('road crown reaches the gutters and stays under the eye after frustum culling', async () => {
  const {crownRoads} = await import('../www/road.js');
  const {visibleGround} = await import('../www/surfaces.js');
  const {PerspectiveCamera} = await import('../www/vendor/three/three.module.js');
  const g=scene.getObjectByName('Ground').geometry.clone();
  const surface={...terrain,roadHeight:crownRoads(g,terrain)};
  assert.equal(g.userData.cells.reduce((n,cell)=>n+cell[0],0),g.index.count);
  const {position:p,_surface:s}=g.attributes;
  assert.equal(s.count,p.count);
  const profile=offset=>{
    const x=3-offset*.1668, z=-50.27+13.92*12.2/72.11+offset*.986;
    return groundHeight(surface,x,z)-at(x,z);
  };
  const top=profile(0);
  assert.ok(top>.135 && top<.144);
  for(const sign of [-1,1]){
    let last=top;
    for(const offset of [1,2,3,3.36,3.5,4]){
      const h=profile(sign*offset);
      assert.ok(h<=last+.002);
      if(offset>=3.36)assert.ok(Math.abs(h)<.002);
      last=h;
    }
  }
  for(let i=0;i<g.index.count;i+=3){
    const a=g.index.getX(i),b=g.index.getX(i+1),c=g.index.getX(i+2);
    if(s.getX(a)!==1)continue;
    assert.equal(s.getX(b),1);
    assert.equal(s.getX(c),1);
    const x=(p.getX(a)+p.getX(b)+p.getX(c))/3,z=(p.getZ(a)+p.getZ(b)+p.getZ(c))/3;
    if(x<-258 || x>438 || z<-378 || z>218)continue;
    const y=(p.getY(a)+p.getY(b)+p.getY(c))/3;
    assert.ok(Math.abs(groundHeight(surface,x,z)-y)<.003);
  }
  const camera=new PerspectiveCamera(65,1,.1,10);
  camera.updateMatrixWorld();
  visibleGround(g)(camera);
  assert.equal(profile(0),top);
  assert.equal(groundHeight(surface,70,-28),at(70,-28));
});
