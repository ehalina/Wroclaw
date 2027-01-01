import { roadLift, crownRoad } from '../www/road-profile.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PNG } from 'pngjs';
import * as THREE from '../www/vendor/three/three.module.js';
import { GLTFLoader } from '../www/vendor/three/loaders/GLTFLoader.js';
import { summerTrees } from '../www/island.js';
import { streetscape } from '../www/streetscape.js';
import { groundHeight } from '../www/terrain.js';
import { riverSurface } from '../www/water.js';
import { clearTerraces, islandWalls, walk } from '../www/walk.js';
import { visibleGround } from '../www/surfaces.js';
import { pixelBudget } from '../www/scene.js';

const map = JSON.parse(readFileSync(new URL('../www/island.json',import.meta.url)));
const glb = readFileSync(new URL('../www/island.glb',import.meta.url));
const {scene} = await new GLTFLoader().parseAsync(glb.buffer,'');

test('only sustained slow rendering reduces pixel count and smooth motion restores it', () => {
  const budget=pixelBudget();
  let t=0;
  for (let i=0;i<80;i++) budget.sample(t+=65,false);
  assert.equal(budget.pixels,1440000);
  for (let i=0;i<7;i++) budget.sample(t+=45,true);
  assert.equal(budget.pixels,900000);
  for (let i=0;i<7;i++) budget.sample(t+=83,true);
  assert.equal(budget.pixels,540000);
  for (let i=0;i<360;i++) budget.sample(t+=17,true);
  assert.equal(budget.pixels,1440000);
});

test('ground cells bound every triangle and survive turning around and back', () => {
  const g=scene.getObjectByName('Ground').geometry.clone();
  crownRoad(g);
  let offset=0;
  const p=new THREE.Vector3();
  for (const [count,x,y,z,u,v,w] of g.userData.cells) {
    const bounds=new THREE.Box3(new THREE.Vector3(x,y,z),new THREE.Vector3(u,v,w)).expandByScalar(.01);
    assert.equal(count%3,0);
    for (let i=0;i<count;i++) {
      p.fromBufferAttribute(g.attributes.position,g.index.getX(offset++));
      assert(bounds.containsPoint(p));
    }
  }
  assert.equal(offset,g.index.count);
  const select=visibleGround(g);
  const camera=new THREE.PerspectiveCamera(71,1,.12,1500);
  camera.position.set(-16,1.65,-52);
  function view(x) {
    camera.lookAt(x,10,-45);
    camera.updateMatrixWorld();
    select(camera);
    assert(g.drawRange.count>0 && g.drawRange.count<g.index.count);
    return g.index.array.slice(0,g.drawRange.count);
  }
  const forward=view(73);
  assert.notDeepEqual(view(-117),forward);
  assert.deepEqual(view(73),forward);
});

test('terrain and bridge decks keep one surface per triangle across material seams', () => {
  for (const [name,ids] of [['Ground',[0,1,2,3,4,5,6,7]],['Bridges',[0,1]]]) {
    const {index,attributes:{position,_surface}}=scene.getObjectByName(name).geometry;
    assert.equal(_surface.count,position.count);
    assert.deepEqual(new Set(_surface.array),new Set(ids));
    const surface = i => _surface.getX(index ? index.getX(i) : i);
    for (let i=0;i<(index?.count ?? position.count);i+=3) {
      assert.equal(surface(i),surface(i+1));
      assert.equal(surface(i),surface(i+2));
    }
  }
});

test('paving maps have recessed matte joints and differently worn stone faces', () => {
  for (const name of ['setts','fans']) {
    const bytes=readFileSync(new URL('../www/environment/'+name+'.png',import.meta.url));
    const {width,height,data}=PNG.sync.read(bytes);
    let joints=0, faces=0, seamRoughness=0, faceRoughness=0;
    const wear=new Set();
    for (let i=0;i<data.length;i+=4) {
      if (data[i]<60) {
        joints++;
        seamRoughness+=data[i+2];
      } else if (data[i]>170) {
        faces++;
        faceRoughness+=data[i+2];
        wear.add(data[i+2]);
      }
    }
    assert(joints>width*height*.04 && faces>width*height*.3);
    assert(seamRoughness/joints > faceRoughness/faces + 65);
    assert(wear.size>32);
  }
});

