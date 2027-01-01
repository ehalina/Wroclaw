import * as T from './vendor/three/three.module.js';

// Surveyed centreline from scripts/island/avenue.py. The last 28 cm
// on each side remain level with the gutter and the existing kerb.
const axis=[[-102.64,-86.64],[-81.9,-76.7],[-58.02,-64.67],
  [-34.98,-55.62],[-10.92,-50.27],[61.19,-38.07]];
const half=3.32, rise=.16;
const segments=axis.slice(1).map(([x,z],i)=>{
  const [a,b]=axis[i], dx=x-a,dz=z-b;
  return {a,b,dx,dz,length2:dx*dx+dz*dz};
});

export function roadLift(x,z){
  if(x<=-102.64 || x>=61.19 || z< -91 || z> -34) return 0;
  let d2=half*half;
  for(const {a,b,dx,dz,length2} of segments){
    const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/length2));
    d2=Math.min(d2,(x-a-t*dx)**2+(z-b-t*dz)**2);
  }
  if(d2>=half*half) return 0;
  const fade=T.MathUtils.smoothstep(x,-102.64,-94)*T.MathUtils.smoothstep(-x,-61.19,-53);
  // Circular cross section, tangent horizontal at the crown.
  const radius=(half*half+rise*rise)/(2*rise);
  return fade*(Math.sqrt(radius*radius-d2)-(radius-rise));
}

// Refine only carriageway triangles near the avenue before computing normals.
// Shared edge midpoints preserve the terrain diagonals and cell boundaries.
export function crownRoad(g){
  const {position,color,_surface:kind}=g.attributes;
  const xyz=Array.from(position.array), rgb=Array.from(color.array), types=Array.from(kind.array);
  const midpoints=new Map(), indices=[];
  function split(a,b,c){
    const length2=(i,j)=>(xyz[3*i]-xyz[3*j])**2+(xyz[3*i+2]-xyz[3*j+2])**2;
    const ab=length2(a,b),bc=length2(b,c),ca=length2(c,a);
    if(Math.max(ab,bc,ca)<=.72**2){
      indices.push(a,b,c);
      return;
    }
    if(bc>ab && bc>=ca) [a,b,c]=[b,c,a];
    else if(ca>ab) [a,b,c]=[c,a,b];
    const key=Math.min(a,b)*4294967296+Math.max(a,b);
    let mid=midpoints.get(key);
    if(mid===undefined){
      mid=types.length;
      midpoints.set(key,mid);
      types.push(types[a]);
      for(let k=0;k<3;k++){
        xyz.push((xyz[3*a+k]+xyz[3*b+k])*.5);
        rgb.push(Math.round((rgb[3*a+k]+rgb[3*b+k])*.5));
      }
    }
    split(a,mid,c);
    split(mid,b,c);
  }
  let offset=0;
  const src=g.index.array;
  for(const cell of g.userData.cells){
    const start=indices.length,end=offset+cell[0];
    for(;offset<end;offset+=3){
      const a=src[offset],b=src[offset+1],c=src[offset+2];
      if(types[a]===1 && xyz[a*3]>-110 && xyz[a*3]<69 && xyz[a*3+2]>-98 && xyz[a*3+2]<-27)
        split(a,b,c);
      else indices.push(a,b,c);
    }
    cell[0]=indices.length-start;
    if(cell[1]<62 && cell[4]>-103 && cell[3]<-34 && cell[6]>-91) cell[5]+=rise;
  }
  for(let i=0;i<types.length;i++){
    if(types[i]===1) xyz[3*i+1]+=roadLift(xyz[3*i],xyz[3*i+2]);
  }
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  g.setAttribute('color',new T.Uint8BufferAttribute(rgb,3,true));
  g.setAttribute('_surface',new T.Float32BufferAttribute(types,1));
  g.setIndex(indices);
  g.computeBoundingBox();
  g.computeBoundingSphere();
}
