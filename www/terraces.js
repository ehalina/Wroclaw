import { plank } from './planters.js';
import * as T from './vendor/three/three.module.js';
import { softShadow } from './soft-shadow.js';
import { groundHeight } from './terrain.js';

const half=4, side=1.27, deck=.32;
const iron=0x211e1d;
const v=(x,y,z)=>new T.Vector3(x,y,z);

export function terraceOutline([x,z,a]){
  const c=Math.cos(a),s=Math.sin(a);
  return [[-half,-side],[half,-side],[half,side],[-half,side],[-half,-side]]
    .map(([u,w])=>[x+c*u-s*w,z+s*u+c*w]);
}

function furniture(m,x,board){
  function arc(points,r){
    m.add(new T.TubeGeometry(new T.CatmullRomCurve3(points),12,r,5,false),iron);
  }
  // Bent iron feet, a turned stem and four braces below the oak top.
  for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){
    const at=(d,y)=>v(x+a*d,y,b*d);
    arc([at(.02,.24),at(.105,.11),at(.269,.062),at(.286,.017)],.016);
    arc([at(.02,.48),at(.094,.639),at(.25,.708)],.012);
  }
  m.bar(v(x,.102,0),v(x,.728,0),.034,iron,.027,10);
  for(const y of [.135,.225,.584,.684]){
    m.add(new T.CylinderGeometry(.045,.045,.02,12).translate(x,y,0),iron);
  }
  m.add(new T.CylinderGeometry(.392,.382,.026,40).translate(x,.716,0),iron);
  m.add(new T.CylinderGeometry(.405,.405,.048,40).translate(x,.753,0),0xc59770);
  for(const sign of [-1,1]){
    const seat=x+sign*.76;
    for(const z of [-.155,.155]){
      for(const dx of [-1,1]){
        m.bar(v(seat+.188*dx,.003,z*1.14),v(seat+.144*dx,.442,z),.011,iron,.014);
      }
      m.bar(v(seat-.17,.438,z),v(seat+.17,.438,z),.014,iron);
    }
    for(let i=-2;i<=2;i++) board(seat+i*.074,.461,0,.39,.026,.069,true);
    const back=(d,y,z)=>v(seat+sign*d,y,z);
    for(const dir of [-1,1]){
      arc([back(.144,.44,.155*dir),back(.2,.72,.182*dir),
        back(.227,.87,.151*dir),back(.239,.906,0)],.013);
      arc([back(.154,.47,.12*dir),back(.19,.62,0),back(.221,.784,-.142*dir)],.008);
    }
    arc([back(.211,.793,-.176),back(.232,.806,0),back(.211,.793,.176)],.012);
    const cup=x+sign*.234;
    m.add(new T.CylinderGeometry(.088,.076,.014,10).translate(cup,.786,.066),0xf4debc);
    m.add(new T.CylinderGeometry(.053,.038,.078,10).translate(cup,.832,.066),0xffead5);
    m.add(new T.CylinderGeometry(.044,.044,.004,10).translate(cup,.872,.066),0x381c0d);
    m.add(new T.TorusGeometry(.024,.007,4,8).translate(cup+sign*.052,.841,.066),0xffe9c2);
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
      mvPosition.xy+=wick*.115;
      gl_Position=projectionMatrix*mvPosition;
    `);
    shader.fragmentShader='varying vec2 wick;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      float r=dot(wick,wick);
      diffuseColor=vec4(1.,.68,.34,.105*exp(-32.*r)+.64*exp(-295.*r));
    `);
  };
  return mat;
}