test('granite kerbs have bevels and varied lengths without drifting off the surveyed line', () => {
  const granite=new THREE.Texture();
  const decor={...map.decor,curbs:[[[-16,-52],[-5,-52]]]};
  const {group,refresh}=streetscape({...map,decor},new THREE.Texture(),granite);
  refresh(-16,-52);
  const mesh=group.getObjectByName('Kerbstones');
  assert.equal(mesh.material.normalMap,granite);
  const {position,normal,uv}=mesh.geometry.attributes;
  assert.equal(uv.count,position.count);
  const bevels=new Set();
  for (let i=0;i<position.count;i++) {
    if (normal.getY(i)>.4 && normal.getY(i)<.9) bevels.add(Math.sign(normal.getZ(i)));
  }
  assert(bevels.has(-1) && bevels.has(1));
  const matrix=new THREE.Matrix4(), sizes=new Set();
  let x=-16;
  for (let i=0;i<mesh.count;i++) {
    mesh.getMatrixAt(i,matrix);
    assert(Math.abs(matrix.elements[12]-x)<.00001);
    const length=matrix.elements[0];
    sizes.add(Math.round(length*100));
    x+=length;
  }
  assert(sizes.size>3 && Math.abs(x+5)<.00001);
});

test('nearby scenery follows terrain, with one crown per trunk and fewer distant details', () => {
  const {group,refresh}=streetscape(map,new THREE.Texture(),new THREE.Texture());
  const count = name => group.getObjectByName(name).count;
  const matrix = new THREE.Matrix4();
  for (const [x,z,feature] of [[-16,-52,'Lindens'],[155,113,'Quay railings'],
    [207,-175,'Reeds'],[13,61,'Cut hedges'],[95,-1,'Garden railings']]) {
    assert.equal(refresh(x,z),true);
    assert.equal(refresh(x+.1,z),false);
    assert(count(feature)>0);
    assert.equal(count('Lanterns')+count('Distant lanterns'),count('Lantern glass'));
    assert.equal(count('Trunks'),count('Foliage')+count('Lindens'));
    assert.equal(count('Far trunks'),count('Far foliage'));
    assert(count('Far trunks')>0);
    for (const mesh of group.children) {
      assert(mesh.isInstancedMesh);
      for (let i=0;i<mesh.count;i++) {
        mesh.getMatrixAt(i,matrix);
        assert(matrix.elements.every(Number.isFinite));
        if (mesh.name.startsWith('Far ') || mesh.name==='Contact shadows') continue;
        const [a,y,b]=matrix.elements.slice(12);
        assert(Math.abs(y-groundHeight(map.terrain,a,b))<.001,mesh.name);
      }
    }
  }
});

test('simple posts and railings stop a sprint, curbs stay walkable', () => {
  const decor = {trees:[[0,0,9,0],[0,4,6,1]],lamps:[[0,8]],hedges:[],
    railing:[[[0,11],[0,13]]],fence:[[[0,15],[0,17]]],curbs:[[[0,19],[0,21]]]};
  const walls = islandWalls({barriers:[],decor});
  for (const z of [0,4,8,12,16,20]) {
    const p={x:-3,z};
    for (let i=0;i<3;i++) walk(p,0,1,0,.1,walls,true);
    assert(z===20 ? p.x>0 : p.x<=-.4);
  }
});

