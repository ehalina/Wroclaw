import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createWalls, islandWalls, walk } from '../www/walk.js';
import { views, summerTrees } from '../www/island.js';
import { groundHeight } from '../www/terrain.js';

const map = JSON.parse(readFileSync(new URL('../www/island.json',import.meta.url)));
const nearby = islandWalls(map);
const empty = createWalls([]);

test('walking and running keep horizontal speed at 30 and 60 fps in all directions', () => {
  for (const fps of [30,60]) {
    for (const run of [false,true]) {
      for (const [x,z] of [[1,0],[1,1],[0,-1],[-1,1]]) {
        const pos = {x:0,y:1.65,z:0};
        for (let i=0; i<fps; i++) walk(pos, Math.PI/3, x,z,1/fps,empty,run);
        assert(Math.abs(Math.hypot(pos.x,pos.z) - (run ? 26.4 : 8.8)) < 1e-6);
        assert.equal(pos.y,1.65);
      }
    }
  }
});

test('simple walls keep a gap on a sprint, slide, and block corners', () => {
  const corner = createWalls([[[-5,-20],[0,-20],[0,0],[-5,0]]]);
  const pos = {x:-4,z:-7};
  for (let i=0; i<30; i++) walk(pos,0,1,-1,.1,corner,true);
  assert(Math.abs(pos.x+.8)<1e-6);
  assert(Math.abs(pos.z+.8)<1e-6);
  for (let i=0; i<10; i++) walk(pos,0,0,1,.1,corner,true);
  assert(pos.z < -7);
});

function follow(route,run,walls=nearby) {
  const pos = { x:route[0][0], z:route[0][1] };
  let height = groundHeight(map.terrain,pos.x,pos.z);
  const speed = run ? 26.4 : 8.8;
  for (const [x,z] of route.slice(1)) {
    const yaw = Math.atan2(pos.x-x,pos.z-z);
    const length = Math.hypot(pos.x-x,pos.z-z);
    const steps = Math.ceil(length*30/speed);
    for (let i=0;i<steps;i++) {
      walk(pos,yaw,0,1,length/steps/speed,walls,run);
      const next = groundHeight(map.terrain,pos.x,pos.z);
      assert(Math.abs(next-height) < .3*length/steps, 'sharp step at ' + [pos.x,pos.z]);
      height = next;
    }
    assert(Math.hypot(pos.x-x,pos.z-z)<.002, 'blocked on approach to ' + [x,z]);
  }
}

test('continuous routes reach the bridge, cathedral, river, garden and eastern edge without teleporting', () => {
  const routes = [
    [[-151,-99],[-117,-91],[-82,-77],[-58,-65],[-35,-55],[-16,-52],[54,-35],[61,-38],[64,-44],
      [82,-57],[103,-63],[143,-70],[153,-71],[176,-70],[174,65],[155,113],
      [177,73],[176,-18],[110,-9],[85,-6],[67,-14],[62,-26],[61,-38]],
    [[-101,-87],[-100,-132],[-99,-152],[-118,-167],[-71,-155],[-37,-150],[-17,-138],[0,-165],
      [47,-157],[103,-151],[110,-188],[110,-208],[190,-176],[207,-175],[275,-174],[320,-240],[395,-280]],
    [[147,-70],[147.2,-78.1],[143,-85],[143,-101]]
  ];
  for (const route of routes) {
    for (const run of [false,true]) {
      follow(route,run);
      follow([...route].reverse(),run);
    }
  }
});

test('all map starts are clear and sprinting stops at the portal, the bridge and the river', () => {
  for (const {x,z} of views) {
    const pos = {x,z};
    walk(pos,0,0,0,.1,nearby);
    assert.deepEqual(pos,{x,z});
  }
  for (const [i,frames,limit] of [
    [0,145,p=>p.x>62 && p.x<71],
    [2,60,p=>p.x > -164 && p.x < -160],
    [5,145,p=>p.z>115 && p.z<132]
  ]) {
    const {x,z,target} = views[i];
    const pos = {x,z};
    const yaw = Math.atan2(x-target[0],z-target[1]);
    // At the river the walker can keep sliding along a curved bank.
    for (let step=0; step<frames; step++) walk(pos,yaw,0,1,.025,nearby,true);
    assert(limit(pos),JSON.stringify({i,pos}));
  }
});

test('the summer avenue keeps the bridge route and north turn open in both directions', () => {
  const walls=islandWalls({...map,decor:{...map.decor,trees:summerTrees(map.decor)}});
  for(const path of [
    [[-151,-99],[-117,-91],[-82,-77],[-58,-65],[-35,-55],[-16,-52],[54,-35],[61,-38]],
    [[-82,-77],[-79.5,-82.64],[-75.41,-100]]
  ]) {
    follow(path,false,walls);
    follow([...path].reverse(),true,walls);
  }
});
