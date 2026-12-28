import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = file=>JSON.parse(readFileSync(new URL('../'+file,import.meta.url)));
const paths = read('scripts/perimeter/path.json');
const {boundary} = read('www/island.json');

test('four consecutive survey strips form one closed ring beyond the walk', () => {
  assert.deepEqual(paths.map(p=>p.side),['N','E','S','W']);
  const ring = [];
  for (const [i,{points}] of paths.entries()) {
    assert.deepEqual(points.at(-1),paths[(i+1)%paths.length].points[0]);
    const axis = i%2;
    for (let j=1; j<points.length; j++) {
      assert((points[j][axis]-points[j-1][axis])*(i<2?1:-1)>0);
      ring.push([points[j-1],points[j]]);
    }
  }
  for (const [x,z] of boundary[0]) {
    const crossings = ring.filter(([[a,b],[c,d]])=>
      (b>z)!==(d>z) && a+(c-a)*(z-b)/(d-b)>x);
    assert.equal(crossings.length%2,1);
  }
  // From the bridge and river viewpoint, the first screen must be on the far bank.
  const west = paths[3].points, south = paths[2].points;
  assert(west.every(([x])=>x<-212));
  assert(south.filter(([x])=>x>=100).every(([,z])=>z>250));
});