// A single sheet per slope avoids double tinting from a solid glass box.
function amberGlass(){
  const mat=new T.MeshBasicMaterial({
    color:0xffc333,transparent:true,opacity:.46,depthWrite:false,side:T.DoubleSide
  });
  mat.forceSinglePass=true;
  mat.onBeforeCompile=shader=>{
    const head='varying vec3 paneNormal, bounceRay;\n';
    shader.vertexShader=head+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      mat3 frame=mat3(modelMatrix)*mat3(instanceMatrix);
      paneNormal=frame*normal;
      bounceRay=frame*normalize(vec3(.48,.28,.84));
    `);
    shader.fragmentShader=head+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      #ifdef LINDENS
        vec3 ray=normalize(viewRayAir);
        vec3 reflected=reflect(ray,paneNormal);
        float grazing=pow(1.-abs(dot(ray,paneNormal)),4.);
        float sunny=smoothstep(.29,.375,dot(paneNormal,eastSun));
        float cloud=texture2D(weather,reflected.xz*.41+reflected.y*.17).r;
        float through=pow(max(0.,dot(ray,eastSun)),14.);
        float shine=pow(max(0.,dot(reflected,eastSun)),60.);
        // Reflected sunlight from across the street moves over the far slope.
        float alignment=clamp(dot(ray,bounceRay),0.,1.);
        float gleam=pow(alignment,52.);
        float glow=sunny*(.21+.53*through+.77*gleam)+shine*.78;
        diffuseColor.rgb=vec3(.92,.51,.018)*(.57+.57*cloud)
          +vec3(1.,.77,.25)*glow+vec3(.38,.39,.32)*grazing;
        float core=sunny*pow(alignment,870.);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.39,1.08,.72),core);
        diffuseColor.a=clamp(.39+.14*sunny+.24*grazing+.12*glow+.26*core,.36,.91);
      #endif
    `);
  };
  return mat;
}

