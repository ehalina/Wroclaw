// Standalone inspection, outside the installed tour. Run after make build.
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { GLTFLoader } from '../../../www/vendor/three/loaders/GLTFLoader.js';

const dir = 'artifacts/tumski-3d/katedra/review';
const read = file => readFileSync(file,'utf8');
const source = name => read(new URL(name,import.meta.url));
const js = text => 'data:text/javascript;base64,'+Buffer.from(text).toString('base64');
const shared = file => js(read(file).replaceAll('./vendor/three/three.module.js','three')
  .replaceAll('./soft-shadow.js','shadow'));
const imports = {
  'three/core':js(read('www/vendor/three/three.core.js')),
  three:js(read('www/vendor/three/three.module.js').replaceAll('./three.core.js','three/core')),
  orbit:js(read('node_modules/three/examples/jsm/controls/OrbitControls.js')),
  shadow:shared('www/soft-shadow.js'),
  cathedral:shared('www/cathedral.js')
};
const maps = {};
for (const [name,file] of Object.entries({brick:'brick',sandstone:'stone',copper:'copper'})) {
  maps[name]='data:image/webp;base64,'+readFileSync('www/katedra/'+file+'.webp').toString('base64');
}
async function extract(glb) {
  const {scene} = await new GLTFLoader().parseAsync(glb.buffer.slice(glb.byteOffset,glb.byteOffset+glb.length),'');
  const g = scene.getObjectByName('Cathedral').geometry;
  const attributes = {...g.attributes};
  if (g.index) attributes.index = g.index;
  return Object.fromEntries(Object.entries(attributes).map(([name,{array,itemSize,normalized}]) =>
    [name,[array.constructor.name,itemSize,normalized,Buffer.from(array.buffer,array.byteOffset,array.byteLength).toString('base64')]]));
}
const current = await extract(readFileSync('www/island.glb'));
const previous = await extract(execFileSync('git',['show','8e9a259:www/island.glb'],{maxBuffer:16*1024*1024}));
const html = source('viewer.html')
  .replace('/*modules*/',() => JSON.stringify({imports}))
  .replace('/*geometry*/',() => JSON.stringify({previous,current,maps}))
  .replace('/*controls*/',() => source('viewer.mjs'))
  .replace('/*license*/',() => read('www/vendor/three/LICENSE.txt'));
mkdirSync(dir,{recursive:true});
writeFileSync(dir+'/Katedra.html',html);
console.log(dir+'/Katedra.html',Buffer.byteLength(html));
