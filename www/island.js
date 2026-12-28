import * as THREE from './vendor/three/three.module.js';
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

// Subtle paving joints in world metres give a speed cue, including without textures.
function paving(material) {
  material.onBeforeCompile = shader => {
    shader.vertexShader = 'varying vec2 groundXZ;\n' + shader.vertexShader.replace(
      '#include <begin_vertex>', '#include <begin_vertex>\n groundXZ = position.xz;');
    shader.fragmentShader = 'varying vec2 groundXZ;\n' + shader.fragmentShader.replace(
      '#include <color_fragment>', `#include <color_fragment>
      vec2 uvGrid = vec2(groundXZ.x + groundXZ.y*.17,groundXZ.y - groundXZ.x*.17) / vec2(.85,.55);
      vec2 width = fwidth(uvGrid);
      uvGrid.x += .5 * mod(floor(uvGrid.y),2.);
      vec2 d = abs(fract(uvGrid+.5)-.5) / max(width,vec2(.0001));
      float joint = 1.-smoothstep(.0,1.05,min(d.x,d.y));
      float closeUp = 1.-smoothstep(.025,.25,max(width.x,width.y));
      float slab = fract(sin(dot(floor(uvGrid),vec2(12.99,78.233)))*1500.);
      if (diffuseColor.r > diffuseColor.g)
        diffuseColor.rgb *= 1. - closeUp * (joint*.21 + .045*slab);
      `);
  };
}

function river() {
  const surface = new THREE.PlaneGeometry(1850, 1700);
  surface.rotateX(-Math.PI/2);
  const material = new THREE.MeshLambertMaterial({color:0x72a9b5});
  material.onBeforeCompile = shader => {
    shader.vertexShader = 'varying vec2 riverXZ;\n' + shader.vertexShader.replace(
      '#include <begin_vertex>', '#include <begin_vertex>\n riverXZ = position.xz;');
    shader.fragmentShader = 'varying vec2 riverXZ;\n' + shader.fragmentShader.replace(
      '#include <color_fragment>', `#include <color_fragment>
      vec2 p = riverXZ;
      float wave = sin(1.7*p.x + 8.3*p.y + sin(p.x*.6)) * sin(1.25*p.x + 13.*p.y);
      float ripples = (1.-smoothstep(.04,.44, length(fwidth(p))))*smoothstep(.6,.95,wave);
      diffuseColor.rgb += vec3(.32,.23,.13)*ripples;
      `);
  };
  const water = new THREE.Mesh(surface,material);
  water.position.y = -1.5;
  water.receiveShadow = true;
  return water;
}

export async function loadIsland() {
  const [gltf, map] = await Promise.all([
    new GLTFLoader().loadAsync('./island.glb'),
    fetch('./island.json').then(response => {
      if (!response.ok) throw new Error('Missing island map');
      return response.json();
    })
  ]);
  const model = gltf.scene;
  const stone = new THREE.MeshLambertMaterial({ vertexColors:true, side:THREE.DoubleSide });
  const ground = stone.clone();
  paving(ground);
  model.traverse(mesh => {
    if (!mesh.isMesh) return;
    mesh.geometry.computeVertexNormals();
    mesh.material.dispose();
    mesh.material = mesh.name === 'Ground' ? ground : stone;
    mesh.castShadow = mesh.name !== 'Ground';
    mesh.receiveShadow = true;
  });
  model.add(river());
  return {model, map};
}
