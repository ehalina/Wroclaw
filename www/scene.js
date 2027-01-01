import { roadLift } from './road-profile.js';
import { buildingPicker } from './building-picker.js';
import { lightMode, morningAir } from './air.js';
import { textureBytes } from './diagnostics.js';
import * as THREE from './vendor/three/three.module.js';
import { loadIsland, views } from './island.js';
import { islandWalls } from './walk.js';
import { createControls } from './controls.js';
import { loadAtlas, createFacades, inspectFacade } from './facades.js';
import { groundHeight } from './terrain.js';
import { visibleGround } from './surfaces.js';

const eyeHeight = 1.65;

// Fixed inspection views, including the author's original direction in PLAN.md.
const northX = 90.12530221466437, northZ = -75.04284682569686;
const cathedralViews = new Map([
  ['planter', { x:.51, z:-51.62, target:[1.96,-53.19], pitch:-.56 }],
  ['avenue', { x:-98, z:-84.42, target:[-45,-59], pitch:.10 }],
  ['lantern', { x:8.25, z:-49.33, target:[10.75,-51.19], pitch:.08 }],
  ['puddles', { x:-13.46, z:-53.97, target:[-6,-50.53], pitch:-.29 }],
  ['glint', { x:12, z:-46, target:[32,-42], pitch:-.32 }],
  ['leaves', { x:10, z:-49.1, target:[14,-49.6], pitch:-.5 }],
  ['lindens', { x:3.6, z:-46.8, target:[73,-34], pitch:.35 }],
  ['gables', { x:1, z:-47, target:[73,-30], pitch:.29 }],
  ['street', { x:23.46795465707999, z:-45.88158639680884,
    target:[23.46795465707999+.8475893248161683,-45.88158639680884+.28167927310282775],
    pitch:Math.asin(.4497211620125681) }],
  ['autumn', { x:42.71587085395266, z:-37.91825187949025,
    target:[42.71587085395266+.8020573396864625,-37.91825187949025+.1279858094581683],
    pitch:Math.asin(.583372656569034) }],
  ['brick', { x:24.467015708097257, z:-43.848557551530355,
    target:[24.467015708097257+.8156246597447406,-43.848557551530355+.1856201196706964],
    pitch:Math.asin(.5479977970664778) }],
  ['west', { ...views[0], pitch:.38 }],
  ['masonry', { x:66.75, z:-36.9, target:[69,-38.4], pitch:.15 }],
  ['buttress', { x:64, z:-44, target:[68,-39.4], pitch:.43 }],
  ['portal', { x:60, z:-26, target:[70,-28], pitch:.48 }],
  ['north', { x:northX, z:northZ, target:[northX+.25643957853772037,northZ+.8302976683817096],
    pitch:Math.asin(.4948176678730189) }],
  ['south', { x:111, z:-11, target:[91,-22], pitch:.38 }],
  ['east', { x:175, z:-24, target:[157,-42], pitch:.35 }]
]);

// Only sample continuous frames. Waiting at a viewpoint, a pause and the
// slower timer for ripples must never count against the device.
export function pixelBudget() {
  const limits=[540000,900000,1440000];
  let tier=2,slow=0,fast=0,last;
  return {
    get pixels(){ return limits[tier]; },
    sample(now,continuous) {
      const gap=now-last;
      last=continuous ? now : undefined;
      slow=continuous && gap>42 && gap<750 ? slow+1 : 0;
      fast=continuous && gap>0 && gap<20 ? fast+1 : 0;
      if (slow>=6 && tier>0) tier=gap>75 ? 0 : tier-1;
      else if (fast>=180 && tier<2) tier++;
      else return false;
      slow=fast=0;
      return true;
    }
  };
}

function morningSky(sun) {
  const sky = new THREE.SphereGeometry(1200, 72, 48);
  const position = sky.getAttribute('position');
  const colors = [];
  const direction = new THREE.Vector3();
  const zenith = new THREE.Color(0x437fae);
  const horizon = new THREE.Color(0xffe7bd);
  const glow = new THREE.Color(0xffc56d);
  for (let i = 0; i < position.count; i++) {
    direction.fromBufferAttribute(position, i).normalize();
    const altitude = Math.min(1, Math.max(0, direction.y * 1.48));
    const light = Math.max(0, direction.dot(sun));
    const color = horizon.clone().lerp(zenith, Math.pow(altitude, .39));
    color.lerp(glow,light**22*.49).add(glow.clone().multiplyScalar(light**85*.84));
    colors.push(color.r, color.g, color.b);
  }
  sky.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  return new THREE.Mesh(sky, new THREE.MeshBasicMaterial({
    vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false
  }));
}

