import { plank } from './planters.js';
import * as T from './vendor/three/three.module.js';
import { softShadow } from './soft-shadow.js';
import { groundHeight } from './terrain.js';

const half=4, side=1.27, deck=.32;
const iron=0x342d29, bronze=0x99642e, oakTint=0xae6838;
const v=(x,y,z)=>new T.Vector3(x,y,z);

export function terraceOutline([x,z,a]){
  const c=Math.cos(a),s=Math.sin(a);
  return [[-half,-side],[half,-side],[half,side],[-half,side],[-half,-side]]
    .map(([u,w])=>[x+c*u-s*w,z+s*u+c*w]);
}

function furniture(m,x,light){
  const disc=(y,r,h,color)=>m.add(new T.CylinderGeometry(r,r,h,18).translate(x,y,0),color);
  disc(.045,.21,.066,iron);
  disc(.4,.046,.68,iron);
  disc(.64,.082,.062,bronze);
  disc(.73,.41,.068,iron);
  disc(.772,.403,.029,oakTint);
  disc(.814,.067,.04,bronze);
  light(x,.917,0,.066);
  disc(1,.079,.032,bronze);
  for(const sign of [-1,1]){
    const seat=x+sign*.76;
    m.add(new T.CylinderGeometry(.215,.204,.05,12).translate(seat,.46,0),iron);
    m.add(new T.CylinderGeometry(.207,.211,.059,12).translate(seat,.507,0),0xa64529);
    for(const z of [-.141,.141]){
      for(const dx of [-1,1]){
        m.bar(v(seat+.172*dx,0,z*1.14),v(seat+.119*dx,.45,z),.016,iron);
      }
      m.bar(v(seat+sign*.14,.45,z),v(seat+sign*.23,.873,z),.017,iron);
    }
    const back=new T.TorusGeometry(.166,.022,5,16).rotateY(Math.PI/2);
    m.add(back.translate(seat+sign*.225,.8,0),iron);
    m.add(new T.TorusGeometry(.096,.012,4,12).rotateY(Math.PI/2)
      .translate(seat+sign*.224,.8,0),bronze);
    const cup=x+sign*.234;
    m.add(new T.CylinderGeometry(.088,.076,.014,10).translate(cup,.797,.066),0xf4debc);
    m.add(new T.CylinderGeometry(.053,.038,.078,10).translate(cup,.841,.066),0xffead5);
    m.add(new T.CylinderGeometry(.044,.044,.004,10).translate(cup,.881,.066),0x381c0d);
    m.add(new T.TorusGeometry(.024,.007,4,8).translate(cup+sign*.052,.85,.066),0xffe9c2);
  }
}

// A warm centre and a feathered halo on the same camera-facing quad.
// No point lights or per-bulb draw calls.
function bulbs(){
  const mat=new T.MeshBasicMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending});
  mat.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec2 wick;\n'+shader.vertexShader.replace('#include <project_vertex>',`
      #include <project_vertex>
      wick=uv-.5;
      mvPosition.xy+=wick*.66;
      gl_Position=projectionMatrix*mvPosition;
    `);
    shader.fragmentShader='varying vec2 wick;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      float r=dot(wick,wick);
      diffuseColor=vec4(1.,.51,.115,.26*exp(-25.*r)+.43*exp(-130.*r));
    `);
  };
  return mat;
}

