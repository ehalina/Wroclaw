import { softShadow } from './soft-shadow.js';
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
  const [stone,lawn,leaves,setts,fans,granite] = await Promise.all([
    loader.loadAsync('./environment/stone.webp'),
    loader.loadAsync('./environment/lawn.webp'),
    loader.loadAsync('./environment/canopy.webp'),
    loader.loadAsync('./environment/setts.png'),
    loader.loadAsync('./environment/fans.png'),
    loader.loadAsync('./environment/granite.png')
  ]);
  for (const map of [stone,lawn,leaves]) map.colorSpace = THREE.SRGBColorSpace;
  const maps = {stone,lawn,leaves,setts,fans,granite};
  for (const map of Object.values(maps)) {
    if (map !== leaves) {
      map.wrapS = map.wrapT = THREE.RepeatWrapping;
      // Bound the filtering work for the repeated relief samples.
      map.anisotropy = map.colorSpace === THREE.SRGBColorSpace ? 4 : 2;
    }
  }
  return maps;
}

// The projection and its inverse use the same local axes along Katedralna.
// R = relief, G = stone tone, B = perceptual roughness. Sample slopes in
// texture space so neither screen size nor FOV changes their physical scale.
const relief = `
  uniform sampler2D setts, fans, granite, lawn, stone;
  const mat2 street = mat2(.986, .166, -.166, .986);

  // Follow the view through the height map until it meets a stone. The
  // reference plane crosses the worn tops, so seams recede and high lips
  // move towards the viewer. Keep the unshifted derivatives for mipmaps.
  vec2 settHit(vec2 uv,vec2 dx,vec2 dy,vec2 travel){
    vec2 sampleUV=uv+.27*travel;
    vec2 stepUV=travel/12.;
    float above=1.-textureGrad(setts,sampleUV,dx,dy).r;
    for(int i=1;i<=12;i++){
      sampleUV-=stepUV;
      float gap=1.-float(i)/12.-textureGrad(setts,sampleUV,dx,dy).r;
      if(gap<=0.) return sampleUV+stepUV*clamp(-gap/max(.0001,above-gap),0.,1.);
      above=gap;
    }
    return sampleUV;
  }

  vec3 sett(sampler2D pattern, vec2 p, mat2 footprint, vec2 metres,
            vec3 eye, float depth, float height, bool raised, out vec2 slope, out float shade) {
    vec2 uv = p / metres;
    vec2 dx = footprint[0] / metres, dy = footprint[1] / metres;
    vec2 texel = 1. / vec2(textureSize(pattern,0));
    shade=1.;
    if (raised && depth<8.) {
      float nearWeight=1.-smoothstep(3.,8.,depth);
      vec2 travel=eye.xy*height*nearWeight/(metres*max(.34,eye.z));
      uv=settHit(uv,dx,dy,travel);
      #if NUM_DIR_LIGHTS > 0
        vec3 sun=transformDirectionByInverseViewMatrix(directionalLights[0].direction,viewMatrix);
        vec2 ray=(sun.xz*street).yx/metres;
        float here=textureGrad(pattern,uv,dx,dy).r;
        float blocker=0.;
        for(int i=1;i<=3;i++){
          float span=.013*float(i);
          float rise=textureGrad(pattern,uv+span*ray,dx,dy).r-here;
          blocker=max(blocker,rise-span*sun.y/height);
        }
        shade-=.78*nearWeight*smoothstep(.035,.31,blocker);
      #endif
    } else if (!raised && depth < 9.) {
      float h = textureGrad(pattern,uv,dx,dy).r;
      float shift = (h-.68) * height * .32 * (1.-smoothstep(3.,9.,depth));
      uv += eye.xy * shift / metres;
    }
    slope = vec2(0.);
    if (depth >= 18.) return textureGrad(pattern,uv,dx,dy).rgb;
    // Fit a plane to three samples centred around uv. The same three taps
    // filter the pigment and wear on small features at oblique angles.
    vec3 a = textureGrad(pattern,uv+texel*vec2(-.866,.5),dx,dy).rgb;
    vec3 b = textureGrad(pattern,uv+texel*vec2( .866,.5),dx,dy).rgb;
    vec3 c = textureGrad(pattern,uv-vec2(0.,texel.y),dx,dy).rgb;
    vec2 gradient = vec2((b.r-a.r)/1.732, (a.r+b.r-2.*c.r)/3.);
    slope = -gradient * height / (texel * metres) * (1.-smoothstep(9.,18.,depth));
    return (a+b+c)/3.;
  }

  vec3 slab(vec2 p, float depth, out vec2 slope, out float finish) {
    vec2 span = vec2(.89,.66);
    vec2 q = p/span;
    q.x += .49*mod(floor(q.y),2.);
    vec2 cell = fract(q)-.5;
    vec2 gap = (.5-abs(cell))*span;
    float edge = smoothstep(.001,.017,min(gap.x,gap.y));
    float tone = sin(dot(floor(q),vec2(57.3,19.41)));
    float nearby = 1.-smoothstep(5.,16.,depth);
    slope = sign(cell)*(.48*(1.-edge)*nearby)*step(gap,gap.yx);
    finish = .76-.21*edge;
    return vec3(.38,.343,.294)*(.92+.103*tone)*mix(1.,.28+.72*edge,nearby);
  }
`;

