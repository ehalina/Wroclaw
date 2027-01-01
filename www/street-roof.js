import * as T from './vendor/three/three.module.js';

// Remove only the part of the District block above the lower street roof.
// The GLB stores independent triangles with a flat colour per face. Split
// triangles crossing the two party walls so the courtyard stays intact.
export function lowerStreetRoof(geometry,origin,axis,from,to,eaves) {
  const {position,color}=geometry.attributes;
  const [x,z]=origin,[dx,dz]=axis;
  const u=p=>(p[0]-x)*dx+(p[2]-z)*dz;
  const d=p=>(p[0]-x)*dz-(p[2]-z)*dx;
  const planes=[p=>u(p)-from,p=>to-u(p),p=>.5-d(p),p=>p[1]-eaves+1.12*d(p)];
  const ends=geometry.userData.ends;
  let building=0;
  const kept=[],extra=[],tints=[];
  for(let i=0;i<position.count;i+=3){
    if(ends && i===3*ends[building]) ends[building++]=kept.length/3;
    const tri=[i,i+1,i+2].map(j=>[position.getX(j),position.getY(j),position.getZ(j)]);
    if(planes.some(f=>tri.every(p=>f(p)<=0))){
      kept.push(i,i+1,i+2);
      continue;
    }
    let inside=tri;
    for(const f of planes){
      const outside=[],next=[];
      for(let j=0;j<inside.length;j++){
        const a=inside[j],b=inside[(j+1)%inside.length];
        const va=f(a),vb=f(b);
        (va>0?next:outside).push(a);
        if((va>0)!==(vb>0)){
          const cut=a.map((v,k)=>v+(b[k]-v)*va/(va-vb));
          outside.push(cut);
          next.push(cut);
        }
      }
      for(let j=2;j<outside.length;j++){
        for(const v of [outside[0],outside[j-1],outside[j]]){
          kept.push(position.count+extra.length/3);
          extra.push(...v);
          tints.push(...color.array.subarray(i*4,i*4+4));
        }
      }
      inside=next;
    }
  }
  for(const [name,attr,tail] of [['position',position,extra],['color',color,tints]]){
    const data=new attr.array.constructor(attr.array.length+tail.length);
    data.set(attr.array);
    data.set(tail,attr.array.length);
    geometry.setAttribute(name,new T.BufferAttribute(data,attr.itemSize,attr.normalized));
  }
  if(ends) ends[building]=kept.length/3;
  geometry.setIndex(kept);
  geometry.computeVertexNormals();
}
