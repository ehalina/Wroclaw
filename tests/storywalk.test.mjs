import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { route, shortcuts } from '../www/storywalk.js';
import { createWalls, walk } from '../www/walk.js';
import { views } from '../www/island.js';

const map = JSON.parse(readFileSync(new URL('../www/island.json',import.meta.url)));
const catalog = JSON.parse(readFileSync(new URL('../docs/tumski-3d/scenes.json',import.meta.url)));
const places = route.flatMap(group => group.places);

test('the 29 numbered points cover each island view once, with five original postcards', () => {
  const expected = Object.entries(catalog.views).filter(([,view]) => catalog.desktopMapPercent[view.point]);
  const ids = [];
  const cards = [];
  assert.equal(places.length,29);
  assert.equal(new Set(places.map(p => p.point)).size,29);
  for (const {point,angles} of places) {
    assert.ok(angles.length);
    for (const {id,postcard} of angles) {
      ids.push(id);
      assert.equal(catalog.views[id].point,point,id);
      if (postcard) {
        cards.push(id);
        assert.equal(postcard,catalog.views[id].preview.replace('media/tumski/','./storywalk/'));
        assert.ok(readFileSync(new URL('../www/'+postcard,import.meta.url)).length);
      }
    }
  }
  assert.deepEqual(ids.sort(),expected.map(([id]) => id).sort());
  assert.deepEqual(cards,['tumski','tumski02','tumski19','tumski20','tumski21']);
});

test('all six earlier jumps are still available at the same position and heading', () => {
  for (const view of views) {
    const place = [...places,...shortcuts].find(p => p.x === view.x && p.z === view.z);
    assert.ok(place?.angles.some(a => a.pitch === view.pitch && a.target[0] === view.target[0] &&
      a.target[1] === view.target[1]),view.title);
  }
});

// Barriers trace the connected walking area, including its holes. Testing
// movement alone would allow a spawn inside an enclosed building.
function inside(x,z) {
  let result = false;
  for (const ring of map.barriers) {
    for (let i=1;i<ring.length;i++) {
      const [a,b] = ring[i-1], [c,d] = ring[i];
      if ((b>z) !== (d>z) && x < a+(z-b)*(c-a)/(d-b)) result = !result;
    }
  }
  return result;
}

test('every island angle starts in the walking area with room to move forward', () => {
  const walls = createWalls(map.barriers);
  for (const {point,x,z,angles} of [...places,...shortcuts]) {
    const pos = {x,z};
    assert.ok(inside(x,z),String(point));
    walk(pos,0,0,0,.1,walls);
    assert.deepEqual(pos,{x,z},String(point));
    for (const {id,title,target:[u,v],pitch} of angles) {
      assert.ok(Math.hypot(u-x,v-z)>0 && Math.abs(pitch)<Math.PI*85/180);
      const next = {x,z};
      walk(next,Math.atan2(x-u,z-v),0,1,.1,walls);
      assert.ok(inside(next.x,next.z) && Math.hypot(next.x-x,next.z-z)>.86,id || title);
    }
  }
});