// Ground _surface: yard, carriageway, gutter, edging, garden path, grass,
// sidewalk slabs, vertical quay. Bridge deck and metal use kinds 8 and 9.
const surface = `
  vec2 slope = vec2(0.);
  float finish = 1.;
  float settShade = 1.;
  vec2 p = site.xz * street;
  float depth = length(vViewPosition);
  float wash = sin(p.x*.33+p.y*.48)*sin(p.y*.82-p.x*.21);
  vec2 bend = vec2(sin(p.y*2.+wash)+sin(p.x*.67), sin(p.x*1.63)+cos(p.y*.29))*.014;
  vec2 coord = (p+bend+.045*sin(p.yx*.63)).yx;
  mat2 footprint = mat2(dFdx(coord),dFdy(coord));
  if (abs(kind-7.)<.5) {
    diffuseColor.rgb = texture2D(stone,vec2(site.x+site.z,site.y)*vec2(.22,.25)).rgb;
  } else if (abs(kind-5.)<.5) {
    vec3 blades = texture2D(lawn,(p+bend)*.365).rgb;
    vec3 patches = texture2D(lawn,vec2(-p.y,p.x)*.093).rgb;
    diffuseColor.rgb = mix(blades,patches,.22)*vec3(.87,.86,1.2)*(1.+.2*wash);
  } else if (kind < 8.5) {
    vec3 mineral = texture2D(granite,p*.92).rgb;
    vec3 grain = texture2D(granite,vec2(p.y,-p.x)*2.65).rgb;
    float grit = mineral.b*.63 + grain.b*.37 - .5;
    float cloud = texture2D(granite,p*.053).b - .5;
    vec3 rock;
    if (abs(kind-6.)<.5 || abs(kind-3.)<.5) {
      rock = slab(p+.18*bend+.008*grit,depth,slope,finish);
    } else {
      bool deck = kind>7.5;
      bool road = abs(kind-1.)<.5 || deck;
      bool gutter = abs(kind-2.)<.5;
      vec3 view = transformDirectionByInverseViewMatrix(normalize(vViewPosition),viewMatrix);
      vec3 eye = vec3((view.xz * street).yx,view.y);
      vec3 fields;
      if (road || gutter) {
        vec2 size = deck ? vec2(4.65,2.77) : (road ? vec2(3.28,2.86) : vec2(2.26,2.));
        bool raised=road && !deck;
        fields = sett(setts,coord,footprint,size,eye,depth,raised ? .036 : .02,raised,slope,settShade);
      } else {
        vec2 size = kind>3.5 ? vec2(1.95,1.87) : vec2(2.31,2.18);
        fields = sett(fans,coord,footprint,size,eye,depth,.015,false,slope,settShade);
      }
      slope = slope.yx;
      float crown = smoothstep(.12,.65,fields.r);
      float tone = fields.g-.5;
      vec3 base = road ? vec3(.18,.157,.142) : vec3(.267,.22,.169);
      vec3 tint = vec3(1.+.46*tone,1.,1.-.62*tone);
      rock = base*tint*(1.+.98*tone)*(.11+.48*crown+.46*fields.r);
      if (gutter) rock *= .48;
      finish = fields.b;
      if(road && !deck){
        float closeUp=1.-smoothstep(4.,13.,depth);
        float edge=smoothstep(.16,.76,fields.r);
        rock*=mix(1.,.51+.57*edge,closeUp);
        finish+=.12*closeUp*(1.-edge);
      }
    }
    // The west threshold steps over the paving. A small part of the
    // sloping B4 surface rises into the vestibule at the door sill.
    vec2 delta = site.xz-vec2(71.85,-28.25);
    vec2 porch = vec2(dot(delta,vec2(cos(.208),-sin(.208))),
                      abs(dot(delta,vec2(sin(.208),cos(.208)))));
    if (abs(porch.x+1.5)<3.8 && porch.y<5.4) {
      float apron = 1.-smoothstep(4.6,5.4,porch.y);
      float edge = smoothstep(-3.2,-2.62,porch.x);
      float traffic = (1.-smoothstep(1.7,3.8,porch.y))*smoothstep(-5.3,-4.2,porch.x);
      rock *= mix(vec3(1.),vec3(.59,.51,.45),edge*apron);
      rock *= 1.+vec3(.21,.105,.04)*traffic;
      finish -= .085*traffic;
      float inside = smoothstep(-1.85,.88,porch.x)*(1.-smoothstep(1.9,2.4,porch.y));
      rock = mix(rock,vec3(.053,.031,.017),inside);
      finish = mix(finish,1.,inside);
      slope *= 1.-inside;
    }
    diffuseColor.rgb = rock*max(.3,1.+grit*1.72+cloud*.78+.12*wash);
    slope += (mineral.rg-.5)*.81 + (grain.gr-.5)*.57;
    finish = clamp(finish-grit*.21+cloud*.17+smoothstep(5.,23.,depth)*.16,.29,1.);
  }
`;