export function cafeTerraces(locations,terrain,assembly,batch,oak,leaves,creepers){
  const structure=assembly(), plants=assembly(), glow=assembly();
  const {box,bar,add}=structure;
  const items=locations.map(([x,z,a])=>({
    matrix:new T.Matrix4().makeRotationY(-a).setPosition(x,groundHeight(terrain,x,z),z)
  }));
  function light(x,y,z){
    glow.add(new T.PlaneGeometry(0,0).translate(x,y,z),0xffffff);
  }
  let seed=812;
  const random=()=>((seed=seed*16807%2147483647)/2147483647);
  // Bake each cutout into the terrace mesh. No camera-facing transform.
  function vine(cell,x,y,z,w,h,yaw,tint=0xffffff){
    const g=new T.PlaneGeometry(w,h);
    const uv=g.attributes.uv;
    for(let i=0;i<uv.count;i++){
      uv.setXY(i,(cell%2+uv.getX(i))*.5,(1-Math.floor(cell/2)+uv.getY(i))*.5);
    }
    plants.add(g.rotateY(yaw).translate(x,y,z),tint);
  }
  function shrub(x,y,z,r){
    if(creepers){
      const offset=random()*Math.PI;
      for(let i=0;i<3;i++){
        vine(random()<.72 ? 2:1,x,y,z,r*1.95,r*1.86,offset+i*Math.PI/3,0xa2b594);
      }
      return;
    }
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
      for(const h of [.11,2.15,2.32]) bar(v(x,h,z),v(x,h+.056,z),.043,iron);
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
  for(const x of [-2.48,0,2.48]) furniture(structure,x,board);
  const glass=assembly();
  const slope=.265, span=1.4/Math.cos(slope);
  box(0,2.755,0,8.16,.038,.045,iron);
  for(const sign of [-1,1]){
    glass.add(new T.PlaneGeometry(8.16,span).rotateX(-Math.PI/2+sign*slope)
      .translate(0,2.565,sign*.7),0xffffff);
    box(0,2.375,sign*1.4,8.16,.032,.029,iron);
    for(let i=-4;i<=4;i++){
      add(new T.BoxGeometry(.024,.033,span).rotateX(sign*slope)
        .translate(i*1.016,2.565,sign*.7),iron);
    }
    for(let i=0;i<27;i++) light((i-13)*.30,2.348,sign*1.374);
    for(let i=-4;i<=4;i++) light(sign*4.06,2.72-.271*Math.abs(i*.285),i*.285);
  }
  for(const sign of [-1,1]){
    if(creepers){
      // Low spills over the street-facing planters, then the end rails.
      const west=sign<0;
      vine(west?2:3,sign*2.15,.59,-1.29,.94,.96,sign*.08);
      vine(west?3:2,sign*2.72,.53,-1.3,.81,.97,Math.PI-sign*.09);
      for(let i=0;i<3;i++){
        vine(i===1?3:2,sign*3.97,.56,(i-1)*.73,.95,.94+i*.06,Math.PI/2+.065*(i-1));
      }
      vine(2,sign*3.54,.56,-1.23,.86,1.04,sign*.32);
      vine(west?0:1,sign*3.21,1.04,-1.09,1.25,1.31,-sign*.43);
      vine(2,sign*2.9,.61,-1.02,.76,.87,Math.PI/2+sign*.17);
      // Two faces of each climbing plant meet at a fixed corner.
      for(const dir of [-1,1]){
        const cell=dir===sign ? 1:0;
        vine(cell,sign*3.67,1.42,dir*1.13,1.44,2.1,sign*.18);
        vine(1-cell,sign*3.9,1.35,dir*.68,1.32,1.96,Math.PI/2-dir*.15);
        vine(2,sign*3.53,2.04,dir*1.15,.96,.75,dir*.24);
      }
      vine(1,sign*1.69,1.4,1.03,1.42,1.97,sign*.07);
      vine(0,sign*.83,1.23,.99,1.08,1.63,Math.PI-sign*.11);
      continue;
    }
    // Original hanging sprigs for the 3D-only and missing-atlas paths.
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
  // The air pass supplies the same sun projection and motion clock for
  // both materials. Leaves and oak catch the same shifting gaps in shade.
  const filteredLight=`
    #ifdef LINDENS
      vec3 worldPos=viewRayAir+cameraPosition;
      vec2 projected=worldPos.xz-worldPos.y*eastSun.xz/eastSun.y;
      vec2 sway=.016*vec2(sin(secondsAir*.74),cos(secondsAir*.51));
      float sunPatch=texture2D(weather,projected*.39+sway).r;
      float fleck=smoothstep(.57,.74,sunPatch);
      vec3 tint=vec3(1.,.79,.46);
      #ifdef CAFE_GARDEN
        outgoingLight-=(.69-.24*fleck)*reflectedLight.directDiffuse;
        outgoingLight+=diffuseColor.rgb*vec3(1.,.69,.2)*fleck*1.35;
      #else
        // A high reflected beam passes through the golden slope. Project
        // the glazing bars onto the wood, with a soft edge away from the roof.
        float rise=max(0.,2.565-local.y);
        vec2 hit=local.xz+rise*vec2(.52,.32);
        float gap=abs(fract(hit.x/1.016+.5)-.5);
        float paneLight=smoothstep(-.23,.33,hit.y)*(1.-smoothstep(1.26,1.55,hit.y))
          *(1.-smoothstep(3.91,4.2,abs(hit.x)))*smoothstep(.006,.036+.027*rise,gap);
        float spill=paneLight*(.39+2.5*fleck)*smoothstep(.04,.44,rise);
        spill/=1.+2.1*diffuseColor.r;
        outgoingLight-=(.88-.29*fleck)*reflectedLight.directDiffuse;
        outgoingLight+=diffuseColor.rgb*(tint*(.055+.42*fleck)+vec3(1.,.64,.13)*spill);
        float peak=max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b));
        outgoingLight/=1.+1.06*max(0.,peak-.53);
      #endif
    #endif
    #include <opaque_fragment>
  `;
  const main=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide});
  main.onBeforeCompile=shader=>{
    const head='varying vec3 cafe; varying vec2 boardUV;\n';
    shader.vertexShader=head+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\ncafe=position; boardUV=uv;');
    if(oak) shader.uniforms.deckWood={value:oak};
    shader.fragmentShader=head+(oak ? 'uniform sampler2D deckWood;\n#define DECK_WOOD\n':'')+shader.fragmentShader
      .replace('#include <shadowmap_pars_fragment>',softShadow)
      .replace('#include <opaque_fragment>',filteredLight)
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
      }else if(abs(local.y-.753)<.025 && abs(local.z)<.42){
        #ifdef DECK_WOOD
          vec2 uv=vec2(.5+.73*(local.x-2.48*round(local.x/2.48)),.5+.84*local.z);
          diffuseColor.rgb*=clamp(.24+texture2D(deckWood,uv).rgb*vec3(6.,8.,11.),.32,1.85);
        #endif
      }
    `);
  };
  const raised=m=>m.finish().translate(0,deck,0);
  batch('Cafe terraces',raised(structure),main,items,87);
  batch('Cafe glass',raised(glass),amberGlass(),items,87,false).renderOrder=1;
  const garden=new T.MeshLambertMaterial({
    map:creepers || leaves,side:T.DoubleSide,alphaTest:creepers ? .32:.42,vertexColors:true
  });
  if(creepers){
    garden.emissiveMap=creepers;
    garden.emissive.setHex(0x514b41);
  }
  garden.defines={CAFE_GARDEN:1};
  garden.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',filteredLight);
  };
  batch('Cafe gardens',raised(plants),garden,items,87,false);
  batch('Cafe lights',raised(glow),bulbs(),items,72,false).renderOrder=2;
}
