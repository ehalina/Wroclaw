// Offline only. See README for the two GUGiK series and atlas compiler.
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';

const here = import.meta.dirname;
const [compiler, raw] = process.argv.slice(2);
const manifest = readFileSync(join(here,'sources.sha256'),'utf8').trim();
const inputs = manifest.split('\n').map(line => {
  const [expected,name] = line.split('  ');
  const path = join(raw,name);
  const digest = createHash('sha256').update(readFileSync(path)).digest('hex');
  if (digest !== expected) throw new Error('Review changed GUGiK sheet: '+name);
  return path;
});
const paths = JSON.parse(readFileSync(join(here,'path.json')));
const {background} = JSON.parse(readFileSync(join(here,'../../www/island.json')));
const edges = background.flatMap(shape =>
  shape.flatMap(line=>line.slice(1).map((b,i)=>[line[i],b])));

// Find the first wall in each column of the survey. Along the river the
// screen can run through the first row of houses to preserve their distance.
function rays({side,points}) {
  const vertical = side==='S' || side==='N';
  const sign = side==='E' || side==='S' ? 1 : -1;
  const front = ([x,z]) => sign*(vertical ? z : x);
  const along = ([x,z]) => vertical ? x : z;
  const lines = edges.map(([a,b])=>[along(a),along(b),front(a),front(b)]);
  const start = along(points[0]), span = along(points.at(-1))-start;
  const minimum = side==='W' || side==='S' ? -36 : -1;
  const out = [];
  for (let i=1; i<points.length; i++) {
    const [x,z] = points[i-1], [u,v] = points[i];
    const count = Math.round(8192*(along(points[i])-start)/span)-out.length;
    for (let j=0; j<count; j++) {
      const t = (j+.5)/count;
      const origin = [x+(u-x)*t,z+(v-z)*t];
      const a = along(origin), depth = front(origin);
      let near = Infinity;
      for (const [p,q,y,h] of lines) {
        if ((a>=p)===(a>=q)) continue;
        const d = y+(h-y)*(a-p)/(q-p)-depth;
        if (d>=minimum && d<near) near=d;
      }
      out.push([...origin,near<200 ? near : 999].join(' '));
    }
  }
  return side+' '+out.length+'\n'+out.join('\n');
}

const input = paths.map(rays).join('\n');
const atlas = execFileSync(compiler,inputs,{input,maxBuffer:16*1024*1024});
writeFileSync(join(here,'banks.webp'),atlas);
