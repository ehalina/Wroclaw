import * as THREE from './vendor/three/three.module.js';
import { surfaceMaps, paving, bridgeDeck } from './surfaces.js';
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

export async function loadIsland() {
  const [gltf, maps, map] = await Promise.all([
    new GLTFLoader().loadAsync('./island.glb'),
    surfaceMaps(),
    fetch('./island.json').then(response => {
      if (!response.ok) throw new Error('Missing island map');
      return response.json();
    })
  ]);
  const model = gltf.scene;
  const stone = new THREE.MeshLambertMaterial({ vertexColors:true, side:THREE.DoubleSide });
  const surfaces = new Map([['Ground',paving(maps)], ['Bridges',bridgeDeck(maps)]]);
  model.traverse(mesh => {
    if (!mesh.isMesh) return;
    mesh.geometry.computeVertexNormals();
    mesh.material.dispose();
    mesh.material = surfaces.get(mesh.name) || stone;
    mesh.castShadow = mesh.name !== 'Ground' && mesh.name !== 'Water';
    mesh.receiveShadow = true;
    // Let buildings occlude shaded paving and water before sampling textures.
    if (!mesh.castShadow) mesh.renderOrder = 1;
  });
  const water = riverSurface(model.getObjectByName('Water'));
  const scenery = streetscape(map,maps.leaves,maps.granite);
  return {model,map,water,scenery,maps};
}
