import { lantern, lampMetal, lampPanes } from './lantern.js';
import { fallenLeaves } from './fallen-leaves.js';
import { oakBox, grassPatches } from './planters.js';
import { lindenCards, treeTransition } from './linden-cards.js';
import * as THREE from './vendor/three/three.module.js';
import { mergeGeometries } from './vendor/three/utils/BufferGeometryUtils.js';
import { kerbGeometry, kerbMaterial } from './kerb.js';
import { groundHeight } from './terrain.js';

const iron = 0x343936, trim = 0x5e6256, brass = 0xb48b4e;
const up = new THREE.Vector3(0,1,0);
const vector = (x,y,z) => new THREE.Vector3(x,y,z);

// Build each repeated object once. Materials are shared across its parts.
function assembly() {
  const parts = [];
  function add(shape, color) {
    const n = shape.attributes.position.count;
    if (!shape.index) shape.setIndex(Array.from({length:n},(_,i)=>i));
    const tint = new THREE.Color(color);
    const colors = new Float32Array(3*n);
    for (let i=0; i<n; i++) tint.toArray(colors,3*i);
    shape.setAttribute('color',new THREE.BufferAttribute(colors,3));
    parts.push(shape);
  }
  function bar(a,b,r,color,r2=r,sides=5) {
    const axis = b.clone().sub(a);
    const middle = a.clone().lerp(b,.5);
    const geo = new THREE.CylinderGeometry(r2,r,axis.length(),sides,1,true);
    geo.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(up,axis.normalize()));
    add(geo.translate(middle.x,middle.y,middle.z),color);
  }
  function box(x,y,z,w,h,d,color) {
    add(new THREE.BoxGeometry(w,h,d).translate(x,y,z),color);
  }
  function turned(profile,color,n=8) {
    add(new THREE.LatheGeometry(profile.map(([r,y])=>new THREE.Vector2(r,y)),n),color);
  }
  return { add,bar,box,turned,finish:()=>mergeGeometries(parts) };
}

function rail(low) {
  // A span runs along local X. The foundation and rails follow the slope,
  // while all the balusters stay upright.
  const m=assembly();
  if (!low) m.box(.5,.026,0,1,.29,.26,0x948370);
  const height = low ? .48 : 1.09;
  m.box(0,height*.44,0,.032,height*1.22,.079,iron);
  m.box(0,height-.03,0,.049,.075,.113,trim);
  m.box(0,.14,0,.052,.17,.121,iron);
  m.bar(vector(0,height,0),vector(0,height+.083,0),.048,brass,.004);
  for (const y of [low ? .12:.29,height-.06]) m.box(.5,y,0,1,.043,.054,iron);
  for (let i=0;i<4;i++) {
    const x=i*.25, y=height-.074, bottom=low ? .12:.3;
    m.box(x+.125,(bottom+y)*.5,0,.012,y-bottom,.026,iron);
    const mid=(y+bottom)/2;
    for (const side of [-.125,.125]) {
      const tip=vector(x+.125+side,mid,0);
      m.bar(vector(x+.125,bottom,0),tip,.012,iron,.012,3);
      m.bar(vector(x+.125,y,0),tip,.012,iron,.012,3);
    }
  }
  return m.finish();
}

function trunk() {
  const m=assembly();
  const fork = vector(.029,.31,-.024);
  m.bar(vector(0,-.035,0),vector(-.004,.08,.008),.041,0x483e30,.024,7);
  m.bar(vector(-.004,.076,.008),fork,.024,0x53463b,.017,7);
  m.bar(fork,vector(.065,.82,.036),.019,0x483e32,.006);
  for (let i=0;i<6;i++) {
    const a=i*2.4, x=Math.sin(a), z=Math.cos(a);
    const elbow = vector(x*.117+.027,.395+i*.033,z*.116);
    m.bar(fork,elbow,.015,0x4a3e33,.009);
    m.bar(elbow,vector(x*.2,elbow.y+.185,z*.2),.01,0x514132,.003,4);
    m.bar(elbow,vector(x*.153+z*.08,elbow.y+.126,z*.153-x*.08),.008,0x614d39,.002,3);
  }
  return m.finish();
}

