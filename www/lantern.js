import * as T from './vendor/three/three.module.js';

const iron=0x33373a, edge=0x625e54, bronze=0x927248;
const point=(x,y,z)=>new T.Vector3(x,y,z);
export const mantleHeight=3.79;

// Six flat panes run between the lower hoop and the projecting hood.
// Keep the mantle in the same mesh as the metalwork, including at a distance.
export function lantern(m,far=false){
  if(far){
    m.turned([[.09,-.1],[.08,.44],[.047,.54],[.035,3.38],[.14,3.43]],iron,5);
    for(let i=0;i<6;i++){
      const a=i*Math.PI/3, x=Math.sin(a),z=Math.cos(a);
      m.bar(point(.14*x,3.43,.14*z),point(.218*x,3.92,.218*z),.015,iron,.018,3);
    }
    m.turned([[.245,3.91],[.242,3.96],[.055,4.09],[0,4.25]],iron,6);
  } else {
    m.turned([[.105,-.12],[.105,.075],[.089,.106],[.086,.36],[.066,.42],
      [.063,.68],[.054,.72],[.051,1.04],[.041,1.10],[.033,3.035],
      [.074,3.06],[.073,3.135],[.042,3.17],[.03,3.37],[.14,3.42],
      [.14,3.46],[0,3.46]],iron,10);
    for(const [r,y] of [[.095,.12],[.092,.37],[.074,.69],[.068,.99],
      [.061,1.045],[.05,1.94],[.076,3.07],[.076,3.12],[.145,3.43]]){
      m.turned([[r-.016,y-.019],[r,y-.007],[r,y+.008],[r-.016,y+.018]],edge,8);
    }
    // Side tap for the lamplighter's pole and open braces below the cage.
    m.bar(point(0,3.12,0),point(.131,3.19,0),.014,iron);
    m.add(new T.IcosahedronGeometry(.025).translate(.131,3.19,0),bronze);
    for(let i=0;i<6;i++){
      const a=i*Math.PI/3;
      const at=(r,y)=>point(Math.sin(a)*r,y,Math.cos(a)*r);
      if(i%2===0) m.bar(at(.04,3.14),at(.106,3.42),.009,iron,.012,4);
      m.bar(at(.14,3.44),at(.218,3.92),.013,iron,.017,4);
      m.bar(at(.226,3.96),at(.083,4.07),.01,edge,.008,4);
      m.bar(at(.224,3.95),at(.228,4.018),.019,edge,.001,4);
    }
    m.turned([[0,3.91],[.246,3.91],[.251,3.94],[.222,3.97],
      [.094,4.056],[.078,4.072],[0,4.072]],iron,6);
    m.turned([[.25,3.937],[.247,3.948]],edge,6);
    m.turned([[.078,4.06],[.08,4.09],[.038,4.11],[.053,4.142],
      [.033,4.176],[.019,4.18],[.032,4.196],[0,4.25]],iron,8);
    m.turned([[.046,3.46],[.025,3.56],[.014,3.58],[.012,3.732],
      [.04,3.743],[0,3.748]],bronze,6);
    m.turned([[0,3.84],[.092,3.84],[.132,3.897],[.132,3.91]],bronze,8);
  }
  m.add(new T.SphereGeometry(far ? .071:.042,far ? 5:10,far ? 3:6).scale(1,1.38,1).translate(0,mantleHeight,0),0xffedb5);
  return m.finish();
}

// Reuse the linear grain field at two scales. Local coordinates avoid seams
// at the joints between cast rings, while the seed varies between lamps.
function weathering(mat,grain,fragment){
  mat.onBeforeCompile=shader=>{
    shader.uniforms.pitting={value:grain};
    const head='varying vec3 lamp, lampEye; varying float patinaSeed;\n';
    shader.vertexShader=head+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      lamp=position;
      lampEye=cameraPosition-instanceMatrix[3].xyz-position;
      patinaSeed=fract(dot(instanceMatrix[3].xz,vec2(.157,.319)));`);
    shader.fragmentShader=head+'uniform sampler2D pitting;\n'+shader.fragmentShader.replace(
      '#include <color_fragment>',`
        #include <color_fragment>
        vec2 ironUV=vec2(lamp.x+.69*lamp.z,lamp.y-.37*lamp.z)+patinaSeed;
        vec3 pits=texture2D(pitting,ironUV*1.76).rgb-.5;
        float age=texture2D(pitting,ironUV*vec2(4.1,.86)).b-.5;
        ${fragment}`);
  };
  return mat;
}

export function lampMetal(grain){
  const mat=new T.MeshStandardMaterial({vertexColors:true,metalness:.46,roughness:.48});
  const metal=weathering(mat,grain,`
    float oxide=smoothstep(.04,.31,age+pits.b*.55+.08*(1.-smoothstep(.0,.45,lamp.y)));
    diffuseColor.rgb*=max(.25,1.+pits.b*2.6+age*.87);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.143,.054,.021),oxide*.73);
    #ifndef LINDENS
      if(vColor.r>.9) totalEmissiveRadiance=vec3(2.4,1.48,.42);
    #endif
  `);
  const previous=metal.onBeforeCompile;
  metal.onBeforeCompile=shader=>{
    previous(shader);
    shader.fragmentShader=shader.fragmentShader
      .replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(roughness+.32*oxide+.47*pits.b,.31,.94);')
      .replace('#include <normal_fragment_maps>',`
        normal=normalize(normal+mat3(viewMatrix)*vec3(pits.r,pits.g,pits.b)*.32);
        float rim=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);
        totalEmissiveRadiance+=vec3(.066,.077,.089)*rim*rim*(1.-oxide)*(.8+pits.b);
      `);
  };
  return metal;
}

export function lampPanes(grain){
  const geometry=new T.CylinderGeometry(.217,.138,.46,6,1,true).translate(0,3.68,0);
  const material=weathering(new T.MeshBasicMaterial({transparent:true,depthWrite:false}),grain,`
    float soot=smoothstep(.1,.23,abs(lamp.y-3.68)+age*.075);
    vec3 paneNormal=normalize(cross(dFdx(lamp),dFdy(lamp)));
    float flash=pow(max(0.,1.-abs(dot(paneNormal,normalize(lampEye)))),3.);
    float warmth=1.-smoothstep(.0,.21,abs(lamp.y-${mantleHeight}));
    #ifdef LINDENS
    diffuseColor.rgb=vec3(.21,.235,.25)+.38*flash;
    #else
    diffuseColor.rgb=mix(vec3(.15,.19,.21),vec3(1.,.78,.31),warmth*warmth)+.3*flash;
    #endif
    diffuseColor.a=clamp(.15+.19*soot+.25*flash+.33*pits.b+.21*age,.065,.51);
  `);
  return {geometry,material};
}
