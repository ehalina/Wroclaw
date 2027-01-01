import * as THREE from './vendor/three/three.module.js';

// Four ordinary depth reads also work on devices without usable hardware
// PCF. Interpolate the visibility values, never the depth itself.
export const softShadow = THREE.ShaderChunk.shadowmap_pars_fragment.replace(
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
