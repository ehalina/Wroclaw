import { roadLift } from './road-profile.js';
import * as T from './vendor/three/three.module.js';
import { groundHeight } from './terrain.js';

// A folded linden blade with a pale midrib and short petiole, in metres.
export function fallenLeaves(trees,terrain) {
  const vertices=[],colors=[],indices=[];
  function point(x,y,z,tint){
    vertices.push(x,y,z);
    colors.push(tint,tint,tint);
  }
  point(0,.007,-.065,.97);
  point(0,.003,0,1.15);
  point(0,.004,.045,.68);
  for(const sign of [-1,1]){
    const i=vertices.length/3;
    point(.027*sign,.005,-.026,.86);
    point(.041*sign,.002,.006,.93);
    point(.032*sign,.009,.038,.74);
    point(.014*sign,.006,.049,.85);
    const half=[0,1,i, i,1,i+1, i+1,1,i+2, i+2,1,2, i+2,2,i+3];
    indices.push(...(sign>0 ? half : half.reverse()));
  }
  point(-.0016,.004,.041,.5);
  point(.0016,.004,.041,.5);
  point(.009,.006,.079,.55);
  indices.push(11,13,12);
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();

  let seed=583;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const palette=[0xffcd38,0xca8523,0xf6b525,0xfada62,0xa65e17,0x85461b,0xcd9539];
  const items=[];
  for(const [x,z,,,,side,angle] of trees){
    if(!side) continue;
    const c=Math.cos(angle),s=Math.sin(angle);
    function drop(along,across,lift=0){
      const u=x+c*along+s*side*across, v=z+s*along-c*side*across;
      const size=.68+.69*random();
      const matrix=new T.Matrix4().makeRotationY(random()*Math.PI*2)
        .multiply(new T.Matrix4().makeRotationX((random()-.5)*Math.min(.94,14*lift)))
        .scale(new T.Vector3(size,size,size))
        .setPosition(u,groundHeight(terrain,u,v)+roadLift(u,v)+.006+lift,v);
      const color=new T.Color(palette[Math.floor(random()*palette.length)]);
      color.multiplyScalar(.45+.44*random()+Math.min(.27,lift*6));
      items.push({matrix,color});
    }
    // The road edge is 1.43 m inwards from the row. Wind pushes the
    // densest layer against the kerb and the downstream planter corner.
    const centre=random()*3-1.5;
    const crest=.04+.055*random();
    for(let i=0;i<94;i++){
      const t=random()*2-1;
      const d=random()**1.5;
      drop(centre+.88*t,1.50+.25*d,crest*(1-t*t)*(1-d)*random());
    }
    for(let i=0;i<53;i++){
      const t=random();
      drop(.76+.58*t,.71+.26*random()**2,.082*(1-t)*random());
    }
    for(let i=0;i<46;i++) drop((random()-.5)*6,1.52+.58*random()**3,.009*random());
    for(let i=0;i<3;i++) drop((random()-.5)*6,2+3*random());
  }
  const material=new T.MeshLambertMaterial({vertexColors:true,emissive:0x352000});
  return {geometry,material,items};
}
