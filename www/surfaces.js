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

  vec3 sett(sampler2D pattern, vec2 p, mat2 footprint, vec2 metres,
            vec2 eye, float depth, float height, out vec2 slope) {
    vec2 uv = p / metres;
    vec2 dx = footprint[0] / metres, dy = footprint[1] / metres;
    vec2 texel = 1. / vec2(textureSize(pattern,0));
    // Bound the apparent shift to a few mm. Shifting by a full joint width
    // at a grazing angle would fold the lip back across the seam.
    if (depth < 9.) {
      float h = textureGrad(pattern,uv,dx,dy).r;
      float shift = (h-.68) * height * .32 * (1.-smoothstep(3.,9.,depth));
      uv += eye * shift / metres;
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
  float polish = 0., puddle = 0.;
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
      vec2 eye = (view.xz * street).yx;
      vec3 fields;
      if (road || gutter) {
        vec2 size = deck ? vec2(4.65,2.77) : (road ? vec2(3.28,2.86) : vec2(2.26,2.));
        fields = sett(setts,coord,footprint,size,eye,depth,.02,slope);
      } else {
        vec2 size = kind>3.5 ? vec2(1.95,1.87) : vec2(2.31,2.18);
        fields = sett(fans,coord,footprint,size,eye,depth,.015,slope);
      }
      slope = slope.yx;
      float crown = smoothstep(.12,.65,fields.r);
      float tone = fields.g-.5;
      vec3 base = road ? vec3(.18,.157,.142) : vec3(.267,.22,.169);
      vec3 tint = vec3(1.+.46*tone,1.,1.-.62*tone);
      rock = base*tint*(1.+.98*tone)*(.11+.48*crown+.46*fields.r);
      if (gutter) rock *= .48;
      finish = fields.b;
      #ifdef LINDENS
        // Smooth the grazing reflection on worn stones, keep joints matte.
        if(road && !deck){
          finish=mix(finish,.54+.15*tone,.60*crown);
          polish=crown*fields.r*(1.+tone);
          vec2 pos=site.xz;
          vec2 a=pos-vec2(-10.,-52.25), b=pos-vec2(6.,-45.05);
          a.y-=.2*a.x;
          b.y-=.12*b.x;
          float d=min(length(a*vec2(.78,2.1)),length(b*vec2(.61,1.94)));
          if(d<1.6){
            float rim=d+.54*grit+.46*(grain.b-.5)+.33*fields.r+.13*sin(9.*pos.x+4.*pos.y);
            puddle=1.-smoothstep(.88,1.01,rim);
            rock*=1.-.53*(1.-smoothstep(.96,1.23,rim));
            finish=mix(finish,.39,puddle);
          }
        }
      #endif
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
    shader.fragmentShader = varying+relief+shader.fragmentShader
      .replace('#include <shadowmap_pars_fragment>',softShadow)
      .replace('#include <color_fragment>','#include <color_fragment>\n'+surface)
      .replace('#include <roughnessmap_fragment>','float roughnessFactor = finish;')
      .replace('#include <opaque_fragment>',`
        #ifdef AVENUE_LIGHT
          if(polish>0. || puddle>0.){
            // A small change of transmission in the moving leaf shadows.
            float wind=textureLod(weather,site.xz*.32+secondsAir*vec2(.021,.013),0.).r;
            outgoingLight+=(wind-.5)*.49*reflectedLight.directDiffuse;
            outgoingLight-=mix(.32,.91,puddle)*reflectedLight.directSpecular;
            float peak=max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b));
            outgoingLight/=1.+mix(.64,.84,puddle)*max(0.,peak-.42);
          }
        #endif
        #include <opaque_fragment>
      `)
      .replace('#include <normal_fragment_maps>',`
        vec2 perturbation = street*slope;
        normal = normalize(normal + mat3(viewMatrix)*vec3(perturbation.x,0.,perturbation.y));
        #ifdef AVENUE_LIGHT
          if((polish>0. || puddle>0.) && depth<34.){
            vec3 eyeRay=normalize(vViewPosition);
            if(puddle>0.){
              vec2 ripple=sin(site.xz*vec2(14.,21.)+site.zx*9.+secondsAir*1.1);
              vec3 waterNormal=normalize(vec3(.028*ripple.x,1.,.022*ripple.y));
              normal=normalize(mix(normal,mat3(viewMatrix)*waterNormal,puddle));
            }
            vec3 skyRay=transformDirectionByInverseViewMatrix(reflect(-eyeRay,normal),viewMatrix);
            float glint=max(0.,dot(skyRay,eastSun));
            float grazing=1.-clamp(dot(eyeRay,normal),0.,1.);
            float lit=sunAccess(site+vec3(0.,.11,0.));
            float sheen=pow(glint,mix(86.,32.,finish))*polish*grazing;
            totalEmissiveRadiance+=vec3(1.,.78,.45)*lit*(.42*sheen*(1.-puddle)
              +puddle*(.14*pow(glint,43.)+1.35*pow(glint,1120.)))*(1.-smoothstep(12.,34.,depth));
            totalEmissiveRadiance+=vec3(.21,.27,.34)*puddle*(.18+grazing*grazing);
          }
        #endif
      `);
  };
  return material;
}

export const paving = maps => pavingMaterial(maps,false);
export const bridgeDeck = maps => pavingMaterial(maps,true);
