import * as T from './vendor/three/three.module.js';
import {groundHeight} from './terrain.js';
import {softShadow} from './soft-shadow.js';

// Street-facing B3 edges, identified by their starting X. Eaves match the
// existing ridge meshes in island.glb. Keep the opposite courtyard untouched.
const fronts = [
  ['661D8EAD-407F-4602-81CA-CA2E0AA39F59',[59.33,51.17,-12.37],10.51,0xd4ad79],
  ['2881C5D6-75DC-CEB0-E053-CC2BA8C034D4',[7.7,26.61,33.31],11.44,0xbd8660]
];

export function katedralna(map,maps,finish) {
  const positions=[], colours=[], indices=[], coords=[];
  let seed=9182;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const limestone=0xe7cba0, oak=0x5d3522, iron=0x493830;
  for (const [id,starts,top,plaster] of fronts) {
    const building=map.buildings.find(b=>b[0]===id);
    if (!building) continue;
    const [,,[ring],base]=building;
    for(const start of starts) {
      const edge=ring.findIndex(p=>p[0]===start);
      if(edge<0 || !ring[edge+1]) continue;
      const [x,z]=ring[edge], [endX,endZ]=ring[edge+1];
      const length=Math.hypot(endX-x,endZ-z);
      const dx=(endX-x)/length,dz=(endZ-z)/length;
      const point=(u,y,d)=>[x+dx*u+dz*d,y,z+dz*u-dx*d];
      const floor=(u,d)=>{
        const [px,,pz]=point(u,0,d);
        return groundHeight(map.terrain,px,pz);
      };
      // Local metres stay continuous across mouldings. One batch for both sides.
      function quad(a,b,c,d,colour,kind=0) {
        const i=positions.length/3, tint=new T.Color(colour);
        for(const p of [a,b,c,d]){
          positions.push(...point(...p));
          colours.push(tint.r,tint.g,tint.b);
          coords.push(p[0],p[1]-base,kind);
        }
        indices.push(i,i+1,i+2,i,i+2,i+3);
      }
      function box(u,y,w,h,depth,tint,kind=0,back=.07){
        const l=u-w/2,r=u+w/2,t=y+h;
        const a=[l,y,depth],b=[l,t,depth],c=[r,t,depth],d=[r,y,depth];
        quad(a,b,c,d,tint,kind);
        if(back>=depth)return;
        const rear=[a,b,c,d].map(([s,v])=>[s,v,back]);
        const face=[a,b,c,d];
        for(let i=0;i<4;i++){
          const j=(i+1)%4;
          quad(face[j],face[i],rear[i],rear[j],tint,kind);
        }
      }
      const mid=length/2, step=(top-base)/3;
      box(mid,base-.95,length,top-base+.95,.082,plaster,1,0);
      box(mid,base-.95,length,1.56,.155,0x998064,2);
      for(const [y,h,d] of [[base+.59,.11,.21],[base+.7,.05,.18],
        [base+step,.09,.16],[top-.52,.11,.18],[top-.41,.23,.27],[top-.18,.16,.41]]){
        box(mid,y,length,h,d,limestone);
        if(y>base+1) box(mid,y-.078,length,.079,.095,0x77523c);
      }
      const count=Math.floor(length/3.45);
      for(let i=0;i<count;i++){
        const u=(i+.5)*length/count;
        for(let level=0;level<3;level++){
          const door=!level && count>=4 && i===Math.floor(count/2);
          const y=door ? floor(u,.21)-.09 : base+(level+.3)*step;
          const h=step*(door ? .79:.47), w=door?2.08:1.22;
          // Dark perimeter under the projecting surround and sill.
          box(u,y-.19,w+.52,h+.39,.104,0x795237);
          if(!door) box(u,y-.255,w+.44,.081,.099,0x77513c);
          box(u,y,w,h,door ? .19:.115,door?oak:0x29272a,door?0:3);
          for(const sign of [-1,1]){
            box(u+sign*(w/2+.088),y-.09,.18,h+.18,.245,limestone);
            box(u+sign*(w/2+.17),y-.09,.047,h+.18,.278,0xb39472);
            box(u+sign*(w/2-.038),y,.08,h,.203,oak);
            if(door){
              for(let j=0;j<3;j++){
                box(u+sign*.5,y+.13+j*h/3,.81,h/3-.17,.216,0x96603b);
                box(u+sign*.5,y+.19+j*h/3,.69,h/3-.29,.23,oak);
              }
              box(u+sign*.12,y+1,.045,.24,.27,0xd6983b);
            }
          }
          box(u,y,w*.052,h,.212,oak);
          if(!door){
            for(const fraction of [0,.33,.68,.97])box(u,y+h*fraction,w,.051,.192,oak);
            box(u,y-.13,w+.55,.13,.34,limestone);
            box(u,y-.19,w+.31,.06,.24,0xb39168);
          }
          box(u,y+h,w+.38,.165,.25,limestone);
          box(u,y+h+.165,w+.62,.082,.34,limestone);
          if(level===1 || door){
            for(const sign of [-1,1]){
              const a=u+sign*(w/2+.34),t=y+h+.25;
              quad([a,t,.26],[a,t+.09,.26],[u,t+.42,.26],[u,t+.33,.26],limestone);
            }
          }
        }
      }
      for(let u=.36;u<length;u+=4*length/count){
        box(u,base-.66,.119,top-base+.4,.32,iron,0,.2);
        for(let j=1;j<top-base;j+=2.1) box(u,base+j,.16,.061,.346,0x866348);
      }
      // Virginia creeper in the gaps between windows, and fallen leaves.
      const leaves=[0xd1701b,0xffbb27,0xa54a11,0xe39c18,0x99912b];
      for(let i=1;i<count;i+=4){
        const u=i*length/count, high=top*(.59+.4*random());
        const phase=random()*6.28;
        const vine=(y,fork)=>u+.15*Math.sin(y*1.6+phase)+
          fork*.50*Math.sin(y*.73+phase)*Math.min(1,y*.6);
        for(const fork of [-1,0,1]){
          for(let y=-.28;y<high;y+=.18){
            const a=vine(y,fork),b=vine(y+.18,fork);
            quad([a-.024,y,.224],[b-.024,y+.18,.224],[b+.024,y+.18,.224],
              [a+.024,y,.224],0x513922);
          }
        }
        for(let j=0;j<950;j++){
          const y=.47+random()*(high-.47);
          const fork=j%3-1;
          const s=vine(y,fork)+
            (.39+.26*Math.sin(y*3))*(random()-.5);
          const d=.23+.17*random(), r=.039+.071*random(), tilt=(random()-.5)*.11;
          quad([s-r,y+tilt,d],[s,y+r,d+.07],[s+r,y-tilt,d],[s+.04,y-r*1.6,d+.09],
            leaves[j%5],4);
        }
      }
      for(let i=0;i<length*14;i++){
        const u=random()*length,d=.48+random()**2*6.8;
        const y=floor(u,d)+.042,r=.034+.064*random();
        quad([u-r,y,d],[u,y+.012,d+r*.65],[u+r,y,d+.046],[u,y,d-r*.54],leaves[i%5],4);
      }
    }
  }
  const geo=new T.BufferGeometry();
  for(const [key,data] of [['position',positions],['color',colours],['site',coords]])
    geo.setAttribute(key,new T.Float32BufferAttribute(data,3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  mat.onBeforeCompile=shader=>{
    shader.uniforms.streetFinish=finish;
    shader.uniforms.lime={value:maps.sandstone};
    shader.uniforms.oxide={value:maps.copper};
    shader.uniforms.clay={value:maps.brick};
    shader.vertexShader='attribute vec3 site; varying vec3 wallSite,wallPoint;\n'+shader.vertexShader
      .replace('#include <begin_vertex>','#include <begin_vertex>\nwallSite=site;wallPoint=position;');
    shader.fragmentShader='varying vec3 wallSite,wallPoint; uniform int streetFinish; uniform sampler2D lime,oxide,clay;\n'+shader.fragmentShader
      .replace('#include <shadowmap_pars_fragment>',softShadow)
      .replace('#include <color_fragment>',`#include <color_fragment>
        vec3 plain=diffuseColor.rgb;
        vec2 st=wallSite.xy;
        float kind=wallSite.z;
        float grain=texture2D(lime,st*.51).g;
        float patchiness=texture2D(oxide,st*.126).g;
        float rain=texture2D(oxide,st*vec2(.94,.092)).g;
        float wear=patchiness+.41*(grain-.42)+.45*(rain-.31);
        if(kind<.5) diffuseColor.rgb*=.57+grain+.48*(rain-.3);
        else if(kind<1.5){
          diffuseColor.rgb*=clamp(.24+2.42*wear,.29,1.33);
          float chip=1.-smoothstep(.115,.151,wear);
          diffuseColor.rgb=mix(diffuseColor.rgb,texture2D(clay,st/2.7).rgb,chip);
          diffuseColor.rgb*=.61+.39*smoothstep(.55,2.4,st.y);
        }else if(kind<2.5){
          vec2 p=st/vec2(.83,.345);
          p.x+=.5*floor(p.y);
          vec2 gap=abs(fract(p+.5)-.5);
          diffuseColor.rgb*=(.33+grain+wear)*(.46+.54*smoothstep(.008,.028,min(gap.x,gap.y)));
        }else if(kind<3.5){
          vec3 ray=normalize(wallPoint-cameraPosition);
          float sky=smoothstep(.06,.68,ray.y+.36*(rain-.3));
          float glint=smoothstep(.33,.51,wear+.13*sin(8.*ray.x+st.y));
          diffuseColor.rgb+=mix(vec3(.02,.015,.013),vec3(.27,.32,.38),sky)*(.27+grain)
            +vec3(.71,.385,.116)*glint;
        }else diffuseColor.rgb*=1.23;
        if(streetFinish==1) diffuseColor.rgb=vec3(.58,.51,.42);
        if(streetFinish==2) diffuseColor.rgb=plain*(.63+grain);
        // Warm reflected light from the street, broken by foliage and reveals.
        float pool=.5+.5*sin(wallPoint.x*.67+st.y*.82+3.*patchiness);
        float fill=.22+.78*smoothstep(.27,.96,pool+.55*(rain-.31));
        if(streetFinish==3) diffuseColor.rgb*=mix(vec3(.71,.64,.58),vec3(2.42,1.93,1.43),fill);
        if(kind<.5) diffuseColor.rgb*=.92;
        if(kind>2.5 && kind<3.5) diffuseColor.rgb*=.72;
      `);
  };
  const mesh=new T.Mesh(geo,mat);
  mesh.name='Katedralna';
  mesh.receiveShadow=true;
  return mesh;
}