export function cafeTerraces(locations,terrain,assembly,batch,oak,leaves){
  const structure=assembly(), plants=assembly(), glow=assembly();
  const {box,bar,add}=structure;
  const items=locations.map(([x,z,a])=>({
    matrix:new T.Matrix4().makeRotationY(-a).setPosition(x,groundHeight(terrain,x,z),z)
  }));
  function light(x,y,z,r){
    add(new T.IcosahedronGeometry(r,1).translate(x,y,z),0xffce68);
    glow.add(new T.PlaneGeometry(0,0).translate(x,y,z),0xffffff);
  }
  let seed=812;
  const random=()=>((seed=seed*16807%2147483647)/2147483647);
  function shrub(x,y,z,r){
    for(let i=0;i<10;i++){
      const a=i*2.4;
      const sprig=new T.PlaneGeometry(r*1.49,r*1.56)
        .rotateX(.9*random()-.45).rotateY(a)
        .translate(x+.31*r*Math.cos(a),y+r*(random()-.48),z+.34*r*Math.sin(a));
      plants.add(sprig,new T.Color().setHSL(.195+random()*.076,.45,.37+random()*.28));
    }
  }
  // Long planters on the railings, with a timber cap and a shadow
  // gap between the upright slats. Turn the grain with each slat.
  function planterBox(x,z,width,depth){
    box(x,.22,z,width-.065,.44,depth-.065,0x1d1714);
    for(const end of [false,true]){
      const span=end ? depth-.064 : width;
      const offset=((end ? width : depth)-.032)/2;
      const count=Math.round(span/.143);
      for(const sign of [-1,1]){
        const place=(u,h)=>[x+(end ? sign*offset:u),h,z+(end ? u:sign*offset)];
        for(let i=0;i<count;i++){
          const u=span*((i+.5)/count-.5);
          board(...place(u,.255),.414,span/count-.003,.032,end,true);
        }
        for(const y of [.052,.47]){
          board(...place(0,y),span+(end ? .004:.046),.064,.068,end);
          for(const dir of [-1,1]){
            const [px,,pz]=place(dir*(span/2-.055),y);
            const axis=end ? v(sign,0,0):v(0,0,sign);
            const start=v(px,y,pz).addScaledVector(axis,.033);
            add(new T.IcosahedronGeometry(.009).translate(start.x,start.y,start.z),0x6a6255);
          }
        }
      }
    }
  }
  function planting(x,z,tree){
    shrub(x,.65,z,.39);
    if(tree){
      bar(v(x,.49,z),v(x+.07,1.69,z),.053,0x563320,.023);
      for(let j=0;j<4;j++){
        const tip=v(x+.28*Math.sin(j*2.4),1.37+.17*j,z+.19*Math.cos(j*2.4));
        bar(v(x,1.01,z),tip,.023,0x563320,.008);
        shrub(tip.x,tip.y,tip.z,.415+.09*random());
      }
    }else{
      for(let j=0;j<13;j++){
        add(new T.IcosahedronGeometry(.034+.024*random()).translate(
          x+.55*(random()-.5),.82+.15*random(),z+.5*(random()-.5)),j%3 ? 0xb8344e:0xffe3ab);
      }
    }
  }
  // Split the eight metre runs at staggered butt joints. Each piece
  // samples its own strip, always inside the clamped oak image.
  let piece=0;
  function board(x,y,z,length,h,d,end=false,upright=false){
    const g=plank(length,h,d,(piece++*.618034)%1);
    const uv=g.attributes.uv;
    for(let i=0;i<uv.count;i++){
      // Reserve [2,3] in U to identify planks in the shared material.
      uv.setX(i,2.5+(uv.getX(i)-.5)*Math.min(.55,1.72/length));
    }
    if(upright) g.rotateZ(Math.PI/2);
    if(end) g.rotateY(Math.PI/2);
    add(g.translate(x,y,z),[0xe5d3c4,0xffeee0,0xceb9a4,0xf4ddc6][piece%4]);
  }
  box(0,-.23,0,7.98,.36,2.48,0x281d18);
  for(let i=0;i<16;i++){
    const split=-1.42+.41*(i*3%8);
    const z=(i-7.5)*.158;
    board(split/2-2,-.022,z,half+split-.006,.046,.152);
    board(split/2+2,-.022,z,half-split-.006,.046,.152);
  }
  for(const sign of [-1,1]){
    for(let i=0;i<4;i++){
      const y=-.058-i*.112;
      board(0,y,side*sign,8,.106,.042);
      board(sign*4.021,y,0,2.58,.106,.042,true);
    }
    for(const x of [-3.88,0,3.88]){
      const z=sign*1.18;
      bar(v(x,0,z),v(x,2.4,z),.033,iron);
      for(const h of [.11,2.15,2.32]) bar(v(x,h,z),v(x,h+.056,z),.055,bronze);
      for(const dir of [-1,1]){
        if(Math.abs(x+dir)>4) continue;
        bar(v(x,1.88,z),v(x+dir*.52,2.39,z),.017,iron);
        add(new T.TorusGeometry(.129,.014,4,16).translate(x+dir*.15,2.24,z),iron);
      }
    }
    box(0,2.39,sign*1.18,7.88,.054,.051,iron);
    const center=sign*2.37;
    planterBox(center,-.986,1.29,.49);
    for(const dx of [-.33,.33]) planting(center+dx,-.986,false);
    planterBox(sign*3.615,0,.446,2.24);
    for(const z of [-.84,0,.84]) planting(sign*3.615,z,z!==0);
    for(const z of [-.52,.52]) shrub(sign*3.62,.76,z,.4);
    for(const h of [.22,.88]) box(sign*3.935,h,0,.045,.045,2.38,iron);
    for(let j=0;j<13;j++) box(sign*3.935,.55,(j-6)*.19,.02,.66,.02,iron);
    for(let j=0;j<8;j++){
      const x=sign*(3.74-.065*j);
      shrub(x,2.31,.91-j*.21,.19+.1*random());
    }
  }
  // Back rail with climbing vines, leaving the aisle side open.
  for(const y of [.15,.89]) box(0,y,1.215,7.86,.043,.039,iron);
  for(let j=0;j<39;j++) box((j-19)*.2,.52,1.215,.018,.74,.018,iron);
  for(const x of [-1.15,1.15]){
    planterBox(x*1.63,1.008,2.88,.335);
    for(const dx of [.99,1.49,1.94]) planting(x+Math.sign(x)*dx,1.03,false);
    for(let i=0;i<6;i++) shrub(x-.65+.26*i,.66+.24*random(),1.04,.39);
    for(const dir of [-1,1]){
      const root=x+.55*dir;
      for(let j=0;j<6;j++){
        const h=1.+j*.216;
        const u=root+.12*Math.sin(2.5*j);
        bar(v(root,h-.21,1.1),v(u,h+.25,1.12),.012,0x5c4c28);
        shrub(u,h,1.11,.16+.15*random());
      }
    }
  }
  for(const x of [-2.48,0,2.48]) furniture(structure,x,light);
  // Pitched linen canopy with scalloped canvas edging and stitched seams.
  for(const sign of [-1,1]){
    for(let i=0;i<24;i++){
      const x=(i-11.5)*.34, tint=i%2 ? 0xf2e5cb:0xe6d2aa;
      add(new T.BoxGeometry(.34,.034,1.46).rotateX(sign*.265).translate(x,2.565,sign*.7),tint);
      const edge=new T.Shape();
      edge.moveTo(-.17,0); edge.lineTo(-.17,-.105);
      edge.quadraticCurveTo(0,-.237,.17,-.105); edge.lineTo(.17,0);
      add(new T.ShapeGeometry(edge,5).translate(x,2.39,sign*1.397),tint);
    }
    for(const start of [-3.88,0]){
      let last=v(start,2.31,sign*1.17);
      for(let j=1;j<=16;j++){
        const t=j/16, x=start+t*3.88, y=2.31-.237*Math.sin(t*Math.PI);
        const point=v(x,y,sign*1.17);
        bar(last,point,.009,iron,.009,3);
        if(j%2){
          bar(point,v(x,y-.07,point.z),.018,bronze);
          light(x,y-.094,point.z,.044);
        }
        last=point;
      }
    }
  }
  // Ivy overhangs the upper rails in irregular strands.
  for(const sign of [-1,1]){
    for(let i=0;i<8;i++){
      const length=2+Math.floor(random()*5);
      const x=sign*2.37+(random()-.5)*1.13;
      const z=(random()-.5)*2.;
      for(let j=0;j<length;j++){
        const y=.58-j*.078;
        const r=.123-j*.01;
        shrub(x+.048*Math.sin(j),y,-1.27,r);
        shrub(sign*3.88,y,z+.04*Math.cos(j),r);
      }
    }
  }
  const main=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide});
  main.onBeforeCompile=shader=>{
    const head='varying vec3 cafe; varying vec2 boardUV;\n';
    shader.vertexShader=head+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\ncafe=position; boardUV=uv;');
    if(oak) shader.uniforms.deckWood={value:oak};
    shader.fragmentShader=head+(oak ? 'uniform sampler2D deckWood;\n#define DECK_WOOD\n':'')+shader.fragmentShader
      .replace('#include <shadowmap_pars_fragment>',softShadow)
      .replace('#include <color_fragment>',`
      #include <color_fragment>
      vec3 local=cafe-vec3(0.,.32,0.);
      float crossGrain=(local.z+.079)/.158;
      float pitch=fwidth(crossGrain);
      if(boardUV.x>1.99){
        #ifdef DECK_WOOD
          vec3 grain=texture2D(deckWood,boardUV-vec2(2.,0.)).rgb;
          // Cool, near-black stain with the same grain response on
          // vertical boxes, deck boards and fascia.
          float fibre=dot(grain,vec3(.45,.44,.11));
          diffuseColor.rgb*=vec3(.011,.011,.014)+fibre*vec3(1.13,1.08,1.15);
        #else
          diffuseColor.rgb*=vec3(.061,.053,.05);
        #endif
        if(local.y>-.006 && local.y<.002){
          // Recessed ribs on the walking face, fading before subpixel aliasing.
          float rib=cos(6.2831853*10.*crossGrain);
          float detail=1.-smoothstep(.019,.059,pitch);
          diffuseColor.rgb*=1.-.39*detail*smoothstep(.15,.95,rib);
        }
      }else if(abs(local.y-.772)<.016 && abs(local.z)<.42){
        #ifdef DECK_WOOD
          vec2 uv=vec2(.5+.73*(local.x-2.48*round(local.x/2.48)),.5+.84*local.z);
          diffuseColor.rgb*=clamp(.24+texture2D(deckWood,uv).rgb*vec3(6.,8.,11.),.32,1.85);
        #endif
      }
      // Approximate pools on the cloth, porcelain and wood in local space.
      vec3 lamp=local-vec3(2.48*clamp(floor(local.x/2.48+.5),-1.,1.),.917,0.);
      float warmth=.65/(1.+18.*dot(lamp,lamp));
      float hem=abs(abs(local.z)-1.17);
      warmth+=.46*exp(-6.*abs(local.y-2.24)-2.*hem);
      totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.51,.19)*warmth;
      if(vColor.r>.99 && vColor.g>.58 && vColor.b<.21)
        totalEmissiveRadiance=vec3(2.7,1.17,.23);
    `);
  };
  const raised=m=>m.finish().translate(0,deck,0);
  batch('Cafe terraces',raised(structure),main,items,87);
  batch('Cafe gardens',raised(plants),new T.MeshLambertMaterial({
    map:leaves,side:T.DoubleSide,alphaTest:.42,vertexColors:true
  }),items,87,false);
  batch('Cafe lights',raised(glow),bulbs(),items,72,false);
}
