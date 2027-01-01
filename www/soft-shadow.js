import * as THREE from './vendor/three/three.module.js';

// Ordinary depth reads also work on devices without usable hardware
// PCF. Interpolate the visibility values, never the depth itself.
export const softShadow = THREE.ShaderChunk.shadowmap_pars_fragment.replace(
  'shadow = step( shadowCoord.z, depth );',`
    vec2 texel=shadowCoord.xy*shadowMapSize-.5;
    vec2 uv0=(floor(texel)+.5)/shadowMapSize;
    vec2 w=fract(texel);
    #ifdef LINDENS
    // Separable quadratic filter over 3x3 texels. Subpixel phase follows the receiver.
    vec2 nearest=floor(texel+.5);
    vec2 f=texel-nearest;
    vec2 lo=.5*(.5-f)*(.5-f);
    vec2 hi=.5*(.5+f)*(.5+f);
    vec2 mid=1.-lo-hi;
    shadow=0.;
    for(int j=-1;j<=1;j++){
      float wy=j<0 ? lo.y : (j==0 ? mid.y : hi.y);
      for(int i=-1;i<=1;i++){
        float wx=i<0 ? lo.x : (i==0 ? mid.x : hi.x);
        vec2 uv=(nearest+.5+vec2(i,j))/shadowMapSize;
        shadow+=wx*wy*step(shadowCoord.z,textureLod(shadowMap,uv,0.).r);
      }
    }
    #else
    vec4 visibility=step(vec4(shadowCoord.z),vec4(
      textureLod(shadowMap,uv0,0.).r,
      textureLod(shadowMap,uv0+vec2(1.,0.)/shadowMapSize,0.).r,
      textureLod(shadowMap,uv0+vec2(0.,1.)/shadowMapSize,0.).r,
      textureLod(shadowMap,uv0+1./shadowMapSize,0.).r));
    shadow=mix(mix(visibility.x,visibility.y,w.x),mix(visibility.z,visibility.w,w.x),w.y);
    #endif
`);
