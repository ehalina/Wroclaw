import * as THREE from 'three';
import { OrbitControls } from 'orbit';
import { cathedralMaps, cathedralMaterial } from 'cathedral';

function geometry(attributes) {
  const shape = new THREE.BufferGeometry();
  const types = {Float32Array,Uint32Array,Uint16Array,Uint8Array};
  for (const [name,[type,size,normalized,base64]] of Object.entries(attributes)) {
    const bytes = Uint8Array.from(atob(base64),c=>c.charCodeAt(0));
    const attr = new THREE.BufferAttribute(new types[type](bytes.buffer),size,normalized);
    if (name==='index') shape.setIndex(attr);
    else shape.setAttribute(name,attr);
  }
  shape.computeVertexNormals();
  return shape;
}

const canvas = document.querySelector('canvas');
const status = document.querySelector('#status');
const buttons = [...document.querySelectorAll('#modes button')];
const presets = [...document.querySelectorAll('#views button')];
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(32,1,.05,1100);
const vector = (...v) => new THREE.Vector3(...v);
const city = (u,y,v) => vector(u,y,v).applyAxisAngle(vector(0,1,0),.208).add(vector(71.85,.05,-28.25));

async function openViewer() {
  const renderer = new THREE.WebGLRenderer({canvas,alpha:true,antialias:true});
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.BasicShadowMap;
  renderer.shadowMap.autoUpdate = false;
  const sun = new THREE.DirectionalLight(0xffdda7,4.1);
  sun.castShadow = true;
  sun.target.position.copy(city(44,34,0));
  sun.position.copy(sun.target.position).add(vector(365,270,391));
  Object.assign(sun.shadow.camera,{left:-81,right:81,top:81,bottom:-81,near:20,far:920});
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.mapSize.set(2048,2048);
  sun.shadow.normalBias = .05;
  sun.shadow.bias = -.000075;
  const bounce = new THREE.DirectionalLight(0xffd7a3,.72);
  bounce.position.set(-5,3,-2);
  scene.add(sun,sun.target,bounce,new THREE.HemisphereLight(0xd3e4ff,0xffe0c3,1.76));
  const contact = new THREE.Mesh(new THREE.PlaneGeometry(410,410),
    new THREE.ShadowMaterial({opacity:.17,color:0x102331}));
  contact.material.onBeforeCompile = shader => {
    shader.vertexShader = 'varying vec2 floorCoord;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>', '#include <begin_vertex>\nfloorCoord=position.xy;');
    shader.fragmentShader = 'varying vec2 floorCoord;\n'+shader.fragmentShader.replace(
      'opacity *', '(1.-smoothstep(26.,77.,length(floorCoord))) * opacity *');
  };
  contact.rotation.x = -Math.PI/2;
  contact.position.copy(city(43,-.1,0));
  contact.receiveShadow = true;
  scene.add(contact);

  const model = geometry(data.current);
  const old = geometry(data.previous);
  const maps = await cathedralMaps(data.maps);
  if (!maps) throw new Error('WebP');
  const paint = {value:true};
  const neutral = new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});
  const skin = cathedralMaterial(maps,paint);
  const cathedral = new THREE.Mesh(model,skin);
  cathedral.castShadow = cathedral.receiveShadow = true;
  scene.add(cathedral);
  const orbit = new OrbitControls(camera,canvas);
  orbit.minDistance = .7;
  orbit.maxDistance = 650;
  orbit.maxPolarAngle = Math.PI*.498;
  orbit.zoomToCursor = true;

  let frame = 0;
  function redraw() {
    if (!frame) frame = requestAnimationFrame(() => {
      frame = 0;
      renderer.render(scene,camera);
    });
  }
  function select(set,i) {
    set.forEach((element,k)=>element.setAttribute('aria-pressed',String(i===k)));
  }
  function mode(index) {
    select(buttons,index);
    const shape = index===0 ? old : model;
    if (shape!==cathedral.geometry) renderer.shadowMap.needsUpdate = true;
    cathedral.geometry = shape;
    cathedral.material = index<2 ? neutral : skin;
    paint.value = index===3;
    redraw();
  }
  const views = [
    // target in cathedral metres, eye direction, framed width and height
    [[36,39,0],[-.87,.39,1],113,126],
    [[-1.6,6.65,0],[-1,.068,-.1],15,15.1],
    [[42,15,-4],[-.28,.21,-1],115,68],
    [[42,15,5],[.22,.27,1],115,69],
    [[79,13,0],[1,.27,.54],60,44],
    [[31,25,0],[0,1,.03],143,89]
  ];
  let active;
  function pose(i) {
    active=i;
    select(presets,i);
    const [target,direction,w,h]=views[i];
    orbit.target.copy(city(...target));
    const distance = Math.max(w/camera.aspect,h)*.5/Math.tan(camera.fov*Math.PI/360);
    camera.position.copy(orbit.target).addScaledVector(
      vector(...direction).applyAxisAngle(vector(0,1,0),.208).normalize(),distance);
    orbit.update();
    redraw();
  }
  function resize() {
    const {clientWidth:w,clientHeight:h} = canvas;
    if (!w || !h) return;
    renderer.setPixelRatio(Math.min(2,devicePixelRatio,Math.sqrt(2700000/(w*h))));
    renderer.setSize(w,h,false);
    camera.aspect = w/h;
    camera.updateProjectionMatrix();
    if (active>=0) pose(active);
    else redraw();
  }
  function manual() {
    active=-1;
    select(presets,-1);
  }
  orbit.addEventListener('change',redraw);
  orbit.addEventListener('start',manual);
  canvas.ondblclick = e => {
    const box = canvas.getBoundingClientRect();
    const ray = new THREE.Raycaster();
    ray.setFromCamera({x:2*(e.clientX-box.left)/box.width-1,y:1-2*(e.clientY-box.top)/box.height},camera);
    const hit = ray.intersectObject(cathedral)[0];
    if (!hit) return;
    manual();
    orbit.target.copy(hit.point);
    camera.position.lerp(hit.point,.57);
    orbit.update();
  };
  buttons.forEach((item,i)=>{ item.onclick=()=>mode(i); });
  presets.forEach((item,i)=>{ item.onclick=()=>pose(i); });
  window.addEventListener('keydown',e=>{
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (/^[0123]$/.test(e.key)) mode(Number(e.key));
    if (e.key==='Home') pose(0);
  });
  new ResizeObserver(resize).observe(canvas);
  renderer.shadowMap.needsUpdate = true;
  resize();
  pose(0);
  mode(3);
  status.hidden=true;
}
openViewer().catch(error=>{
  console.error(error);
  status.textContent='Не удалось открыть модель. Для просмотра нужны WebGL 2 и WebP.';
});
