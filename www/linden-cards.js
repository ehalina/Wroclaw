import * as T from './vendor/three/three.module.js';

const distanceWeight='smoothstep(1.65,3.35,metres)';

// Move the real branches behind the emerging silhouette, then clip the
// instance entirely. Its depth material still casts the original shadow.
export function treeTransition(material) {
  const previous=material.onBeforeCompile;
  const key=material.customProgramCacheKey();
  material.customProgramCacheKey=()=>key+'|treeTransition';
  material.onBeforeCompile=shader=>{
    previous(shader);
    shader.vertexShader='attribute float streetTree;\n'+shader.vertexShader.replace(
      '#include <project_vertex>',`
        #include <project_vertex>
        if(streetTree>.5){
          vec3 root=instanceMatrix[3].xyz;
          vec2 toEye=cameraPosition.xz-root.xz;
          float metres=length(toEye);
          float weight=${distanceWeight};
          if(weight>=1.) gl_Position=vec4(2.,2.,2.,1.);
          else if(weight>0.){
            vec2 front=toEye/metres;
            vec3 offset=mat3(instanceMatrix)*transformed;
            float flatten=smoothstep(.35,1.,weight);
            offset.xz-=flatten*front*dot(front,offset.xz);
            offset.xz*=1.-.14*flatten;
            offset.y=mix(offset.y,.65*instanceMatrix[1].y,.14*flatten*smoothstep(.15,.42,position.y));
            mvPosition=viewMatrix*vec4(root+offset,1.);
            gl_Position=projectionMatrix*mvPosition;
          }
        }
      `);
  };
}

// A vertical, slightly convex crown. Only translation changes the viewing
// direction; pitching the camera never tilts the trunk off the planter.
const cardProjection=`
  vec2 toEye=cameraPosition.xz-instanceMatrix[3].xz;
  float metres=length(toEye);
  cardWeight=${distanceWeight};
  vec2 front=toEye/max(metres,.001);
  vec2 right=vec2(front.y,-front.x);
  vec3 root=instanceMatrix[3].xyz;
  float h=instanceMatrix[1].y;
  float seed=sin(root.x*3.71+root.z);
  float crown=smoothstep(.28,.55,uv.y);
  float relief=crown*(1.-4.*position.x*position.x);
  float shift=.046*relief*front.y;
  vec3 world=root;
  world.y+=h*(uv.y-.025)*1.055;
  world.xz+=h*(right*(position.x*(.81+.045*seed)*mix(.82,1.,cardWeight)+shift)+front*(.085*relief+.26*(1.-cardWeight)*crown));
  vec4 mvPosition=viewMatrix*vec4(world,1.);
  gl_Position=projectionMatrix*mvPosition;
  if(cardWeight<=0.) gl_Position=vec4(2.,2.,2.,1.);
  float side=step(-48.4+.17*root.x,root.z);
  vMapUv.x=.5*(side+mix(.004,.996,vMapUv.x));
`;

export function lindenCards(atlas,trees) {
  const geometry=new T.PlaneGeometry(1,1,6,5);
  geometry.boundingSphere=new T.Sphere(new T.Vector3(0,.5,0),.85);
  const material=new T.MeshBasicMaterial({map:atlas,alphaTest:.38,transparent:true});
  material.onBeforeCompile=shader=>{
    const head='varying float cardWeight;\n';
    shader.vertexShader=head+shader.vertexShader.replace('#include <project_vertex>',cardProjection);
    shader.fragmentShader=head+shader.fragmentShader.replace('#include <alphatest_fragment>',
      `#include <alphatest_fragment>
       float mask=diffuseColor.g;
       float edge=.26+.43*abs(fract(vMapUv.x*2.)-.5)+.09*cos(vMapUv.y*14.)+min(.24,mask*3.);
       diffuseColor.a=smoothstep(edge-.15,edge+.15,cardWeight);
       if(diffuseColor.a<.01) discard;`);
  };
  const mesh=new T.InstancedMesh(geometry,material,trees.length);
  mesh.name='Linden cards';
  trees.forEach(({matrix},i)=>mesh.setMatrixAt(i,matrix));
  return mesh;
}