test('only nearby water reflects the scene, reusing a still view until invalidation', () => {
  const mesh=scene.getObjectByName('Water');
  const water=riverSurface(mesh);
  const camera=new THREE.PerspectiveCamera(71,1,.12,1500);
  camera.rotation.order='YXZ';
  let calls=0,target=null;
  const renderer={
    getRenderTarget:()=>target,
    setRenderTarget:t=>{target=t;},
    render(world,mirror) {
      assert.equal(world,scene);
      assert.equal(mesh.visible,false);
      assert(target.isWebGLRenderTarget);
      assert(mirror.projectionMatrix.elements.every(Number.isFinite));
      calls++;
    }
  };
  const update=()=>water.update(renderer,scene,camera,false);
  camera.position.set(-16,1.65,-52);
  camera.lookAt(73,1.65,-29);
  assert.equal(update(),false);
  assert.equal(calls,0);
  for (const [x,z,t,level] of [[155,113,265,-5.18],[207,-175,-202,-5.69]]) {
    camera.position.set(x,groundHeight(map.terrain,x,z)+1.65,z);
    camera.lookAt(x,camera.position.y,t);
    const before=calls;
    assert(update());
    assert(update());
    assert.equal(calls,before+1);
    assert(Math.abs(mesh.material.uniforms.level.value-level)<.01);
    water.invalidate();
    assert(update());
    assert.equal(calls,before+2);
    assert.equal(mesh.visible,true);
    assert.equal(target,null);
  }
  water.dispose();
});

test('summer tubs clear lamps and leave a continuous run along Katedralna', () => {
  const {trees,lindens,lamps}=map.decor;
  const decor={...map.decor,trees:summerTrees(map.decor)};
  assert.equal(lindens.length,54);
  assert.equal(decor.trees.length,trees.length-11+lindens.length);
  for (const sign of [-1,1]) {
    const row=lindens.filter(t=>t[5]===sign);
    assert.ok(row[0][0]>50 && row.at(-1)[0]<-90);
    for(let i=1;i<row.length;i++){
      const [x,z]=row[i], [u,v]=row[i-1];
      if(sign<0 && x< -82 && u> -79) continue; // side street
      assert.ok(Math.abs(Math.hypot(u-x,v-z)-6)<.45);
    }
  }
  const walls=islandWalls({...map,decor});
  for(const [x,z] of lindens){
    assert.ok(lamps.every(([u,v])=>Math.hypot(u-x,v-z)>2.7));
    assert.ok(walls(x,z).some(w=>w.x===x && w.z===z && w.radius===1.06));
  }
  const point={x:0,z:-48.41};
  for(let i=0;i<20;i++) walk(point,-Math.atan(.17),1,0,.1,walls,true);
  assert.ok(point.x>51 && Math.abs(point.z+48.41-.17*point.x)<.01);
});

test('every selectable district range starts on its own footprint and covers the mesh', () => {
  const {position} = scene.getObjectByName('District').geometry.attributes;
  const blocks = map.buildings.filter(([id]) => !id.includes('-CAA2-'));
  assert.equal(new Set(map.buildings.map(([id]) => id)).size,map.buildings.length);
  assert.equal(map.districtEnds.length,blocks.length);
  let first = 0;
  blocks.forEach(([id,,rings],i) => {
    const end = map.districtEnds[i]*3;
    assert.ok(end>first && end<=position.count,id);
    assert.ok(rings.flat().some(([x,z]) =>
      Math.hypot(position.getX(first)-x,position.getZ(first)-z)<.03),id);
    first = end;
  });
  assert.equal(first,position.count);
});