function crown(loose,round=false) {
  // A 3D whorl of leaf sprays around the branches, including the underside.
  // They keep their orientation as the walker goes around or beneath the tree.
  const m=assembly();
  const sprays=round?96:32;
  for (let i=0;i<sprays;i++) {
    const a = i*2.4, y = i/(sprays-1);
    const d = round ? .287*Math.sqrt(1-(2*y-1)**2)+.034*Math.cos(5*a) : loose ? .237*Math.sqrt(1-y*y)+.045*Math.cos(i*5.2) : .163*Math.sqrt(1-(2*y-1)**2);
    const w = (round ? .23 : loose ? .291 : .238)+.051*Math.sin(i*13.2);
    const height=round ? .44+.465*y+.027*Math.sin(3*a) : loose ? .495+.4*y+.049*Math.sin(i*5.7) : .53+.35*y;
    const g = new THREE.PlaneGeometry(w,w*.98,2,2);
    // Curve each spray so the silhouette still reads from the side.
    g.attributes.position.setZ(4,w*.23);
    g.computeVertexNormals();
    g.rotateZ(.43*Math.cos(i*3.1)).rotateX(.76-1.6*y).rotateY(a)
      .translate(d*Math.sin(a)+.045*y,height,d*Math.cos(a));
    m.add(g,new THREE.Color(0xdff4f0).multiplyScalar(.56+y*.75));
  }
  return m.finish();
}

function planter(summer) {
  const m=assembly();
  if(summer){
    m.box(0,.09,0,1.72,.29,1.41,0x443423);
    for(const y of [.04,.18,.28])m.box(0,y,0,1.76,.036,1.45,0x836748);
    for(let i=0;i<32;i++){
      const a=i*2.4,r=.52+.36*Math.cos(i*7.2);
      m.add(new THREE.IcosahedronGeometry(.15).translate(.77*r*Math.sin(a),.31,.64*r*Math.cos(a)),
        i%2?0x566229:0x384323);
    }
    return m.finish();
  }
  m.box(0,.075,0,1.66,.25,1.36,0x685044);
  m.box(0,.198,0,1.74,.07,1.44,0xa48e6e);
  m.box(0,.242,0,1.58,.04,1.27,0x4f4f29);
  for (let i=0;i<18;i++) {
    const a=i*2.4, x=.7*Math.cos(a), z=.52*Math.sin(a);
    m.add(new THREE.IcosahedronGeometry(.17).translate(x,.3,z),i%2?0x637332:0x425931);
    m.add(new THREE.IcosahedronGeometry(.052).translate(x,.456,z),[0xe98a3b,0xcd4930,0xffd871][i%3]);
  }
  return m.finish();
}

function spans(lines, step, terrain, jitter=0) {
  const matrices=[];
  for (const line of lines) {
    for (let i=1;i<line.length;i++) {
      const [x,z]=line[i-1], dx=line[i][0]-x, dz=line[i][1]-z;
      const length=Math.hypot(dx,dz);
      if (length<.01) continue;
      const n = Math.max(1,Math.round(length/step));
      let y=groundHeight(terrain,x,z), t=0;
      for (let j=1;j<=n;j++) {
        // Shift interior joints together, keeping both ends on the path.
        const next=j===n ? 1 : (j+jitter*Math.sin(x*34+z*13+j*5.7+j*j))/n;
        const end=groundHeight(terrain,x+dx*next,z+dz*next);
        matrices.push(new THREE.Matrix4().makeBasis(
          vector(dx*(next-t),end-y,dz*(next-t)),up,vector(-dz/length,0,dx/length)
        ).setPosition(x+dx*t,y,z+dz*t));
        y=end;
        t=next;
      }
    }
  }
  return matrices;
}

function hedgerow() {
  const m=assembly();
  const shape = new THREE.BoxGeometry(1.03,.62,.56).translate(.5,.19,0);
  const uv=shape.attributes.uv;
  for (let i=0;i<uv.count;i++) uv.setXY(i,uv.getX(i)*.56+.22,uv.getY(i)*.42+.3);
  m.add(shape,0xb5c387);
  return m.finish();
}

