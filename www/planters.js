import * as T from './vendor/three/three.module.js';

// Mill the long edges of a rail, then cut a different strip of the oak
// texture for each board. Local +X follows the grain before assembly.
export function plank(length,height,depth,offset) {
  const b=.006, h=height/2, d=depth/2;
  const section=new T.Shape();
  section.moveTo(-d+b,-h);
  for(const [x,y] of [[d-b,-h],[d,-h+b],[d,h-b],[d-b,h],[-d+b,h],[-d,h-b],[-d,-h+b]])
    section.lineTo(x,y);
  section.closePath();
  const g=new T.ExtrudeGeometry(section,{depth:length,bevelEnabled:false})
    .translate(0,0,-length/2).rotateY(Math.PI/2);
  const {position:p,normal:n,uv}=g.attributes;
  for(let i=0;i<p.count;i++){
    const across=Math.abs(n.getY(i))>.7 ? p.getZ(i) : p.getY(i);
    const along=Math.abs(n.getX(i))>.7 ? p.getZ(i) : p.getX(i);
    uv.setXY(i,.5+along*.55,.08+.84*offset+across*.88);
  }
  return g;
}

export function oakBox(m,oak) {
  const material=new T.MeshStandardMaterial({map:oak,vertexColors:true,roughness:.93});
  // A single draw includes the dark liner, forged corners and bolt heads.
  material.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
      if(vMapUv.x>=0.){
        #include <map_fragment>
      }
    `);
  };
  function hardware(g,color){
    g.attributes.uv.array.fill(-1);
    m.add(g,color);
  }
  hardware(new T.BoxGeometry(1.63,.37,1.31).translate(0,.085,0),0x302318);
  const oakTints=[0xc4bfc1,0xeee7db,0xfff9ea];
  let seed=0;
  for(let side=0;side<4;side++){
    const angle=side*Math.PI/2;
    const length=side%2 ? 1.28 : 1.72;
    const front=side%2 ? .83 : .67;
    const place=(g,x,y,z)=>g.translate(x,y,z).rotateY(angle);
    for(let i=0;i<3;i++){
      const board=plank(length,.108,.06,(seed++*.618)%1);
      m.add(place(board,0,.009+i*.117,front),oakTints[i]);
    }
    const cap=plank(side%2 ? 1.244:1.76,.043,.1,(seed++*.618)%1);
    m.add(place(cap,0,.326,front+.004),0xfff3da);
    for(const sign of [-1,1]){
      const x=sign*(side%2 ? .638 : .798);
      hardware(place(new T.BoxGeometry(.128,.303,.012),x,.146,front+.035),0x2a2923);
      for(const y of [.048,.242]){
        const bolt=new T.CylinderGeometry(.013,.016,.01,6).rotateX(Math.PI/2);
        hardware(place(bolt,x,y,front+.045),0x75603c);
      }
    }
  }
  return {geometry:m.finish(),material};
}

export function grassPatches(m,atlas) {
  const bed=new T.PlaneGeometry(1.6,1.28,12,10).rotateX(-Math.PI/2);
  const {uv:bedUV,position:bedPos}=bed.attributes;
  for(let i=0;i<bedPos.count;i++){
    bedUV.setXY(i,bedUV.getX(i),.01+.55*bedUV.getY(i));
    bedPos.setY(i,.297+.017*Math.sin(5.3*i));
  }
  m.add(bed,0xfff9d7);
  // Overlapping inclined tufts, fixed to the bed instead of facing the eye.
  // Each leans away from its roots. The outer rows lean toward the trunk.
  for(let i=-4;i<=4;i++) for(let j=-3;j<=3;j++){
    const n=(i+4)*7+j+3;
    const x=i*.168+.022*Math.sin(n*17), z=j*.176+.029*Math.cos(n*13);
    if(Math.hypot(x,z)<.18) continue;
    const tile=(n*5+Math.floor(n/7)*2)%6;
    const height=.174+.049*Math.sin(n*2.7);
    const g=new T.PlaneGeometry(.275+.056*Math.cos(n*5.2),height,2,1);
    const {uv,position:p}=g.attributes;
    for(let k=0;k<uv.count;k++){
      const u=uv.getX(k),v=uv.getY(k);
      uv.setXY(k,(tile%3+.002+.996*u)/3,1-(Math.floor(tile/3)+1-v)*200/960);
      p.setZ(k,v*(u===.5 ? .022 : -.012));
    }
    const edge=Math.abs(i)===4 || Math.abs(j)===3;
    const angle=edge ? Math.atan2(-x,-z)+.24*Math.sin(n) : n*2.4;
    g.translate(0,height/2,0).rotateX(.72+.38*Math.cos(n)).rotateY(angle).translate(x,.279,z);
    m.add(g,new T.Color(0xe0e9ce).multiplyScalar(.54+.17*Math.cos(n*4.6)));
  }
  const geometry=m.finish();
  // Contact shade beneath the trunk and along the inside of the rim.
  const {color,position}=geometry.attributes;
  for(let i=0;i<position.count;i++){
    const x=Math.abs(position.getX(i)),z=Math.abs(position.getZ(i));
    const shade=.38+.62*T.MathUtils.smoothstep(Math.min(.8-x,.64-z,Math.hypot(x,z)-.1),0,.19);
    color.setXYZ(i,color.getX(i)*shade,color.getY(i)*shade,color.getZ(i)*shade);
  }
  atlas.anisotropy=4;
  const material=new T.MeshBasicMaterial({map:atlas,vertexColors:true,side:T.DoubleSide,alphaTest:.53});
  material.onBeforeCompile=shader=>{
    shader.vertexShader=shader.vertexShader.replace('#include <uv_vertex>',`
      #include <uv_vertex>
      // Vary the six tufts per planter while keeping their roots fixed.
      if(vMapUv.y>.58){
        float offset=floor(3.*fract(instanceMatrix[3].x*.371+instanceMatrix[3].z*.23));
        vMapUv.x=fract(vMapUv.x+offset/3.);
      }
    `);
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
      vec4 blades=texture2D(map,vMapUv,-.8);
      // Carry the deep olive of the crowns through the shaded clover.
      // Keep the pale petals and yellow-green tips in the sunlight.
      float green=smoothstep(.002,.055,blades.g-blades.b);
      vec3 olive=vec3(.75,.82,.39)*dot(blades.rgb,vec3(.24,.68,.08));
      diffuseColor.rgb*=mix(blades.rgb,olive,.82*green);
      diffuseColor.a*=blades.a;
    `);
  };
  return {geometry,material};
}