test('summer linden cards reuse planter positions, keep shadow casters and exclude distant duplicates', () => {
  const decor={...map.decor,trees:summerTrees(map.decor)};
  const street=decor.trees.filter(t=>t[3]);
  const atlas=new THREE.Texture();
  const {group,refresh}=streetscape({...map,decor},new THREE.Texture(),new THREE.Texture(),true,atlas);
  const cards=group.getObjectByName('Linden cards');
  assert.equal(cards.count,street.length);
  const slots=cards.geometry.attributes.treeSlot;
  assert.equal(slots.count,street.length);
  for (const side of [-1,1]) {
    const row=street.map(([x],i)=>({x,tile:slots.getX(i),side:Math.sign(slots.getZ(i))}))
      .filter(t=>t.side===side).sort((a,b)=>a.x-b.x);
    assert.equal(new Set(row.map(t=>t.tile)).size,6);
    row.slice(1).forEach((t,i)=>assert.notEqual(t.tile,row[i].tile));
  }
  assert.equal(cards.material.map,atlas);
  assert.equal(cards.castShadow,false);
  const matrix=new THREE.Matrix4();
  street.forEach(([x,z],i)=>{
    cards.getMatrixAt(i,matrix);
    assert.ok(new THREE.Vector3().setFromMatrixPosition(matrix)
      .distanceTo(new THREE.Vector3(x,groundHeight(map.terrain,x,z),z))<.001);
  });
  refresh(3.6,-46.8);
  const crowns=group.getObjectByName('Lindens');
  assert.ok(crowns.castShadow && crowns.count>0);
  assert.ok(crowns.geometry.attributes.streetTree.array.slice(0,crowns.count).every(v=>v===1));
  assert.equal(group.getObjectByName('Far trunks').instanceMatrix.count,
    decor.trees.length+decor.far.length-street.length);
});

test('summer timber planters and grass use the same positions and stay aligned after a walk',()=>{
  const decor={...map.decor,trees:summerTrees(map.decor)};
  const textures={oak:new THREE.Texture(),grass:new THREE.Texture()};
  const {group,refresh}=streetscape({...map,decor},new THREE.Texture(),new THREE.Texture(),true,null,textures);
  const wood=group.getObjectByName('Flower boxes');
  const cover=group.getObjectByName('Planter grass');
  assert.equal(wood.material.map,textures.oak);
  assert.equal(cover.material.map,textures.grass);
  assert.ok(cover.material.alphaTest>0 && wood.castShadow && !cover.castShadow);
  for(const [x,z] of [[2.55,-51.22],[197,-27],[38,-42]]){
    refresh(x,z);
    const nearby=decor.trees.filter(([u,v,,street])=>street && Math.hypot(u-x,v-z)<=78);
    assert.equal(wood.count,nearby.length);
    assert.equal(cover.count,wood.count);
    assert.deepEqual(cover.instanceMatrix.array,wood.instanceMatrix.array);
    const matrix=new THREE.Matrix4();
    nearby.forEach(([u,v],i)=>{
      wood.getMatrixAt(i,matrix);
      assert.ok(Math.hypot(matrix.elements[12]-u,matrix.elements[14]-v)<.001);
    });
  }
});

test('fallen leaves follow the terrain and stay in place when revisiting the avenue',()=>{
  const decor={...map.decor,trees:summerTrees(map.decor)};
  const {group,refresh}=streetscape({...map,decor},new THREE.Texture(),new THREE.Texture(),true);
  const leaves=group.getObjectByName('Fallen leaves');
  assert.ok(leaves.isInstancedMesh && leaves.receiveShadow && !leaves.castShadow);
  refresh(12,-46);
  const count=leaves.count;
  assert.ok(count>0);
  const positions=leaves.instanceMatrix.array.slice(0,count*16);
  let raised=0, centre=0;
  for(let i=12;i<positions.length;i+=16){
    const [x,y,z]=positions.subarray(i,i+3);
    assert.ok(Math.hypot(x-12,z+46)<=44.001);
    const lift=y-groundHeight(map.terrain,x,z)-roadLift(x,z);
    assert.ok(lift>.005 && lift<.102);
    if(lift>.03) raised++;
    // Straight stretch along the surveyed street axis.
    if(x>0 && Math.abs(z+50.27-(x+10.92)*.1692)<2) centre++;
  }
  assert.ok(raised>count*.05 && centre<count*.03);
  refresh(197,-27);
  assert.equal(leaves.count,0);
  refresh(12,-46);
  assert.equal(leaves.count,count);
  assert.deepEqual(leaves.instanceMatrix.array.slice(0,count*16),positions);
});

