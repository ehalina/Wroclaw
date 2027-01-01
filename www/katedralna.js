import {lowerStreetRoof} from './street-roof.js';
import * as T from './vendor/three/three.module.js';
import {groundHeight} from './terrain.js';
import {softShadow} from './soft-shadow.js';

// Street-facing B3 edges keyed by starting X. The central 407F wing
// has a lower eave than the original continuous District block.
const fronts = [
  ['661D8EAD-407F-4602-81CA-CA2E0AA39F59',[59.33,51.17,-12.37],10.51,0xe0d4b8],
  ['2881C5D6-75DC-CEB0-E053-CC2BA8C034D4',[7.7,26.61,33.31],11.44,0xbd8660],
  ['2881C5D6-75DA-CEB0-E053-CC2BA8C034D4',[-13.13,.69],11.41,0xb47d63]
];

export function katedralna(map,maps,finish,district,summer=false) {
  const positions=[], colours=[], indices=[], coords=[];
  const ranges=[];
  let seed=9182;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const limestone=0xe7cba0, oak=0x5d3522, iron=0x493830;
  for (const [id,starts,top,plaster] of fronts) {
    const building=map.buildings.find(b=>b[0]===id);
    if (!building) continue;
    const [,,[ring],base]=building;
    for(const start of starts) {
      const edgeStart=indices.length/3;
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
          coords.push(kind===7?p[2]:p[0],kind===6?p[2]*1.48:p[1]-base,kind);
        }
        indices.push(i,i+1,i+2,i,i+2,i+3);
      }
      function box(u,y,w,h,depth,tint,kind=0,back=.07){
        const l=u-w/2,r=u+w/2,t=y+h;
        const a=[l,y,depth],b=[l,t,depth],c=[r,t,depth],d=[r,y,depth];
        quad(a,b,c,d,tint,kind);
        if(back>=depth)return;
        const rear=[a,b,c,d].map(([s,v])=>[s,v,back]);
        if(depth<0) quad(rear[3],rear[2],rear[1],rear[0],tint,kind);
        const face=[a,b,c,d];
        for(let i=0;i<4;i++){
          const j=(i+1)%4;
          quad(face[j],face[i],rear[i],rear[j],tint,kind);
        }
      }
      const count=Math.floor(length/3.45);
      const bay=length/count;
      const north=id===fronts[0][0];
      const split=north && start===51.17;
      const lowStart=5*bay,lowEnd=15*bay;
      if(split && district) lowerStreetRoof(district,[x,z],[dx,dz],lowStart,lowEnd,7.53);

      function roof(a,b,eaves,rise,depth,dormers){
        const ridge=eaves+rise,slate=0x45434a;
        const slope=(u,v)=>[u,eaves+v*rise,.39-v*(depth+.39)];
        quad(slope(a,0),slope(a,1),slope(b,1),slope(b,0),slate,6);
        quad(slope(a,1),[a,eaves,-2*depth], [b,eaves,-2*depth],slope(b,1),slate,6);
        for(const u of [a,b]){
          // Close the party wall down to the neighbouring eave. The short
          // return beside the street also covers the old roof and its lip.
          if(split && eaves>11){
            const side=u===b?u+.012:u-.012;
            quad([side,7.45,.186],[side,eaves,.186],
              [side,eaves,-depth],[side,7.45,-depth],plaster,7);
          }
          const side=u+(u===b ? .009:-.009);
          quad([side,eaves,.39],[side,ridge,-depth],
            [side,eaves,-2*depth],[side,eaves,-depth],plaster,7);
          for(const end of [.39,-2*depth]){
            const rim=u+(u===b ? .025:-.025);
            quad([rim,eaves,end],[rim,eaves-.15,end],
              [rim,ridge-.15,-depth],[rim,ridge,-depth],iron);
          }
        }
        box((a+b)/2,ridge-.07,b-a,.14,-depth+.11,iron,0,-depth-.11);
        for(let u=a+2.25;u<b-1;u+=10.4){
          box(u,ridge-1.6,.81,2.4,-depth+.42,0xba8667,5,-depth-.44);
          box(u,ridge+.8,1,.17,-depth+.52,iron,0,-depth-.53);
        }
        if(!dormers)return;
        for(let u=a+bay/2;u<b;u+=bay){
          const y=eaves+.44;
          box(u,y,1.39,1.87,-.33,0x8c8275,0,-2.62);
          box(u,y+.12,1.01,1.61,-.26,0x313337,3,-.33);
          for(const s of [-1,0,1]) box(u+s*.51,y+.1,.074,1.66,-.19,limestone,0,-.31);
          box(u,y+1.19,1.02,.08,-.2,limestone,0,-.27);
          box(u,y+1.86,1.57,.14,-.18,slate,0,-2.68);
        }
      }

      function wing(first,last,top,levels,brick,dormers=false){
        const a=first*bay,b=last*bay,mid=(a+b)/2,width=b-a,step=(top-base)/levels;
        roof(a,b,top,levels===2?5.7:5.95,5.12,dormers);
        box(mid,base-.95,width,top-base+.95,.185,brick?0xc38d71:plaster,brick?5:1,0);
        const plinth=north ? .96:step-.16;
        box(mid,base-.95,width,plinth+.95,.205,north?0x9d8b72:0xa59c8d,1);
        for(const [y,h,d] of [[base+plinth,.095,.25],[top-.34,.11,.25],[top-.23,.16,.32],[top-.07,.07,.41]]){
          box(mid,y,width,h,d,y>top-.1?iron:limestone);
        }
        for(let i=first;i<last;i++){
          const u=(i+.5)*bay;
          for(let level=0;level<levels;level++){
            const gate=split && i===4 && level===0;
            const door=gate || (!level && count>=4 && i===Math.floor(count/2));
            const y=door ? floor(u,.3)-.1 : base+level*step+(level ? .76:1.16);
            const h=door ? step*.84 : step*(level ? .608:.535),w=gate?2.94:door?2.16:1.37;
            box(u,y-.14,w+.34,h+.29,.215,0x534132);
            box(u,y,w,h,.226,door?oak:0x323336,door?0:3);
            const wood=north?0xc0ad8e:0x604735;
            for(const sign of [-1,1]){
              box(u+sign*(w/2+.088),y-.13,.176,h+.26,.36,limestone);
              box(u+sign*(w/2-.039),y,.078,h,.257,wood);
              if(door){
                const boards=gate?11:8;
                for(let j=0;j<boards;j++)box(u+sign*(.07+j*.132),y,.118,h,.25,0x986037);
                for(const v of [.17,h*.48,h-.21])box(u+sign*w*.25,y+v,w*.47,.095,.28,oak);
                box(u+sign*.12,y+1,.045,.24,.31,0xd6983b);
              }else{
                box(u+sign*.34,y,.026,h,.246,wood);
              }
            }
            box(u,y,.072,h,.263,wood);
            if(!door){
              for(const fraction of [0,.23,.47,.71,.97])
                box(u,y+h*fraction,w,fraction===.47 ? .066:.029,.254,wood);
              box(u,y-.13,w+.39,.13,.396,limestone);
            }
            box(u,y+h,w+.35,.135,.36,limestone);
            if(!brick)box(u,y+h+.135,w+.5,.075,.405,limestone);
          }
        }
        for(let u=a+.22;u<b;u+=4*bay){
          box(u,base-.66,.119,top-base+.6,.451,0x655b50,0,.32);
          for(let j=1;j<top-base;j+=2.1) box(u,base+j,.16,.061,.46,iron,0,.32);
        }
      }
      if(split){
        wing(0,5,11.86,3,false,true);
        wing(5,15,7.62,2,true);
        wing(15,count,11.12,3,false);
      }else wing(0,count,top,3,!north || start===-12.37);
      ranges.push({id,first:edgeStart,end:indices.length/3});
      if(summer) continue;
      const leaves=[0xd1701b,0xffbb27,0xa54a11,0xe39c18,0x99912b];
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
  geo.userData.ranges=ranges;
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
          #ifndef LINDENS
          float glint=smoothstep(.29,.64,patchiness+.12*sin(8.*ray.x+st.y)+.07*rain);
          glint*=.34+.66*smoothstep(-.05,.51,ray.y);
          diffuseColor.rgb+=mix(vec3(.02,.015,.013),vec3(.27,.32,.38),sky)*(.27+grain)
            +vec3(.59,.47,.30)*glint;
          #else
          diffuseColor.rgb+=vec3(.11,.14,.17)*sky;
          #endif
        }else if(kind<4.5) diffuseColor.rgb*=1.23;
        else if(kind<5.5){
          vec3 brick=texture2D(clay,st/2.7).rgb;
          diffuseColor.rgb=mix(brick,vec3(dot(brick,vec3(.39,.5,.11))),.52)*(.56+wear);
        }else if(kind<6.5){
          vec2 tile=st/vec2(.215,.29);
          tile.x+=floor(tile.y)*.5;
          vec2 seam=abs(fract(tile+.5)-.5);
          float gap=smoothstep(.01,.08,min(seam.x,seam.y));
          diffuseColor.rgb*=(.55+grain)*(.72+.71*gap+.66*fract(tile.y));
        }else{
          float chip=1.-smoothstep(.241,.269,wear);
          diffuseColor.rgb=mix(diffuseColor.rgb*(.43+1.6*wear),texture2D(clay,st/2.7).rgb,chip);
        }
        #ifdef LINDENS
          if(kind>4.5 && kind<5.5){
            // A muted, lime-pointed brick with darker weathered patches.
            float mortar=smoothstep(.17,.34,texture2D(clay,st/2.7).g);
            diffuseColor.rgb=mix(diffuseColor.rgb*vec3(.79,1.02,1.23),
              vec3(.32,.259,.196),mortar*.42)*(.64+1.12*patchiness);
          }else if(kind>5.5 && kind<6.5){
            diffuseColor.rgb*=vec3(1.26,1.32,1.44)*(.47+1.52*grain);
          }else if(kind>2.5 && kind<3.5){
            vec3 eye=normalize(cameraPosition-wallPoint);
            float light=smoothstep(.02,.49,-eye.y+.21*eye.x+.13*patchiness);
            float curtain=.55+.19*cos(18.*st.x+rain*4.);
            diffuseColor.rgb=mix(diffuseColor.rgb*curtain,vec3(.89,.82,.67),
              light*(.33+.57*grain));
          }else if(kind<1.5 || kind>6.5){
            diffuseColor.rgb*=vec3(.96,1.04,1.08)*(.72+.7*grain);
          }
        #endif
        if(streetFinish==1) diffuseColor.rgb=vec3(.58,.51,.42);
        if(streetFinish==2) diffuseColor.rgb=plain*(.63+grain);
        #ifndef LINDENS
        // Warm reflected light from the street, broken by foliage and reveals.
        float pool=.5+.5*sin(wallPoint.x*.67+st.y*.82+3.*patchiness);
        float fill=.22+.78*smoothstep(.27,.96,pool+.55*(rain-.31));
        if(streetFinish==3) diffuseColor.rgb*=mix(vec3(.71,.64,.58),vec3(1.69,1.54,1.27),fill);
        #else
          // The north side faces the opening towards the square.
          float northSide=1.-smoothstep(-52.,-44.,wallPoint.z-.16*wallPoint.x);
          float openSky=smoothstep(.8,6.6,st.y);
          if(streetFinish==3) diffuseColor.rgb*=mix(.81,1.35+.64*openSky,northSide);
        #endif
        if(kind<.5) diffuseColor.rgb*=.92;
        if(kind>2.5 && kind<3.5) diffuseColor.rgb*=1.38;
      `)
      .replace('#include <opaque_fragment>',`
        #ifdef AVENUE_LIGHT
          if(streetFinish==3){
            vec3 n=transformDirectionByInverseViewMatrix(normal,viewMatrix);
            if(kind>2.5 && kind<3.5) outgoingLight+=windowSun(wallPoint,n,1.);
            else outgoingLight+=diffuseColor.rgb*sunReturn(wallPoint,n);
          }
        #endif
        #include <opaque_fragment>
      `);
  };
  const mesh=new T.Mesh(geo,mat);
  mesh.name='Katedralna';
  mesh.receiveShadow=true;
  return mesh;
}
