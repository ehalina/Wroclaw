import * as THREE from './vendor/three/three.module.js';
import { createCourtyard, courtyardObstacles } from './courtyard.js';
import { createControls } from './controls.js';

function morningSky(sun) {
  const sky = new THREE.SphereGeometry(80, 72, 48);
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

export function createScene(canvas, context, requestFrame) {
  const renderer = new THREE.WebGLRenderer({ canvas, context, antialias: true });
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(54, 1, .06, 110);
  camera.rotation.order = 'YXZ';
  const court = createCourtyard();
  const sunlight = new THREE.DirectionalLight(0xffdc98, 4.65);
  sunlight.position.set(8.5, 4.15, -9);
  sunlight.castShadow = true;
  Object.assign(sunlight.shadow.camera, { left: -9, right: 9, top: 7, bottom: -7, near: .5, far: 32 });
  sunlight.shadow.camera.updateProjectionMatrix();
  sunlight.shadow.mapSize.set(2048, 1024);
  sunlight.shadow.normalBias = .008;
  sunlight.shadow.bias = -.00012;
  renderer.shadowMap.enabled = true;
  // The iOS simulator lost the entire sunlit patch with PCF filtering.
  renderer.shadowMap.type = THREE.BasicShadowMap;
  renderer.shadowMap.autoUpdate = false;
  const sky = morningSky(sunlight.position.clone().normalize());
  const bounce = new THREE.DirectionalLight(0xffd7a3, .85);
  bounce.position.set(-5, 3, 2);
  scene.fog = new THREE.Fog(0xffe7bd, 8, 18);
  scene.add(sky, court, sunlight, bounce, new THREE.HemisphereLight(0xcedfff, 0xe7d2c5, 1.48));
  const controls = createControls(canvas, camera, courtyardObstacles(), requestFrame);

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(1_440_000 / (w * h)));
    renderer.setDrawingBufferSize(w, h, dpr);
    camera.aspect = w / h;
    // Keep the entire metre rule and the top of the arch in a portrait frame.
    camera.fov = Math.min(73, Math.max(53, 65 / camera.aspect));
    if (!controls.started) {
      const distance = Math.max(5.8, 3.15 / (camera.aspect * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))));
      camera.position.set(-1.6, 1.6, Math.min(9.7, distance));
      camera.lookAt(.16, 1.86, 0);
    }
    camera.updateProjectionMatrix();
    renderer.shadowMap.needsUpdate = true;
  }

  return {
    resize,
    resetInput: controls.reset,
    render() {
      if (controls.advance()) requestFrame();
      sky.position.copy(camera.position);
      renderer.render(scene, camera);
      return renderer.info.render;
    },
    dispose() {
      controls.dispose();
      for (const mesh of [court, sky]) {
        mesh.geometry.dispose();
        mesh.material.dispose();
      }
      sunlight.shadow.dispose();
      renderer.dispose();
    }
  };
}
