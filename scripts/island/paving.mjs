// Bake linear material data in metres. No lighting, shadows or camera in the maps.
// Run from the repository root with node scripts/island/paving.mjs.
import { writeFileSync } from 'node:fs';
import { PNG } from 'pngjs';

const clamp = x => Math.max(0, Math.min(1, x));
const smooth = x => clamp(x)**2 * (3 - 2*clamp(x));
const mix = (a,b,t) => a+(b-a)*t;
const wrap = (i,n) => i - Math.floor(i/n)*n;

function random(x,y,k) {
  let n = Math.imul(x,1597334677) ^ Math.imul(y,3812015801) ^ Math.imul(k,2798796415);
  n = Math.imul(n ^ n>>>16, 0x7feb352d);
  n = Math.imul(n ^ n>>>15, 0x846ca68b);
  return ((n ^ n>>>16) >>> 0) / 4294967296;
}

// Value noise on a torus, including the neighbours outside the last row.
function noise(x,y,n,k) {
  x *= n;
  y *= n;
  const i=Math.floor(x), j=Math.floor(y);
  const a=wrap(i,n), b=wrap(j,n), c=(a+1)%n, d=(b+1)%n;
  const s=smooth(x-i);
  return mix(mix(random(a,b,k),random(c,b,k),s),
    mix(random(a,d,k),random(c,d,k),s),smooth(y-j))-.5;
}

function bake(name,size,sample) {
  const png = new PNG({width:size,height:size});
  for (let j=0; j<size; j++) {
    for (let i=0; i<size; i++) {
      const values=sample((i+.5)/size,1-(j+.5)/size);
      const offset=(j*size+i)*4;
      for (let k=0;k<3;k++) png.data[offset+k]=Math.round(255*clamp(values[k]));
      png.data[offset+3]=255;
    }
  }
  writeFileSync('www/environment/'+name+'.png', PNG.sync.write(png,{colorType:2}));
}

// Vary course depths and sett widths, keeping the very same joint on both
// sides of a boundary. The fan layout uses smaller, less regular split stones.
function paving(fan) {
  const rows=fan ? 18 : 21, cols=fan ? 20 : 16;
  const boundary = (i,n,seed) => (i+(random(wrap(i,n),seed,4)-.5)*.49)/n;
  function cell(x,n,seed) {
    let i=Math.floor(x*n);
    if (x<boundary(i,n,seed)) i--;
    else if (x>boundary(i+1,n,seed)) i++;
    const start=boundary(i,n,seed), end=boundary(i+1,n,seed);
    return {i:wrap(i,n), center:(start+end)/2, half:(end-start)/2};
  }
  return (x,y) => {
    const fleck=noise(x,y,340,14), chip=noise(x,y,117,6);
    const split=(k) => noise(x,y,7,k)*.013+noise(x,y,29,k)*.006+
      noise(x,y,83,k)*.003+noise(x,y,206,k)*.0019;
    // Project each short joint onto the tangent of its course. Otherwise
    // the stones at the ends of the arches become stretched diamonds.
    const arc=2*wrap(x*2,1)-1;
    const circle=Math.sqrt(1.15-arc*arc);
    const rise=fan ? .103 : 0;
    const v=y+rise*circle+split(1)*(fan ? 1.65 : 1);
    const row=cell(v,rows,91);
    const gradient=-4*rise*arc/circle*smooth((1-Math.abs(arc))/.16);
    const tangent=gradient*(v-row.center)/(1+gradient*gradient);
    const u=x-tangent+split(2)*(fan ? 1.65 : 1)+random(row.i,3,7);
    const col=cell(u,cols,row.i);
    const seed=k=>random(col.i,row.i,k);
    const scale=fan ? 1.9 : 3.05;
    const a=col.half*scale, b=row.half*scale;
    const dx=(u-col.center)*scale, dy=(v-row.center)*scale;
    const radius=(.14+.57*seed(1))*Math.min(a,b);
    // Signed distance to a rounded, hand-dressed face, in metres.
    const sx=Math.abs(dx)-a+radius, sy=Math.abs(dy)-b+radius;
    const fracture=Math.max(0,chip+.39*fleck-.19);
    const d=radius-Math.hypot(Math.max(sx,0),Math.max(sy,0))-Math.min(0,Math.max(sx,sy))
      -.0015-fracture*.026;
    const lip=smooth(d/(.007+.008*seed(2)));
    const dome=1-.5*((dx/a)**2+(dy/b)**2);
    const tilt=(seed(3)-.5)*dx + (seed(4)-.5)*dy;
    const grain=noise(x,y,36,55)*.101+chip*.056+fleck*.048;
    const height=.095+lip*(.43+.19*seed(5)+.19*dome+tilt*3.3)+grain;
    const shade=.27+seed(6)*.43+noise(x,y,12,8)*.21;
    const wear=clamp(.24+.27*seed(7)+grain+.12*(1-dome));
    return [height,shade,mix(.94,wear,lip)];
  };
}

// A separate patch of granite also fits the vertical sides of the kerbs.
// RG store signed surface gradients, B the reflectance of mineral grains.
function granite(x,y) {
  const quartz=noise(x,y,64,5), mica=noise(x,y,121,6), grit=noise(x,y,305,7);
  const cloudy=noise(x,y,6,9)+.55*noise(x,y,17,10);
  const vein=Math.abs(noise(x,y,9,65)+.19*quartz+.13*grit);
  const inclusion=smooth((mica+.52*quartz+.44*grit-.18)*5);
  const light=.56+.25*cloudy+.44*quartz+.29*grit-.49*inclusion+.13*smooth((.07-vein)*19);
  const gradient=k=>.5+.11*noise(x,y,21,k)+.22*noise(x,y,88,k)+.29*noise(x,y,270,k);
  return [gradient(12),gradient(13),light];
}

bake('setts',1024,paving(false));
bake('fans',768,paving(true));
bake('granite',512,granite);
