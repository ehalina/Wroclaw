import { textureBytes } from './diagnostics.js';
import * as THREE from './vendor/three/three.module.js';
import { loadIsland, views } from './island.js';
import { createWalls } from './walk.js';
import { createControls } from './controls.js';
import { loadAtlas, createFacades, inspectFacade } from './facades.js';
import { groundHeight } from './terrain.js';

const eyeHeight = 1.65;

function morningSky(sun) {
  const sky = new THREE.SphereGeometry(1200, 72, 48);
  const position = sky.getAttribute('position');
  const colors = [];
  const direction = new THREE.Vector3();
  const zenith = new THREE.Color(0x518eb6);
  const horizon = new THREE.Color(0xffe7bd);
  const glow = new THREE.Color(0xffc56d);
  for (let i = 0; i < position.count; i++) {
    direction.fromBufferAttribute(position, i).normalize();
    const altitude = Math.min(1, Math.max(0, direction.y * 1.48));
    const light = Math.max(0, direction.dot(sun));
    const color = horizon.clone().lerp(zenith, Math.pow(altitude, .39));
    color.lerp(glow, light ** 14 * .65).add(glow.clone().multiplyScalar(light ** 78 * .86));
    colors.push(color.r, color.g, color.b);
  }
  sky.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  return new THREE.Mesh(sky, new THREE.MeshBasicMaterial({
    vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false
  }));
}

export async function createScene(canvas, context, requestFrame) {
  const [{ model, map }, atlas] = await Promise.all([loadIsland(),loadAtlas()]);
  const facades = atlas && createFacades(atlas,map);
  const renderer = new THREE.WebGLRenderer({ canvas, context, antialias: true });
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(70, 1, .12, 1500);
  camera.rotation.order = 'YXZ';

  const sunlight = new THREE.DirectionalLight(0xffdeaa, 3.15);
  sunlight.position.set(290, 420, 620);
  sunlight.castShadow = true;
  Object.assign(sunlight.shadow.camera, { left: -425, right: 420, top: 360, bottom: -300, near: 10, far: 1530 });
  sunlight.shadow.camera.updateProjectionMatrix();
  const shadowSize = Math.min(2048, renderer.capabilities.maxTextureSize);
  sunlight.shadow.mapSize.set(shadowSize, shadowSize);
  sunlight.shadow.normalBias = .18;
  sunlight.shadow.bias = -.00028;
  renderer.shadowMap.enabled = true;
  // The iOS simulator lost the entire sunlit patch with PCF filtering.
  renderer.shadowMap.type = THREE.BasicShadowMap;
  renderer.shadowMap.autoUpdate = false;
  const sky = morningSky(sunlight.position.clone().normalize());
  const bounce = new THREE.DirectionalLight(0xffd7a3, .72);
  bounce.position.set(-5, 3, -2);
  scene.fog = new THREE.Fog(0xffe8c6, 28, 430);
  scene.add(sky, model, sunlight, bounce, new THREE.HemisphereLight(0xd3e4ff, 0xffe0c3, 1.76));
  if (facades) scene.add(facades);
  const controls = createControls(canvas, camera, createWalls(map.barriers), requestFrame);
  function stand(x,z) {
    camera.position.set(x, groundHeight(map.terrain,x,z)+eyeHeight, z);
  }
  function visit(view) {
    controls.reset();
    stand(view.x, view.z);
    const yaw = Math.atan2(view.x-view.target[0],view.z-view.target[1]);
    camera.rotation.set(view.pitch,yaw,0,'YXZ');
    requestFrame();
  }
  visit(views[0]);
  renderer.shadowMap.needsUpdate = true;

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(1_440_000 / (w * h)));
    renderer.setDrawingBufferSize(w, h, dpr);
    camera.aspect = w / h;
    camera.fov = camera.aspect < 1 ? 80 : 71;
    camera.updateProjectionMatrix();
  }

  return {
    resize, visit, map, camera, facades,
    get elevation() { return map.terrain.datum + camera.position.y - eyeHeight; },
    inspect(point) { return inspectFacade(facades, model, camera, point); },
    resetInput: controls.reset,
    restore() { renderer.shadowMap.needsUpdate = true; },
    resources() {
      const shadow = sunlight.shadow.map;
      const textures = new Set([shadow?.texture, shadow?.depthTexture].filter(Boolean));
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
    render() {
      if (controls.advance()) requestFrame();
      stand(camera.position.x,camera.position.z);
      sky.position.copy(camera.position);
      renderer.render(scene, camera);
      return renderer.info.render;
    },
    dispose() {
      controls.dispose();
      facades?.material.map.dispose();
      scene.traverse(mesh => {
        if (!mesh.isMesh) return;
        mesh.geometry.dispose();
        mesh.material.dispose();
      });
      sunlight.shadow.dispose();
      renderer.dispose();
    }
  };
}
