import * as T from './vendor/three/three.module.js';

// The sun is behind the west front. Resolve light reflected across the
// square independently of the moving, much coarser island shadow map.
export function cathedralLight(mesh){
  const direction=new T.Vector3(-.44,.55,.79).normalize();
  const focus=new T.Vector3(76,46,-29);
  const camera=new T.OrthographicCamera(-24,24,51,-51,1,161);
  camera.position.copy(focus).addScaledVector(direction,80);
  camera.lookAt(focus);
  camera.updateMatrixWorld();
  const projection=new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
  const width=1024, height=2048;
  const target=new T.WebGLRenderTarget(width,height,{
    format:T.RedFormat,depthTexture:new T.DepthTexture(width,height,T.UnsignedShortType)
  });
  const scene=new T.Scene();
  const depth=new T.MeshDepthMaterial({side:T.DoubleSide,colorWrite:false});
  const caster=new T.Mesh(mesh.geometry,depth);
  mesh.updateWorldMatrix(true,false);
  caster.matrixAutoUpdate=false;
  caster.matrix.copy(mesh.matrixWorld);
  scene.add(caster);
  let dirty=true;
  return {
    uniforms:{
      squareDepth:{value:target.depthTexture},
      squareProjection:{value:projection},
      squareLight:{value:direction},
      squareRange:{value:camera.far-camera.near}
    },
    textures:[target.texture,target.depthTexture],
    invalidate(){dirty=true;},
    update(renderer){
      if(!dirty) return;
      const previous=renderer.getRenderTarget();
      try{
        renderer.setRenderTarget(target);
        renderer.render(scene,camera);
        dirty=false;
      }finally{
        renderer.setRenderTarget(previous);
      }
    },
    dispose(){target.dispose();depth.dispose();}
  };
}

export const squareShadows=/* glsl */ `
  uniform sampler2D squareDepth;
  uniform mat4 squareProjection;
  uniform vec3 squareLight;
  uniform float squareRange;

  // Smooth the visibility, never the depth. The stable texel weights
  // preserve the narrow tracery when the viewer walks along the facade.
  float squareVisibility(vec3 position,vec3 n){
    vec3 uvz=(squareProjection*vec4(position+n*.043,1.)).xyz*.5+.5;
    vec2 size=vec2(textureSize(squareDepth,0));
    vec2 texel=uvz.xy*size-.5;
    vec2 delta=fract(texel);
    float total=0.;
    float light=0.;
    for(int i=-1;i<=2;i++){
      for(int j=-1;j<=2;j++){
        vec2 shift=vec2(i,j)-delta;
        vec2 uv=uvz.xy+shift/size;
        float z=textureLod(squareDepth,uv,0.).r;
        vec2 w=max(vec2(0.),2.-abs(shift));
        float weight=w.x*w.y;
        light+=weight*smoothstep(-.06,.02,(z-uvz.z)*squareRange);
        total+=weight;
      }
    }
    return light/total;
  }
`;