test('Katedralna rises smoothly to the centre and leaves both gutters at grade',()=>{
  const x=25.135,z=-44.17;
  const angle=Math.atan2(12.2,72.11);
  const height=d=>roadLift(x-d*Math.sin(angle),z+d*Math.cos(angle));
  assert.ok(Math.abs(height(0)-.16)<1e-6);
  for(const sign of [-1,1]){
    assert.ok(height(0)>height(sign*1.5) && height(sign*1.5)>height(sign*3));
    assert.equal(height(sign*3.4),0);
  }
  assert.equal(roadLift(61.19,-38.07),0);
  const g=scene.getObjectByName('Ground').geometry.clone();
  crownRoad(g);
  const mesh=new THREE.Mesh(g,new THREE.MeshBasicMaterial({side:THREE.DoubleSide}));
  for(let d=-3.2;d<=3.2;d+=.4){
    const u=x-d*Math.sin(angle),v=z+d*Math.cos(angle);
    const ray=new THREE.Raycaster(new THREE.Vector3(u,5,v),new THREE.Vector3(0,-1,0));
    const [hit]=ray.intersectObject(mesh);
    assert.ok(Math.abs(hit.point.y-groundHeight(map.terrain,u,v)-height(d))<.004);
  }
});

test('gas lanterns keep the burner inside the same glass cage at both levels of detail',()=>{
  const {group}=streetscape(map,new THREE.Texture(),new THREE.Texture());
  const near=group.getObjectByName('Lanterns'), far=group.getObjectByName('Distant lanterns');
  const glass=group.getObjectByName('Lantern glass');
  assert.equal(near.material,far.material);
  assert.ok(near.material.isMeshStandardMaterial && glass.material.transparent && !glass.material.depthWrite);
  assert.ok(far.geometry.index.count<near.geometry.index.count/3);
  assert.equal(glass.geometry.parameters.radialSegments,6);
  glass.geometry.computeBoundingBox();
  for(const {geometry} of [near,far]){
    const {position,color}=geometry.attributes;
    let burner=0;
    for(let i=0;i<position.count;i++){
      if(color.getX(i)<.9) continue;
      burner++;
      assert.ok(glass.geometry.boundingBox.containsPoint(new THREE.Vector3().fromBufferAttribute(position,i)));
    }
    assert.ok(burner>0);
  }
});