function reeds() {
  const m=assembly();
  for (let i=0;i<34;i++) {
    const x=Math.sin(i*2.4),z=Math.cos(i*2.4);
    const h=.29+.21*Math.sin(i*7.9);
    const r=.1+.09*Math.sin(i*3.1);
    const leaf=new THREE.BufferGeometry();
    leaf.setAttribute('position',new THREE.Float32BufferAttribute([
      r*x,-.04,r*z, r*x+.016*z,h*.57,r*z-.016*x,
      r*x-.016*z,h*.57,r*z+.016*x, (r+.11)*x,h,(r+.11)*z
    ],3));
    leaf.setIndex([0,1,2,2,1,3]);
    leaf.computeVertexNormals();
    leaf.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(8),2));
    m.add(leaf,[0xb19a48,0x758333,0x85953c,0x51672a][i%4]);
    if (i%10===0) {
      m.bar(vector(r*x,0,r*z),vector(r*x,.55,r*z),.005,0xb09b59,.004,3);
      m.bar(vector(r*x,.53,r*z),vector(r*x,.61,r*z),.013,0x885631,.011,4);
    }
  }
  return m.finish();
}

function contactShadow() {
  const disc = new THREE.CircleGeometry(1,12).rotateX(-Math.PI/2);
  const colors = new Float32Array(4*disc.attributes.position.count);
  colors[3]=.55;
  disc.setAttribute('color',new THREE.BufferAttribute(colors,4));
  return disc;
}

