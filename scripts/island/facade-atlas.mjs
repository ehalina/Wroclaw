// Bake screen UVs once. No checkout, network or full-size JPEGs in the mobile package.
import { execFileSync } from 'node:child_process';
import { readFile, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright';
import { tiles, atlasSize, gutter } from '../../www/facade-data.js';

const root = new URL('../../', import.meta.url);
const { sourceCommit, views } = JSON.parse(await readFile(new URL('docs/tumski-3d/scenes.json', root)));
// Reference width of the preview, then its wall corners clockwise from top left.
const quads = {
  northTower: [960, 384,46, 436,70, 399,513, 303,513],
  southTower: [960, 487,106, 528,124, 581,511, 516,511],
  portal:     [400, 53,8, 337,8, 358,553, 40,553],
  brick:      [640, 2,93, 204,215, 199,377, 1,405],
  cream:      [640, 214,167, 283,233, 289,368, 207,380],
  square:     [640, 476,447, 625,379, 637,641, 482,629],
  pink:       [640, 523,244, 639,171, 639,415, 524,402],
  ochre:      [960, 651,360, 821,224, 957,581, 685,551],
  arcade:     [640, 2,288, 105,309, 109,641, 2,650],
  bridgeL:    [640, 35,122, 159,122, 160,211, 34,211],
  bridgeR:    [640, 429,166, 536,166, 549,314, 429,315],
  nearArcade: [640, 110,434, 166,475, 170,625, 112,637],
  giles:      [640, 47,178, 157,166, 157,383, 65,382],
  gate:       [640, 397,61, 618,2, 638,376, 389,365],
  cross:      [640, 161,120, 255,154, 244,299, 112,307],
  corner:     [640, 509,161, 603,156, 608,303, 515,309],
  nave:       [640, 209,201, 324,248, 330,313, 210,325],
  garden:     [640, 102,145, 333,201, 335,277, 101,277],
  lancet:     [400, 167,197, 229,196, 209,528, 104,528],
  chapelL:    [400, 82,212, 153,211, 154,304, 78,302],
  chapelR:    [400, 282,186, 360,195, 379,301, 284,301],
  courtyard:  [400, 126,72, 196,88, 195,146, 117,143],
  redRoof:    [400, 241,69, 277,75, 279,117, 241,116],
  byStatue:   [640, 217,242, 260,304, 262,394, 217,405]
};

// Project a unit square onto an oblique wall in a perspective view. Sampling
// through the inverse mapping fills every texel and avoids a diagonal seam.
async function bake({ sources, tiles, quads, atlasSize, gutter }) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = atlasSize;
  const ctx = canvas.getContext('2d');
  const cell = atlasSize / 16;
  for (const [file, url] of Object.entries(sources)) {
    const image = new Image();
    image.src = url;
    await image.decode();
    const src = document.createElement('canvas');
    src.width = image.naturalWidth;
    src.height = image.naturalHeight;
    const pixels = src.getContext('2d', { willReadFrequently:true });
    pixels.drawImage(image, 0, 0);
    const rgba = pixels.getImageData(0,0,src.width,src.height).data;
    for (const [tile, [name,x,y,w,h]] of Object.entries(tiles)) {
      if (file !== name) continue;
      const [width,x0,y0,x1,y1,x2,y2,x3,y3] = quads[tile];
      const scale = src.width / width;
      const ax = x1-x2, bx = x3-x2, cx = x0-x1+x2-x3;
      const ay = y1-y2, by = y3-y2, cy = y0-y1+y2-y3;
      const det = ax*by - bx*ay;
      const g = (cx*by - bx*cy) / det;
      const k = (ax*cy - cx*ay) / det;
      const out = ctx.createImageData(w*cell, h*cell);
      const unit = (p, size) => Math.min(1, Math.max(0, (p+.5-gutter)/(size-2*gutter)));
      for (let j = 0; j < out.height; j++) {
        const v = unit(j,out.height);
        for (let i = 0; i < out.width; i++) {
          const u = unit(i,out.width);
          const f = scale/(1+g*u+k*v);
          const px = (x0*(1-u-v)+x1*(g+1)*u+x3*(k+1)*v)*f;
          const py = (y0*(1-u-v)+y1*(g+1)*u+y3*(k+1)*v)*f;
          if (!(px>=0 && py>=0 && px<src.width-1 && py<src.height-1)) throw new Error(tile);
          const p = 4*(Math.floor(py)*src.width+Math.floor(px));
          const dx = px%1, dy = py%1;
          const dest = 4*(j*out.width+i);
          for (let c=0; c<3; c++) {
            const top = p+c, bottom = top+4*src.width;
            out.data[dest+c] = (1-dy)*((1-dx)*rgba[top]+dx*rgba[top+4]) +
              dy*((1-dx)*rgba[bottom]+dx*rgba[bottom+4]);
          }
          out.data[dest+3] = 255;
        }
      }
      ctx.putImageData(out, x*cell,y*cell);
    }
  }
  return canvas.toDataURL('image/jpeg',.94).split(',')[1];
}

const sources = {};
for (const [file] of Object.values(tiles)) {
  if (sources[file]) continue;
  const path = 'media/tumski/' + file + '.jpg';
  if (!Object.values(views).some(v => v.preview === path)) throw new Error('Unknown view ' + path);
  const bytes = execFileSync('git', ['show',sourceCommit + ':www/' + path], { cwd:root, maxBuffer:16*1024*1024 });
  sources[file] = 'data:image/jpeg;base64,' + bytes.toString('base64');
}
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  const result = await page.evaluate(bake, { sources, tiles, quads, atlasSize, gutter });
  await writeFile(new URL('www/facades.jpg', root), Buffer.from(result,'base64'));
  console.log(Object.keys(sources).length, 'Storywalk views →', Object.keys(tiles).length, 'tiles');
} finally {
  await browser.close();
}
