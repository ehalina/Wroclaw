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
  function planter(x,z,tree){
    const pot=new T.CylinderGeometry(.268,.195,.46,10);
    add(pot.translate(x,.27,z),iron);
    for(const [y,r] of [[.072,.207],[.423,.264],[.498,.276]]){
      add(new T.TorusGeometry(r,.018,4,12).rotateX(Math.PI/2).translate(x,y,z),bronze);
    }
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4;
      add(new T.TorusGeometry(.081,.011,4,10).scale(.77,1.67,1)
        .rotateX(-.15).translate(0,.248,.239).rotateY(a).translate(x,0,z),0x665342);
    }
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
  box(0,-.214,0,8,.39,side*2,0x462e23);
  for(let i=0;i<16;i++) box(0,-.022,(i-7.5)*.158,8,.046,.152,i%3 ? 0x91542b:0xab693c);
  for(const sign of [-1,1]){
    for(let i=0;i<3;i++) box(0,-.06-i*.111,side*sign,8,.103,.042,0x76452b);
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
    for(const x of [-2.4,2.4]){
      planter(x,sign*.994,false);
      planter(x+.57,sign*.994,false);
    }
    for(const z of [-.94,0,.94]) planter(sign*3.59,z,z!==0);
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
    box(x,.218,1.035,1.54,.425,.36,0x563325);
    box(x,.433,1.035,1.58,.043,.4,bronze);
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
  // Fascia boards cover the cut ends of the deck.
  for(const sign of [-1,1]) for(let j=0;j<4;j++)
    box(sign*4.014,-.053-j*.105,0,.032,.099,2.56,j%2 ? 0x78492d:0x98633e);
  const main=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide});
  main.onBeforeCompile=shader=>{
    const head='varying vec3 cafe;\n';
    shader.vertexShader=head+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\ncafe=position;');
    if(oak) shader.uniforms.deckWood={value:oak};
    shader.fragmentShader=head+(oak ? 'uniform sampler2D deckWood;\n#define DECK_WOOD\n':'')+shader.fragmentShader
      .replace('#include <shadowmap_pars_fragment>',softShadow)
      .replace('#include <color_fragment>',`
      #include <color_fragment>
      vec3 local=cafe-vec3(0.,.32,0.);
      #ifdef DECK_WOOD
        if(local.y<.006 || (abs(local.y-.772)<.016 && abs(local.z)<.42)){
          float along=abs(local.x)>4. ? local.z : local.x;
          vec2 uv=vec2(.39*along,local.z*.82+local.y*1.35);
          vec3 grain=texture2D(deckWood,uv).rgb;
          diffuseColor.rgb*=clamp(.24+grain*vec3(6.,8.,11.),.32,1.85);
        }
      #endif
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