export function streetscape({decor,terrain}, leaves, granite, summer=false, atlas=null, {oak,grass}={}) {
  const group = new THREE.Group();
  const solid = new THREE.MeshLambertMaterial({vertexColors:true});
  const foliage = new THREE.MeshLambertMaterial({
    map:leaves,vertexColors:true,side:THREE.DoubleSide,alphaTest:.47
  });
  foliage.onBeforeCompile=shader=>{
    shader.vertexShader='varying float sunSide;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      vec3 root=instanceMatrix[3].xyz;
      sunSide=dot((mat3(instanceMatrix)*position).xz/instanceMatrix[1].y,vec2(.55,.835))
        +.085*sin(root.x*3.71+root.z);`);
    shader.fragmentShader='varying float sunSide;\n'+shader.fragmentShader;
    shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      #ifdef LINDENS
        float light=smoothstep(.006,.176,diffuseColor.g);
        float yellow=smoothstep(.04,.31,sunSide+.10*light);
        diffuseColor.rgb=diffuseColor.g*mix(vec3(.27,.46,.15),vec3(.91,1.13,.37),light);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(2.46,1.55,.18)*diffuseColor.g,yellow);
      #endif
      #ifdef AUTUMN
        float pigment=diffuseColor.g;
        float amber=smoothstep(.04,.26,pigment);
        diffuseColor.rgb=mix(vec3(4.3,1.22,.14),vec3(4.1,2.52,.23),amber)*pigment;
      #endif
    `);
  };
  const bark=new THREE.MeshLambertMaterial({vertexColors:true});
  const updates=[];
  // Populate a compact instance buffer per object type only when changing
  // neighbourhood. No per-frame edits to trees, ironwork or lamp positions.
  function batch(name,geometry,mat,items,range,shadow=true,inner=0) {
    const mesh = new THREE.InstancedMesh(geometry,mat,items.length);
    const flags=atlas && (mat===bark || mat===foliage) ?
      new THREE.InstancedBufferAttribute(new Float32Array(items.length),1) : null;
    if(flags) geometry.setAttribute('streetTree',flags);
    mesh.name=name;
    mesh.receiveShadow=true;
    mesh.castShadow=shadow;
    if(summer && name==='Lindens'){
      // Dense, overlapping sprays otherwise make opaque discs. Group
      // tiny gaps along the same sun ray in the cached depth pass.
      mesh.customDepthMaterial=new THREE.MeshDepthMaterial({
        depthPacking:THREE.RGBADepthPacking,map:leaves,alphaTest:.5,side:THREE.DoubleSide
      });
      mesh.customDepthMaterial.onBeforeCompile=shader=>{
        const varying='varying vec2 canopyPlane;\n';
        shader.vertexShader=varying+shader.vertexShader.replace('#include <project_vertex>',`
          #include <project_vertex>
          vec4 worldLeaf=modelMatrix*instanceMatrix*vec4(transformed,1.);
          canopyPlane=(mat3(viewMatrix)*worldLeaf.xyz).xy;
        `);
        shader.fragmentShader=varying+shader.fragmentShader.replace('#include <alphatest_fragment>',`
          #include <alphatest_fragment>
          vec2 cell=canopyPlane*12.64+8192.;
          vec3 scales=floor(cell.xxx*vec3(1.,.51,.19))+4099.*floor(cell.yyy*vec3(1.,.51,.19));
          uvec3 seed=uvec3(scales)*1664525u+1013904223u;
          seed=(seed^(seed>>16u))*2246822519u;
          vec3 gaps=vec3(seed)/4294967295.;
          if(dot(gaps,vec3(.48,.34,.18))>.706) discard;
        `);
      };
    }
    group.add(mesh);
    const select=(x,z)=>{
      let n=0;
      for (const {matrix,color,street} of items) {
        const pos=matrix.elements;
        const d=(pos[12]-x)**2+(pos[14]-z)**2;
        if (d>range*range || (inner && d<=inner*inner)) continue;
        if(flags) flags.setX(n,street ? 1:0);
        mesh.setMatrixAt(n,matrix);
        if (color) mesh.setColorAt(n,color);
        n++;
      }
      if(flags) flags.needsUpdate=true;
      mesh.count=n;
      mesh.visible=n>0;
      mesh.instanceMatrix.needsUpdate=true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate=true;
      mesh.boundingSphere=null;
    };
    updates.push(select);
  }
  function streetPosition([x,z]) {
    return new THREE.Matrix4().setPosition(x,groundHeight(terrain,x,z),z);
  }
  function along(lines,step) {
    return spans(lines,step,terrain).map(matrix=>({matrix}));
  }
  const clumps=[];
  for (const {matrix} of along(decor.reeds,.37)) {
    const p=new THREE.Vector3().setFromMatrixPosition(matrix);
    const size=.75+.52*Math.sin(p.x*1.4+p.z*.7)+.33*Math.cos(p.z*17-p.x*11);
    if (size<.36) continue;
    clumps.push({matrix:new THREE.Matrix4().makeRotationY(p.x*16+p.z*8)
      .scale(vector(1,size,1)).setPosition(p)});
  }
  batch('Reeds',reeds(),new THREE.MeshLambertMaterial({
    vertexColors:true,side:THREE.DoubleSide
  }),clumps,56,false);
  const lamps=decor.lamps.map(pair=>({matrix:streetPosition(pair)}));
  const shadows=[];
  function shade([x,z],r) {
    const h=groundHeight(terrain,x,z);
    const dx=(groundHeight(terrain,x+r,z)-groundHeight(terrain,x-r,z))*.5;
    const dz=(groundHeight(terrain,x,z+r)-groundHeight(terrain,x,z-r))*.5;
    shadows.push({matrix:new THREE.Matrix4().makeBasis(
      vector(r,dx,0),up,vector(0,dz,r)
    ).setPosition(x,h+.014,z)});
  }
  for (const p of decor.lamps) shade(p,.49);
  for (const p of decor.trees) shade(p,p[3] ? 1.53:p[2]*.147);
  batch('Contact shadows',contactShadow(),new THREE.MeshBasicMaterial({
    vertexColors:true,transparent:true,depthWrite:false
  }),shadows,54,false);
  const metal=lampMetal(granite), glass=lampPanes(granite);
  batch('Lanterns',lantern(assembly()),metal,lamps,60);
  batch('Distant lanterns',lantern(assembly(),true),metal,lamps,154,false,60);
  batch('Lantern glass',glass.geometry,glass.material,lamps,154,false);
  batch('Quay railings',rail(false),solid,along(decor.railing,2.4),134);
  batch('Garden railings',rail(true),solid,along(decor.fence,1.9),93);
  batch('Cut hedges',hedgerow(),new THREE.MeshLambertMaterial({map:leaves,vertexColors:true}),
    along(decor.hedges,1.3),140);
  const stones=spans(decor.curbs,1.04,terrain,.17).map((matrix,i)=>({
    matrix, color:new THREE.Color().setScalar(.86+.14*Math.cos(i*13.4))
  }));
  batch('Kerbstones',kerbGeometry(),kerbMaterial(granite),stones,62);

  if(summer) {
    const fallen=fallenLeaves(decor.trees,terrain);
    batch('Fallen leaves',fallen.geometry,fallen.material,fallen.items,44,false);
  }
  const boxes=[];
  const palette=[0xfff0c3,0xe5e8bd,0xaccda1,0xbed9b8,0xffcb76,0xb8daac];
  const trees=[...decor.trees,...decor.far.map(([x,z,h,y])=>[x,z,h,0,y])].map(([x,z,h,street,y,side,angle],i)=>{
    const base=y ?? groundHeight(terrain,x,z);
    if (street) boxes.push({matrix:new THREE.Matrix4().makeRotationY(angle==null ? (x<70 ? -.17 : .15) : -angle).setPosition(x,base,z)});
    const width=h*(street ? (summer ? .94:.82):1+.29*Math.sin(i*2.7));
    const matrix=new THREE.Matrix4().makeRotationY(i*2.4).scale(vector(width,h,width*.90)).setPosition(x,base,z);
    return {matrix,street,side,angle,color:new THREE.Color(palette[i%palette.length])};
  });
  if(summer && oak && grass) {
    const timber=oakBox(assembly(),oak);
    const plants=grassPatches(assembly(),grass);
    batch('Flower boxes',timber.geometry,timber.material,boxes,78);
    batch('Planter grass',plants.geometry,plants.material,boxes,78,false);
  } else batch('Flower boxes',planter(summer),solid,boxes,78);
  bark.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 wood;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>', '#include <begin_vertex>\n wood=position;');
    shader.fragmentShader='varying vec3 wood;\n'+shader.fragmentShader.replace(
      '#include <color_fragment>',`#include <color_fragment>
        float u=wood.x*2890.+wood.z*2120.+2.*sin(wood.y*53.);
        float grain=sin(u)*cos(.367*u+wood.y*10.)+.5*cos(u*.23-wood.y*42.);
        diffuseColor.rgb *= (.73+.3*grain)*smoothstep(-.125,.132,wood.y);`);
  };
  if(atlas) {
    group.add(lindenCards(atlas,trees.filter(t=>t.street)));
    treeTransition(bark);
    treeTransition(foliage);
  }
  const detail = 94;
  batch('Trunks',trunk(),bark,trees,detail);
  batch('Lindens',crown(false,summer),foliage,trees.filter(t=>t.street),detail);
  batch('Foliage',crown(true),foliage,trees.filter(t=>!t.street),detail);

  // The farther rows need just a trunk and a pair of crossed crowns.
  const farTrees=atlas ? trees.filter(t=>!t.street) : trees;
  const distant = assembly();
  for (const angle of [0,Math.PI/2]) {
    distant.add(new THREE.PlaneGeometry(.74,.67).rotateY(angle).translate(0,.68,0),0xe2edd7);
  }
  batch('Far foliage',distant.finish(),foliage,farTrees,375,false,detail);
  batch('Far trunks',new THREE.CylinderGeometry(.013,.031,.59,4,1,true).translate(0,.26,0),
    new THREE.MeshLambertMaterial({color:0x5e4936}),farTrees,375,false,detail);
  let cx=Infinity, cz=Infinity;
  function refresh(x,z) {
    if ((x-cx)**2+(z-cz)**2<100) return false;
    cx=x; cz=z;
    for (const select of updates) select(x,z);
    return true;
  }
  return {group,refresh};
}