export async function createScene(canvas, context, requestFrame) {
  const [{ model, map, water, scenery, maps, showSkin, skin }, atlas] = await Promise.all([loadIsland(),loadAtlas()]);
  const facades = atlas && createFacades(atlas,map);
  const renderer = new THREE.WebGLRenderer({ canvas, context, antialias: true });
  renderer.info.autoReset = false;
  const scene = new THREE.Scene();
  const selectGround = visibleGround(model.getObjectByName('Ground').geometry);
  // Both the eye and the reflected view pass through this hook.
  scene.onBeforeRender = (_renderer,_scene,eye) => selectGround(eye);
  const camera = new THREE.PerspectiveCamera(70, 1, .12, 1500);
  camera.rotation.order = 'YXZ';

  const sunlight = new THREE.DirectionalLight(0xffdda7, 4.1);
  const sunVector = new THREE.Vector3(365,270,391);
  sunlight.position.copy(sunVector);
  sunlight.castShadow = true;
  Object.assign(sunlight.shadow.camera, { left:-81, right:81, top:81, bottom:-81, near:20, far:920 });
  sunlight.shadow.camera.updateProjectionMatrix();
  const shadowSize = Math.min(2048, renderer.capabilities.maxTextureSize);
  sunlight.shadow.mapSize.set(shadowSize, shadowSize);
  sunlight.shadow.normalBias = .05;
  sunlight.shadow.bias = -.000075;
  renderer.shadowMap.enabled = true;
  // The iOS simulator lost the entire sunlit patch with PCF filtering.
  renderer.shadowMap.type = THREE.BasicShadowMap;
  renderer.shadowMap.autoUpdate = false;
  const sky = morningSky(sunlight.position.clone().normalize());
  const bounce = lightMode()===6 ? null : new THREE.DirectionalLight(0xffd7a3, .72);
  if(bounce){
    bounce.position.set(-5,3,-2);
    scene.add(bounce);
  }
  scene.fog = new THREE.Fog(0xffe8c6, 28, 430);
  scene.add(sky,model,scenery.group,sunlight,sunlight.target,
    new THREE.HemisphereLight(0xd3e4ff,0xffe0c3,1.76));
  if (facades) scene.add(facades);
  const pick = buildingPicker(scene,model,facades,map,camera,() => {
    water.invalidate();
    requestFrame();
  });
  const walls = islandWalls(map);
  const budget = pixelBudget();
  const controls = createControls(canvas,camera,walls,requestFrame);
  let waveTimer, screensVisible;
  function stand(x,z) {
    camera.position.set(x, groundHeight(map.terrain,x,z)+roadLift(x,z)+eyeHeight, z);
  }
  function visit(view) {
    controls.reset();
    stand(view.x, view.z);
    const yaw = Math.atan2(view.x-view.target[0],view.z-view.target[1]);
    camera.rotation.set(view.pitch,yaw,0,'YXZ');
    requestFrame();
  }
  const tickAir = morningAir({scene,sky,sunlight,bounce,sunVector,model,maps,facades});
  // Snap the sun projection to its texel grid so small gaps in the
  // canopy keep their world positions after a neighbourhood change.
  const texel=(sunlight.shadow.camera.right-sunlight.shadow.camera.left)/shadowSize;
  const across=new THREE.Vector3().crossVectors(camera.up,sunVector).normalize();
  const vertical=new THREE.Vector3().crossVectors(sunVector,across).normalize();
  visit(views[0]);
  const inspection = cathedralViews.get(new URLSearchParams(location.search).get('katedra'));
  if (facades) facades.visible = false;
  if (inspection) visit(inspection);
  renderer.shadowMap.needsUpdate = true;

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(budget.pixels / (w * h)));
    renderer.setDrawingBufferSize(w, h, dpr);
    camera.aspect = w / h;
    camera.fov = camera.aspect < 1 ? 80 : 71;
    camera.updateProjectionMatrix();
  }

  return {
    resize, visit, pick, map, camera, facades, showSkin,
    // Diagnostics report the surveyed terrain independently of paving.
    get elevation() { return map.terrain.datum + groundHeight(map.terrain,camera.position.x,camera.position.z); },
    inspect(point) { return inspectFacade(facades, model, camera, point); },
    resetInput: controls.reset,
    restore() { renderer.shadowMap.needsUpdate = true; water.invalidate(); },
    resources() {
      const shadow = sunlight.shadow.map;
      const textures = new Set([shadow?.texture, shadow?.depthTexture, ...Object.values(maps),
        ...water.textures].filter(t=>t && renderer.properties.has(t)));
      scene.traverse(mesh => {
        const map = mesh.material?.map;
        if (map && renderer.properties.has(map)) textures.add(map);
      });
      return {
        ...renderer.info.memory,
        estimatedTextureBytes: [...textures].reduce((sum, map) => sum + textureBytes(map), 0),
        devicePixelRatio: window.devicePixelRatio || 1,
        renderPixelRatio: renderer.getPixelRatio()
      };
    },
    render(measuring) {
      clearTimeout(waveTimer);
      const moving=controls.advance();
      if (budget.sample(performance.now(),moving || measuring)) resize();
      if (moving) requestFrame();
      stand(camera.position.x,camera.position.z);
      sky.position.copy(camera.position);
      const {x,z}=camera.position;
      if (scenery.refresh(x,z)) {
        sunlight.target.position.set(x,0,z);
        const aim=sunlight.target.position;
        for(const axis of [across,vertical]){
          const offset=aim.dot(axis);
          aim.addScaledVector(axis,Math.round(offset/texel)*texel-offset);
        }
        sunlight.position.copy(aim).add(sunVector);
        renderer.shadowMap.needsUpdate=true;
      }
      const mist=tickAir(x,z);
      renderer.info.reset();
      const active=water.update(renderer,scene,camera,renderer.shadowMap.needsUpdate ||
        screensVisible!==facades?.visible);
      screensVisible=facades?.visible;
      renderer.render(scene,camera);
      if ((active || mist) && !moving && !measuring && !document.querySelector('dialog[open]')) {
        waveTimer=setTimeout(requestFrame,active ? 45 : 55);
      }
      return renderer.info.render;
    },
    dispose() {
      clearTimeout(waveTimer);
      water.dispose();
      for (const map of Object.values(maps)) map.dispose();
      controls.dispose();
      facades?.material.map.dispose();
      const materials = new Set(skin ? [skin] : []);
      scene.traverse(mesh => {
        if (!mesh.isMesh) return;
        if (mesh.isInstancedMesh) mesh.dispose();
        mesh.geometry.dispose();
        materials.add(mesh.material);
        if(mesh.customDepthMaterial) materials.add(mesh.customDepthMaterial);
      });
      for (const material of materials) material.dispose();
      sunlight.shadow.dispose();
      renderer.dispose();
    }
  };
}
