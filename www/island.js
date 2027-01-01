import { cathedralLight } from './cathedral-light.js';
import { crownRoad } from './road-profile.js';
import { lightMode } from './air.js';
import { katedralna } from './katedralna.js';
import * as THREE from './vendor/three/three.module.js';
import { surfaceMaps, paving, bridgeDeck } from './surfaces.js';
import { cathedralMaps, cathedralMaterial } from './cathedral.js';
import { riverSurface } from './water.js';
import { streetscape } from './streetscape.js';
import { GLTFLoader } from './vendor/three/loaders/GLTFLoader.js';

// Coordinates relative to the GeoPackage origin. East is +X and south is +Z.
export const views = [
  { title: 'Кафедральная улица', x: -16, z: -52, target: [73,-29], pitch: .25 },
  { title: 'Площадь у собора', x: 54, z: -35, target: [73,-29], pitch: .34 },
  { title: 'Тумский мост', x: -151, z: -99, target: [-214,-109], pitch: .035 },
  { title: 'Святой Крест', x: -118, z: -167, target: [-58,-127], pitch: .31 },
  { title: 'Ботанический сад', x: 207, z: -175, target: [217,-202], pitch: .03 },
  { title: 'Берег Одры', x: 155, z: 113, target: [153,265], pitch: 0 }
];

export function summerTrees({trees,lindens}) {
  // Replace only the old Katedralna tubs, preserving the other street rows.
  if (!lindens?.length) return trees;
  return trees.filter(([x,z,,street])=>
    !(street && x>=-103 && x<=61.19 && z>=-94 && z<=-30)
  ).concat(lindens);
}

export async function loadIsland() {
  const mode=lightMode();
  const useCards=mode===6 && new URLSearchParams(location.search).get('trees')!=='3d';
  const [gltf, maps, skinMaps, atlas, oak, grass, creepers, map] = await Promise.all([
    new GLTFLoader().loadAsync('./island.glb'),
    surfaceMaps(),
    cathedralMaps(),
    useCards ? new THREE.TextureLoader().loadAsync('./environment/lindens.webp').catch(()=>null) : null,
    mode===6 ? new THREE.TextureLoader().loadAsync('./environment/oak.webp').catch(()=>null) : null,
    mode===6 ? new THREE.TextureLoader().loadAsync('./environment/grass.webp').catch(()=>null) : null,
    useCards ? new THREE.TextureLoader().loadAsync('./environment/creepers.webp').catch(()=>null) : null,
    fetch('./island.json').then(response => {
      if (!response.ok) throw new Error('Missing island map');
      return response.json();
    })
  ]);
  const model = gltf.scene;
  crownRoad(model.getObjectByName('Ground').geometry);
  const stone = new THREE.MeshLambertMaterial({ vertexColors:true, side:THREE.DoubleSide });
  const surfaces = new Map([['Ground',paving(maps)], ['Bridges',bridgeDeck(maps)]]);
  const cathedral = model.getObjectByName('Cathedral');
  const retouch = {value:true};
  let skin, westLight;
  if (skinMaps && cathedral?.geometry.hasAttribute('_masonry') && cathedral.geometry.hasAttribute('uv')) {
    Object.assign(maps,skinMaps);
    if(mode===6) westLight=cathedralLight(cathedral);
    skin = cathedralMaterial(skinMaps,retouch,westLight);
    surfaces.set('Cathedral',skin);
  } else if (skinMaps) {
    for (const map of Object.values(skinMaps)) map.dispose();
  }
  model.traverse(mesh => {
    if (!mesh.isMesh) return;
    if (!mesh.geometry.hasAttribute('normal')) mesh.geometry.computeVertexNormals();
    mesh.material.dispose();
    mesh.material = surfaces.get(mesh.name) || stone;
    mesh.castShadow = mesh.name !== 'Ground' && mesh.name !== 'Water';
    mesh.receiveShadow = true;
    // Let buildings occlude shaded paving and water before sampling textures.
    if (!mesh.castShadow) mesh.renderOrder = 1;
  });
  const water = riverSurface(model.getObjectByName('Water'));
  if (atlas) {
    atlas.colorSpace=THREE.SRGBColorSpace;
    maps.lindens=atlas;
  }
  if(oak) {
    oak.colorSpace=THREE.SRGBColorSpace;
    oak.anisotropy=4;
    maps.oak=oak;
  }
  if(creepers) {
    creepers.colorSpace=THREE.SRGBColorSpace;
    creepers.anisotropy=4;
    maps.creepers=creepers;
  }
  if(grass) {
    grass.colorSpace=THREE.SRGBColorSpace;
    maps.grass=grass;
  }
  // Use the same positions for rendering and the collision grid.
  if(mode===6) map.decor.trees=summerTrees(map.decor);
  const scenery = streetscape(map,maps.leaves,maps.granite,mode===6,atlas,maps);
  const streetFinish = {value:3};
  // The roof cut changes face offsets. Keep the original map immutable.
  model.getObjectByName('District').geometry.userData.ends = map.districtEnds?.slice();
  const fronts = skin && mode>=5 && katedralna(map,maps,streetFinish,model.getObjectByName('District').geometry,mode===6);
  if (fronts) model.add(fronts);
  function showSkin(mode) {
    streetFinish.value = mode;
    retouch.value = mode===3;
    cathedral.material = mode===1 ? stone : skin;
    water.invalidate();
  }
  return {model,map,water,westLight,scenery,maps,showSkin:skin && showSkin,skin};
}