test('two cafe decks share geometry and stop a sprint without blocking the gap',()=>{
  const walls=islandWalls(map);
  const {group,refresh}=streetscape(map,new THREE.Texture(),new THREE.Texture());
  const locations=map.decor.terraces;
  assert.equal(locations.length,2);
  refresh(-58,-65);
  for(const name of ['Cafe terraces','Cafe gardens','Cafe lights','Cafe glass']){
    const mesh=group.getObjectByName(name);
    assert.equal(mesh.count,2);
    assert.ok(mesh.geometry.attributes.position.array.every(Number.isFinite));
  }
  const glass=group.getObjectByName('Cafe glass');
  assert.equal(glass.material.transparent,true);
  assert.equal(glass.material.depthWrite,false);
  assert.equal(glass.castShadow,false);
  assert.ok(glass.renderOrder>group.getObjectByName('Cafe gardens').renderOrder);
  assert.ok(glass.renderOrder<group.getObjectByName('Cafe lights').renderOrder);
  // The lights hug the eaves and gable edges. Keep the tables clear.
  const lights=group.getObjectByName('Cafe lights').geometry.attributes.position;
  let eaves=false, gables=false;
  for(let i=0;i<lights.count;i++){
    const end=Math.abs(lights.getX(i))>4;
    const edge=Math.abs(lights.getZ(i))>1.3;
    assert.ok((end || edge) && lights.getY(i)>2.6);
    eaves ||= edge;
    gables ||= end;
  }
  assert.ok(eaves && gables);
  // The merged oak pieces use U + 2. Clamping out-of-range UVs
  // would smear the last texel along the deck or planter walls.
  const {uv,position}=group.getObjectByName('Cafe terraces').geometry.attributes;
  let deck=false, planter=false;
  for(let i=0;i<uv.count;i++){
    if(uv.getX(i)<1.99) continue;
    assert.ok(uv.getX(i)>=2 && uv.getX(i)<=3 && uv.getY(i)>=0 && uv.getY(i)<=1);
    deck ||= Math.abs(position.getY(i)-.32)<.002;
    planter ||= position.getY(i)>.7;
  }
  assert.ok(deck && planter);
  for(const [x,z,a] of locations){
    const c=Math.cos(a),s=Math.sin(a);
    const p={x:x+3*s,z:z-3*c};
    walk(p,-a-Math.PI,0,1,.1,walls,true);
    assert.ok(Math.abs((p.x-x)*s-(p.z-z)*c-2.18)<.01);
  }
  const gap={x:-54.7,z:-60.82};
  walk(gap,0,0,0,.1,walls);
  assert.deepEqual(gap,{x:-54.7,z:-60.82});
  refresh(155,113);
  assert.equal(group.getObjectByName('Cafe terraces').count,0);
});

test('café vines keep the same orientation when viewed from opposite sides',()=>{
  const creepers=new THREE.Texture();
  const {group,refresh}=streetscape(map,new THREE.Texture(),new THREE.Texture(),true,null,{creepers});
  const garden=group.getObjectByName('Cafe gardens');
  assert.equal(garden.material.map,creepers);
  refresh(-65,-71);
  assert.equal(garden.count,2);
  const transforms=garden.instanceMatrix.array.slice();
  const positions=garden.geometry.attributes.position.array.slice();
  refresh(-56,-61);
  assert.equal(garden.count,2);
  assert.deepEqual(garden.instanceMatrix.array,transforms);
  assert.deepEqual(garden.geometry.attributes.position.array,positions);
});


test('both solid cafés keep the eye outside foliage at corners, on a sprint and after a jump',()=>{
  const walls=islandWalls({...map,decor:{...map.decor,trees:summerTrees(map.decor)}});
  const {group}=streetscape(map,new THREE.Texture(),new THREE.Texture(),true,null,{creepers:new THREE.Texture()});
  const bounds=new THREE.Box3();
  for(const name of ['Cafe terraces','Cafe gardens','Cafe glass']){
    const g=group.getObjectByName(name).geometry;
    g.computeBoundingBox();
    bounds.union(g.boundingBox);
  }
  for(const [x,z,a] of map.decor.terraces){
    const c=Math.cos(a),s=Math.sin(a);
    function check(p){
      const u=(p.x-x)*c+(p.z-z)*s, v=(p.z-z)*c-(p.x-x)*s;
      const dx=Math.max(0,bounds.min.x-u,u-bounds.max.x);
      const dz=Math.max(0,bounds.min.z-v,v-bounds.max.z);
      assert.ok(Math.hypot(dx,dz)>.65,JSON.stringify({x,z,u,v}));
    }
    const start={x,z};
    clearTerraces(start,walls);
    check(start);
    for(let i=0;i<72;i++){
      const angle=i*Math.PI/36;
      const dx=Math.cos(angle),dz=Math.sin(angle);
      const p={x:x+7*dx,z:z+7*dz};
      for(let j=0;j<5;j++){
        walk(p,0,-dx,dz,.1,walls,true);
        check(p);
      }
    }
  }
});
