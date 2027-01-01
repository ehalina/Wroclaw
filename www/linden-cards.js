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
  // Bias the plane toward the avenue. No angle wrap or time-dependent spin.
  vec2 inward=treeSlot.yz;
  vec2 front=metres>.001 ? normalize(toEye/metres+.64*inward*cardWeight) : inward;
  vec2 right=vec2(front.y,-front.x);
  vec3 root=instanceMatrix[3].xyz;
  float h=instanceMatrix[1].y;
  float seed=sin(root.x*3.71+root.z);
  float crown=smoothstep(.28,.55,uv.y);
  float relief=crown*(1.-4.*position.x*position.x);

  vec3 world=root;
  world.y+=h*(uv.y-.025)*1.055;
  float span=position.x*(.86+.04*seed)*mix(.82,1.,cardWeight);
  float depth=.025*relief+.20*(1.-cardWeight)*crown;
  world.xz+=h*(right*span+front*depth);
  // Keep the first gold patches on the same side as the camera moves.
  sunSide=dot((world.xz-root.xz)/h,vec2(.55,.835))+.085*seed;
  vec4 mvPosition=viewMatrix*vec4(world,1.);
  gl_Position=projectionMatrix*mvPosition;
  if(cardWeight<=0.) gl_Position=vec4(2.,2.,2.,1.);
  vec2 tile=vec2(mod(treeSlot.x,3.),1.-floor(treeSlot.x/3.));
  vMapUv=(tile+vMapUv)/vec2(3.,2.);
`;

// Assign by street order, independent of culling and the camera position.
// Opposite rows start half a cycle apart.
function treeSlots(trees) {
  const slots=new Float32Array(trees.length*3);
  const rows=[[],[]];
  trees.forEach(({matrix,side,angle=.17},i)=>{
    const x=matrix.elements[12],z=matrix.elements[14];
    rows[Number(side ? side>0 : z> -48.4+.17*x)].push({x,i,angle});
  });
  rows.forEach((row,side)=>{
    row.sort((a,b)=>a.x-b.x).forEach(({i,angle},n)=>{
      const inward=side ? -1 : 1;
      slots[3*i]=(n+3*side)%6;
      slots[3*i+1]=-Math.sin(angle)*inward;
      slots[3*i+2]=Math.cos(angle)*inward;
    });
  });
  return new T.InstancedBufferAttribute(slots,3);
}

export function lindenCards(atlas,trees) {
  const geometry=new T.PlaneGeometry(1,1,6,5);
  geometry.setAttribute('treeSlot',treeSlots(trees));
  geometry.boundingSphere=new T.Sphere(new T.Vector3(0,.5,0),.85);
  const material=new T.MeshBasicMaterial({map:atlas,alphaTest:.38,transparent:true});
  material.onBeforeCompile=shader=>{
    const head='varying float cardWeight, sunSide;\n';
    shader.vertexShader='attribute vec3 treeSlot;\n'+head+shader.vertexShader.replace('#include <project_vertex>',cardProjection);
    shader.fragmentShader=head+shader.fragmentShader.replace('#include <alphatest_fragment>',
      `#include <alphatest_fragment>
       float mask=diffuseColor.g;
       float edge=.26+.43*abs(fract(vMapUv.x*3.)-.5)+.09*cos(fract(vMapUv.y*2.)*14.)+min(.24,mask*3.);
       diffuseColor.a=smoothstep(edge-.15,edge+.15,cardWeight);
       if(diffuseColor.a<.01) discard;
       vec2 leaf=fract(vMapUv*vec2(3.,2.));
       float patchiness=.058*sin(leaf.x*33.+leaf.y*17.)+.047*cos(leaf.y*58.-leaf.x*11.);
       float gold=smoothstep(.04,.31,sunSide+patchiness+.11*(leaf.y-.52)+min(.09,mask*.44));
       gold*=smoothstep(.34,.52,leaf.y);
       diffuseColor.rgb=mix(diffuseColor.rgb,vec3(2.46,1.55,.18)*mask,gold);`);
  };
  const mesh=new T.InstancedMesh(geometry,material,trees.length);
  mesh.name='Linden cards';
  trees.forEach(({matrix},i)=>mesh.setMatrixAt(i,matrix));
  return mesh;
}
