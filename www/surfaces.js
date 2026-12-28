import * as THREE from './vendor/three/three.module.js';

// Keep a single draw for the pavement. The GLB index is already grouped by
// cell, so a change of view only needs to copy the visible spans of indices.
export function visibleGround(geometry) {
  const {index,userData} = geometry;
  const source = index.array.slice();
  index.setUsage(THREE.DynamicDrawUsage);
  let start=0;
  const cells=userData.cells.map(([count,x,y,z,u,v,w])=>{
    const box=new THREE.Box3(new THREE.Vector3(x,y,z),new THREE.Vector3(u,v,w)).expandByScalar(.01);
    const ids=source.subarray(start,start+count);
    start+=count;
    return {box,ids,visible:false};
  });
  const frustum=new THREE.Frustum(), vp=new THREE.Matrix4();
  geometry.setDrawRange(0,0);
  return camera => {
    frustum.setFromProjectionMatrix(vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
    let changed=false;
    for (const cell of cells) {
      const visible=frustum.intersectsBox(cell.box);
      if (visible!==cell.visible) changed=true;
      cell.visible=visible;
    }
    if (!changed) return;
    let count=0;
    for (const {ids,visible} of cells) {
      if (!visible) continue;
      index.array.set(ids,count);
      count+=ids.length;
    }
    geometry.setDrawRange(0,count);
    if (count) {
      index.clearUpdateRanges();
      index.addUpdateRange(0,count);
      index.needsUpdate=true;
    }
  };
}

// Texture coordinates are in local metres. Keep the same density through
// intersections, across terrain triangles and after a camera jump.
export async function surfaceMaps() {
  const loader = new THREE.TextureLoader();
  const [stone,lawn,leaves] = await Promise.all([
    loader.loadAsync('./environment/stone.webp'),
    loader.loadAsync('./environment/lawn.webp'),
    loader.loadAsync('./environment/canopy.webp')
  ]);
  for (const map of [stone, lawn, leaves]) {
    map.colorSpace = THREE.SRGBColorSpace;
    if (map !== leaves) {
      map.wrapS = map.wrapT = THREE.RepeatWrapping;
      map.anisotropy = 4;
    }
  }
  return {stone,lawn,leaves};
}

export function bridgeDeck({stone}) {
  const mat = new THREE.MeshLambertMaterial({map:stone,vertexColors:true,side:THREE.DoubleSide});
  mat.onBeforeCompile = shader => {
    shader.vertexShader = 'attribute float _surface; varying float deck;\n'+shader.vertexShader
      .replace('#include <uv_vertex>',`#include <uv_vertex>
        deck = _surface;
        vMapUv = vec2(position.z-position.x*.169,position.x+position.z*.169)*.31;`);
    shader.fragmentShader = 'varying float deck;\n'+shader.fragmentShader
      .replace('#include <map_fragment>', '')
      .replace('#include <color_fragment>',`#include <color_fragment>
        if (deck>.5) diffuseColor.rgb = texture2D(map,vMapUv).rgb;`);
  };
  return mat;
}

// _surface in the GLB: yard, carriageway, gutter, edging, garden path,
// grass, sidewalk slabs, vertical quay. All three corners share the same ID.
export function paving({stone,lawn}) {
  const material = new THREE.MeshLambertMaterial({map:stone,side:THREE.DoubleSide});
  material.onBeforeCompile = shader => {
    shader.uniforms.lawn = {value:lawn};
    const varying = 'varying vec3 site; varying float surface;\n';
    shader.vertexShader = varying+'attribute float _surface;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>', '#include <begin_vertex>\n site = position; surface = _surface;');
    // Four ordinary depth reads also work on devices without usable hardware
    // PCF. Interpolate the visibility values, never the depth itself.
    const shadow = THREE.ShaderChunk.shadowmap_pars_fragment.replace(
      'shadow = step( shadowCoord.z, depth );',`
        vec2 texel=shadowCoord.xy*shadowMapSize-.5;
        vec2 uv0=(floor(texel)+.5)/shadowMapSize;
        vec2 w=fract(texel);
        vec4 visibility=step(vec4(shadowCoord.z),vec4(
          textureLod(shadowMap,uv0,0.).r,
          textureLod(shadowMap,uv0+vec2(1.,0.)/shadowMapSize,0.).r,
          textureLod(shadowMap,uv0+vec2(0.,1.)/shadowMapSize,0.).r,
          textureLod(shadowMap,uv0+1./shadowMapSize,0.).r));
        shadow=mix(mix(visibility.x,visibility.y,w.x),mix(visibility.z,visibility.w,w.x),w.y);`);
    shader.fragmentShader = varying+'uniform sampler2D lawn;\n'+shader.fragmentShader
      .replace('#include <shadowmap_pars_fragment>',shadow)
      .replace('#include <map_fragment>', `
        vec2 p = vec2(site.x + site.z*.169, site.z - site.x*.169);
        float depth = length(vViewPosition);
        float wash = sin(p.x*.33+p.y*.48)*sin(p.y*.82-p.x*.21);
        vec2 bend = vec2(sin(p.y*2.+wash)+sin(p.x*.67), sin(p.x*1.63)+cos(p.y*.29))*.014;
        float grass = float(abs(surface-5.)<.25);
        float slab = float(abs(surface-6.)<.25);
        float gutter = float(abs(surface-2.)<.25);
        float road = float(abs(surface-1.)<.25);
        float quay = float(surface>6.75);
        vec2 uv = mix(p+bend,(p+bend).yx,road) * mix(.429,.31,road);
        uv = mix(uv,vec2(p.y,p.x)*.59,gutter);
        uv = mix(uv,vec2(site.x+site.z,site.y)*vec2(.22,.25),quay);
        vec3 granite = texture2D(map,uv).rgb;
        float lum = dot(granite,vec3(.27,.6,.13));
        vec3 pavingColor = mix(granite,lum*vec3(1.,.96,.93),.26);
        pavingColor *= mix(vec3(1.48,1.42,1.28),vec3(.9,.92,1.04),road);
        pavingColor *= 1.-gutter*.64;
        if (slab>.5) {
          vec2 co = p/vec2(.79,.62);
          vec2 d = abs(fract(co+.5)-.5) / max(fwidth(co),vec2(.001));
          float edge = smoothstep(.16,1.3,min(d.x,d.y)) * .45 + .55;
          float tone = .96+.04*sin(dot(floor(co),vec2(57.3,19.41)));
          pavingColor = vec3(.51,.443,.36) * (lum*.53+.88)*tone*mix(edge,1.,smoothstep(8.,30.,depth));
        }
        if (grass>.5) {
          vec3 blades = texture2D(lawn,(p+bend)*.365).rgb;
          vec3 patches = texture2D(lawn,vec2(-p.y,p.x)*.093).rgb;
          pavingColor = mix(blades,patches,.22)*vec3(.87,.86,1.2);
          pavingColor *= (1.+.2*wash);
        }
        diffuseColor.rgb = pavingColor*(.99+.078*wash);
      `)
      .replace('#include <opaque_fragment>', `
        // Uneven sheen of well worn granite towards the morning light.
        vec3 ray = transformDirectionByInverseViewMatrix(normalize(-vViewPosition),viewMatrix);
        float lobe = pow(max(0.,dot(reflect(ray,vec3(0.,1.,0.)),normalize(vec3(.73,.54,.782)))),12.);
        float exposed = smoothstep(.035,.19,reflectedLight.directDiffuse.r);
        outgoingLight += vec3(1.,.79,.47)*lobe*lum*exposed*.86*(1.-grass)*(1.-quay);
        #include <opaque_fragment>
      `);
  };
  return material;
}
