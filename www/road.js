import * as T from './vendor/three/three.module.js';

// Circular segment across the 6.72 m between Katedralna's two gutters.
// At intersections the centre flattens instead of stacking several crowns.
const half=3.36, radius=40;
const chord=Math.sqrt(radius*radius-half*half);
const bucket=(i,j)=>i*4096+j;
const tile=x=>Math.floor(x/4);

function cover(x,z,u,v,pad,insert){
  for(let i=tile(Math.min(x,u)-pad);i<=tile(Math.max(x,u)+pad);i++)
    for(let j=tile(Math.min(z,v)-pad);j<=tile(Math.max(z,v)+pad);j++)
      insert(bucket(i,j));
}

// The exposed edges of surface 1 follow both gutters, even on bends.
// Footpaths and bridges are independent surfaces.
function roadEdges(index,p,surface){
  const edges=new Map();
  for(let i=0;i<index.length;i+=3){
    if(surface[index[i]]!==1)continue;
    for(let j=0;j<3;j++){
      const a=index[i+j], b=index[i+(j+1)%3];
      const id=Math.min(a,b)*p.count+Math.max(a,b);
      if(!edges.delete(id))edges.set(id,[a,b]);
    }
  }
  const grid=new Map();
  for(const [a,b] of edges.values()){
    const x=p.getX(a),z=p.getZ(a),u=p.getX(b),v=p.getZ(b);
    const dx=u-x,dz=v-z;
    const edge={x,z,dx,dz,length2:dx*dx+dz*dz};
    cover(x,z,u,v,half,key=>{
      if(!grid.has(key))grid.set(key,[]);
      grid.get(key).push(edge);
    });
  }
  return (x,z)=>{
    let best=half*half;
    for(const e of grid.get(bucket(tile(x),tile(z))) || []){
      const u=x-e.x,v=z-e.z;
      const t=Math.max(0,Math.min(1,(u*e.dx+v*e.dz)/e.length2));
      best=Math.min(best,(u-t*e.dx)**2+(v-t*e.dz)**2);
    }
    const offset=half-Math.sqrt(best);
    return Math.sqrt(radius*radius-offset*offset)-chord;
  };
}

export function crownRoads(geometry,terrain){
  const {position:p,_surface:s,color}=geometry.attributes;
  const source=geometry.index.array;
  const distanceHeight=roadEdges(source,p,s.array);
  const east=terrain.x+terrain.step*(terrain.cm[0].length-1);
  const south=terrain.z+terrain.step*(terrain.cm.length-1);
  function lift(x,z){
    const border=Math.min(x-terrain.x,east-x,z-terrain.z,south-z);
    return border<=0 ? 0 : distanceHeight(x,z)*Math.min(1,border/8);
  }
  const points=[],midpoints=new Map(),output=[],grid=new Map();
  function vertex(id){
    if(!points[id]){
      const x=p.getX(id),z=p.getZ(id);
      points[id]={id,x,y:p.getY(id),z,h:lift(x,z)};
    }
    return points[id];
  }
  points.length=p.count;
  // Split a shared edge identically on both sides. Longitudinal edges
  // with a linear profile and edges on the gutter need no new vertices.
  function midpoint(a,b){
    if((a.x-b.x)**2+(a.z-b.z)**2<.64)return null;
    const key=Math.min(a.id,b.id)*0x1000000+Math.max(a.id,b.id);
    if(midpoints.has(key))return midpoints.get(key);
    const x=(a.x+b.x)/2,z=(a.z+b.z)/2,h=lift(x,z);
    let point=null;
    if(Math.abs(h-(a.h+b.h)/2)>.003){
      point={id:points.length,x,y:(a.y+b.y)/2,z,h};
      points.push(point);
    }
    midpoints.set(key,point);
    return point;
  }
  function triangle(a,b,c,level=0){
    const ab=level<3 && midpoint(a,b),bc=level<3 && midpoint(b,c),ca=level<3 && midpoint(c,a);
    const split=(a,b,c)=>triangle(a,b,c,level+1);
    if(ab && bc && ca){
      split(a,ab,ca); split(ab,b,bc); split(ca,bc,c); split(ab,bc,ca);
    }else if(ab && bc){
      split(ab,b,bc); split(a,ab,c); split(ab,bc,c);
    }else if(bc && ca){
      split(bc,c,ca); split(b,bc,a); split(bc,ca,a);
    }else if(ca && ab){
      split(ca,a,ab); split(c,ca,b); split(ca,ab,b);
    }else if(ab){
      split(a,ab,c); split(ab,b,c);
    }else if(bc){
      split(b,bc,a); split(bc,c,a);
    }else if(ca){
      split(c,ca,b); split(ca,a,b);
    }else{
      output.push(a.id,b.id,c.id);
      if(!a.h && !b.h && !c.h)return;
      cover(Math.min(a.x,b.x,c.x),Math.min(a.z,b.z,c.z),Math.max(a.x,b.x,c.x),Math.max(a.z,b.z,c.z),0,key=>{
        if(!grid.has(key))grid.set(key,[]);
        grid.get(key).push(3*a.id,3*b.id,3*c.id);
      });
    }
  }
  let cursor=0;
  for(const cell of geometry.userData.cells){
    const end=cursor+cell[0],start=output.length;
    for(;cursor<end;cursor+=3){
      const a=source[cursor],b=source[cursor+1],c=source[cursor+2];
      if(s.getX(a)===1)triangle(vertex(a),vertex(b),vertex(c));
      else output.push(a,b,c);
    }
    cell[0]=output.length-start;
    cell[5]+=radius-chord;
  }
  const pos=new Float32Array(points.length*3),ids=new Float32Array(points.length);
  const colors=new Uint8Array(points.length*4);
  pos.set(p.array);ids.set(s.array);colors.set(color.array);
  const firstRoad=s.array.indexOf(1)*4;
  const roadColour=color.array.subarray(firstRoad,firstRoad+4);
  points.forEach(({id,x,y,z,h})=>{
    pos[3*id]=x;pos[3*id+1]=y+h;pos[3*id+2]=z;
    ids[id]=1;
    if(id>=p.count)colors.set(roadColour,id*4);
  });
  const indices=Uint32Array.from(output);
  geometry.setAttribute('position',new T.BufferAttribute(pos,3));
  geometry.setAttribute('_surface',new T.BufferAttribute(ids,1));
  geometry.setAttribute('color',new T.BufferAttribute(colors,4,true));
  geometry.setIndex(new T.BufferAttribute(indices,1));
  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();

  // visibleGround reorders the draw index. Retain the immutable triangle
  // order here so camera height never depends on which way we look.
  return roadSampler(grid,pos);
}

function roadSampler(grid,pos){
  return (x,z)=>{
    const cell=grid.get(bucket(tile(x),tile(z)));
    if(!cell)return;
    for(let i=0;i<cell.length;i+=3){
      const a=cell[i],b=cell[i+1],c=cell[i+2];
      const dx=x-pos[a],dz=z-pos[a+2];
      const bx=pos[b]-pos[a],bz=pos[b+2]-pos[a+2];
      const cx=pos[c]-pos[a],cz=pos[c+2]-pos[a+2];
      const det=bx*cz-bz*cx;
      if(!det)continue;
      const u=(dx*cz-dz*cx)/det,v=(dz*bx-dx*bz)/det;
      if(u>=0 && v>=0 && u+v<=1)return pos[a+1]*(1-u-v)+pos[b+1]*u+pos[c+1]*v;
    }
  };
}
