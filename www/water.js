import * as THREE from './vendor/three/three.module.js';

// Draw the reflection of the nearest reach only. Distinct Y levels come
// from the actual mesh (Odra and two ponds), not from the camera height.
function banks(mesh) {
  const edges = [];
  const p = mesh.geometry.attributes.position;
  const vertices = new Map();
  for (let i=0;i<p.count;i+=3) {
    for (let k=0;k<3;k++) {
      const a=i+k,b=i+(k+1)%3;
      const x=p.getX(a),z=p.getZ(a);
      const u=p.getX(b),v=p.getZ(b);
      const key=x<u || (x===u && z<v) ? [x,z,u,v].join() : [u,v,x,z].join();
      if (vertices.has(key)) vertices.delete(key);
      else vertices.set(key,[x,z,u-x,v-z,p.getY(a)]);
    }
  }
  for (const [x,z,dx,dz,y] of vertices.values()) {
    const n=Math.ceil(Math.hypot(dx,dz)/7);
    for (let i=0;i<n;i++) edges.push([x+dx*i/n,z+dz*i/n,y]);
  }
  return edges;
}

function waveNoise() {
  let seed=812;
  const bytes=new Uint8Array(128*128*4);
  for (let i=0;i<bytes.length;i++) {
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    bytes[i]=seed>>>24;
  }
  const noise = new THREE.DataTexture(bytes,128,128);
  noise.magFilter=THREE.LinearFilter;
  noise.minFilter=THREE.LinearMipmapLinearFilter;
  noise.generateMipmaps=true;
  noise.wrapS=noise.wrapT=THREE.RepeatWrapping;
  noise.needsUpdate=true;
  return noise;
}

export function riverSurface(mesh) {
  const shore=banks(mesh);
  const target=new THREE.WebGLRenderTarget(384,256);
  const other=new THREE.PerspectiveCamera();
  const noise=waveNoise();
  const uniforms={
    seconds:{value:0},level:{value:-100},reflection:{value:target.texture},waves:{value:noise}
  };
  mesh.material=new THREE.ShaderMaterial({
    uniforms,
    vertexShader:`
      varying vec3 world;
      varying vec4 clip;
      void main() {
        world = position;
        clip = projectionMatrix * modelViewMatrix * vec4(position,1.);
        gl_Position = clip;
      }`,
    fragmentShader:`
      varying vec3 world;
      varying vec4 clip;
      uniform sampler2D reflection, waves;
      uniform float seconds, level;
      void main() {
        vec3 view = cameraPosition-world;
        float dist = length(view);
        view /= max(dist,.01);
        float pond = float(world.y < -5.4 || world.y > -4.);
        vec2 p = world.xz;
        p.x += sin(p.y*.93)*.4;
        float t = seconds * mix(1.,.51,pond);
        vec2 ripple = texture2D(waves,p*vec2(.014,.064)+vec2(.012*t,.016*t)).rg-.5;
        ripple += texture2D(waves,p*vec2(.006,.026)+vec2(-.005*t,.009*t)).ba-.5;
        ripple += .6*(texture2D(waves,p*vec2(.03,.13)+vec2(.01*t,-.021*t)).rg-.5);
        ripple *= 1.-.33*pond;
        float fresnel = pow(1.-clamp(view.y,0.,1.),3.);
        vec3 deep = mix(vec3(.033,.144,.171),vec3(.039,.118,.087),pond);
        vec3 sky = vec3(.54,.65,.64);
        vec3 light = mix(deep,sky,.27+.31*fresnel);
        if (abs(level-world.y)<.06) {
          vec2 uv=clip.xy/clip.w*vec2(.5,-.5)+.5;
          uv += vec2(.013,.039)*ripple;
          vec3 reflected = texture2D(reflection,clamp(uv,.002,.998)).rgb;
          light = mix(deep,reflected,.36+.5*fresnel);
        }
        vec3 normal = normalize(vec3(.19*ripple.x,1.,.39*ripple.y));
        vec3 sun = normalize(vec3(.73,.54,.782));
        float glitter = max(0.,dot(reflect(-view,normal),sun));
        light += vec3(1.,.78,.44)*(pow(glitter,115.)*1.6+pow(glitter,12.)*.18);
        light += (ripple.y*.14+ripple.x*.055)*vec3(.72,.93,1.);
        light = mix(light,vec3(.96,.81,.63),smoothstep(80.,390.,dist));
        gl_FragColor = vec4(max(light,vec3(0.)),1.);
        #include <colorspace_fragment>
      }`
  });

  // Oblique near plane clips land between the reflected eye and the bank.
  // Standard perspective construction (Eric Lengyel, oblique view frustum).
  function capture(renderer,scene,camera,level) {
    other.copy(camera,false);
    other.position.y=2*level-camera.position.y;
    other.rotation.x=-camera.rotation.x;
    other.updateMatrixWorld();
    const plane=new THREE.Plane(new THREE.Vector3(0,1,0),-level+.025)
      .applyMatrix4(other.matrixWorldInverse);
    const clip=new THREE.Vector4(...plane.normal.toArray(),plane.constant);
    const q=new THREE.Vector4(Math.sign(clip.x),Math.sign(clip.y),1,1)
      .applyMatrix4(other.projectionMatrixInverse);
    clip.multiplyScalar(2/clip.dot(q));
    const m=other.projectionMatrix.elements;
    m[2]=clip.x; m[6]=clip.y; m[10]=clip.z+1; m[14]=clip.w;
    other.projectionMatrixInverse.copy(other.projectionMatrix).invert();
    mesh.visible=false;
    const previous=renderer.getRenderTarget();
    try {
      renderer.setRenderTarget(target);
      renderer.render(scene,other);
    } finally {
      renderer.setRenderTarget(previous);
      mesh.visible=true;
    }
  }

  const last=new THREE.Matrix4();
  const pose=new THREE.Matrix4();
  const forward=new THREE.Vector3();
  let dirty=true;
  function update(renderer,scene,camera,refresh) {
    uniforms.seconds.value=(performance.now()*.001)%10000;
    camera.getWorldDirection(forward);
    let distance=65, level=-100;
    for (const [x,z,y] of shore) {
      const dx=x-camera.position.x,dz=z-camera.position.z;
      const d=Math.hypot(dx,dz);
      if (d>=distance || (d>9 && dx*forward.x+dz*forward.z<0)) continue;
      distance=d;
      level=y;
    }
    if (refresh || uniforms.level.value!==level) dirty=true;
    uniforms.level.value=level;
    if (level===-100 || camera.rotation.x>THREE.MathUtils.degToRad(camera.fov*.5)) return false;
    pose.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
    if (dirty || !last.equals(pose)) {
      capture(renderer,scene,camera,level);
      last.copy(pose);
      dirty=false;
    }
    return true;
  }
  return {update, invalidate(){dirty=true;}, textures:[target.texture,noise],
    dispose(){target.dispose();noise.dispose();}};
}
