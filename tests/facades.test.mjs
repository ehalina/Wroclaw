import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { checkEntry } from '../scripts/check-3d-entry.mjs';
import { panels, tiles } from '../www/facade-data.js';
import { screenGeometry } from '../www/facades.js';
import { groundHeight } from '../www/terrain.js';
import { createWalls } from '../www/walk.js';
import { fileURLToPath } from 'node:url';

const root = new URL('../www/',import.meta.url);
const map = JSON.parse(readFileSync(new URL('island.json',root)));

test('offline screens use catalogued Storywalk views and disjoint atlas tiles', async () => {
  const { views } = JSON.parse(readFileSync(new URL('../docs/tumski-3d/scenes.json',import.meta.url)));
  const files = await checkEntry(fileURLToPath(root));
  assert(files.has('facades.jpg'));
  const slots = new Set();
  for (const [tile,[frame,u,v,w,h]] of Object.entries(tiles)) {
    assert(panels.some(p => p.tile === tile));
    assert(Object.values(views).some(view => view.preview === 'media/tumski/'+frame+'.jpg'));
    assert(u>=0 && v>=0 && w>0 && h>0 && u+w<=16 && v+h<=16);
    for (let x=u;x<u+w;x++) for (let y=v;y<v+h;y++) {
      const cell = 16*y+x;
      assert(!slots.has(cell), 'overlapping tile ' + tile);
      slots.add(cell);
    }
  }
});

test('each print belongs to a building and stays behind the walking clearance', () => {
  const walls = createWalls(map.barriers);
  const geometry = screenGeometry(map);
  const positions = geometry.attributes.position;
  const strips = geometry.userData.strips;
  assert.equal(geometry.index.count, strips.length*6);
  assert.deepEqual([...new Set(strips)],panels);
  for (const [i, panel] of strips.entries()) {
    const buildings = map.buildings.filter(([key]) => key.split('-')[1] === panel.id);
    assert.equal(buildings.length,1);
    const start = geometry.index.getX(i*6);
    assert.equal(positions.getY(start+1),positions.getY(start+3));
    assert(Math.abs(positions.getY(start+1)-buildings[0][3]-panel.height)<.001);
    for (let j=0; j<=40; j++) {
      const t = j/40;
      const x = positions.getX(start)*(1-t) + positions.getX(start+2)*t;
      const z = positions.getZ(start)*(1-t) + positions.getZ(start+2)*t;
      const y = positions.getY(start)*(1-t) + positions.getY(start+2)*t;
      const overlap = groundHeight(map.terrain,x,z)-y;
      assert(overlap>=0 && overlap<.02,panel.tile);
      // Leave space for the near plane (0.12 m) inside the 0.8 m walking gap.
      assert(walls(x,z).some(w => {
        const a = Math.min(1, Math.max(0, ((x-w.x)*w.dx+(z-w.z)*w.dz)/w.length2));
        return Math.hypot(x-w.x-a*w.dx,z-w.z-a*w.dz)<.68;
      }), panel.tile + ' extends into the street');
    }
  }
  geometry.dispose();
});