function pavingMaterial(maps, bridge) {
  const material = new THREE.MeshStandardMaterial({side:THREE.DoubleSide, vertexColors:bridge});
  material.customProgramCacheKey = () => bridge ? 'bridge' : 'ground';
  material.onBeforeCompile = shader => {
    for (const key of ['setts','fans','granite','stone','lawn']) shader.uniforms[key] = {value:maps[key]};
    const varying = 'varying vec3 site; varying float kind;\n';
    shader.vertexShader = varying+'attribute float _surface;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>', `#include <begin_vertex>
      site = position;
      kind = ${bridge ? '9. - _surface' : '_surface'};`);
    shader.fragmentShader = varying+shader.fragmentShader.replace('void main() {',relief+'void main() {')
      .replace('#include <shadowmap_pars_fragment>',softShadow)
      .replace('#include <color_fragment>','#include <color_fragment>\n'+surface)
      .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
        reflectedLight.directDiffuse*=settShade;
        reflectedLight.directSpecular*=settShade;
      `)
      .replace('#include <roughnessmap_fragment>','float roughnessFactor = finish;')
      .replace('#include <normal_fragment_maps>',`
        vec2 perturbation = street*slope;
        normal = normalize(normal + mat3(viewMatrix)*vec3(perturbation.x,0.,perturbation.y));
      `);
  };
  return material;
}

export const paving = maps => pavingMaterial(maps,false);
export const bridgeDeck = maps => pavingMaterial(maps,true);
