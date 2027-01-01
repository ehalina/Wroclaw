import { mantleHeight } from './lantern.js';
import * as T from './vendor/three/three.module.js';

// A seamless octave field for the sky, light and the thin veil above the water.
function weatherMap() {
  const N=256, field=new Float32Array(N*N);
  let seed=76210;
  for(let n=4;n<=256;n*=2){
    const grid=Float32Array.from({length:n*n},()=>{
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      return seed/4294967296-.5;
    });
    function at(x,y){return grid[(x%n)+(y%n)*n]}
    const gain=.62*(4/n)**.74;
    for(let i=0;i<field.length;i++){
      const X=(i%N)*n/N,Y=Math.floor(i/N)*n/N,x=Math.floor(X),y=Math.floor(Y);
      const u=(X-x)**2*(3-2*(X-x)),v=(Y-y)**2*(3-2*(Y-y));
      field[i]+=gain*((1-v)*(at(x,y)*(1-u)+at(x+1,y)*u)+v*(at(x,y+1)*(1-u)+at(x+1,y+1)*u));
    }
  }
  const bytes=Uint8Array.from(field,f=>Math.max(0,Math.min(255,Math.round((.5+f)*255))));
  const t=new T.DataTexture(bytes,N,N,T.RedFormat);
  t.wrapS=t.wrapT=T.RepeatWrapping;
  t.generateMipmaps=true;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipMapLinearFilter;
  t.needsUpdate=true;
  return t;
}

const common=`
  uniform sampler2D weather;
  uniform vec3 eastSun;
  uniform float secondsAir;
  uniform float uncanny;
  vec3 horizonAir(float toward) {
    #ifdef AUTUMN
      return mix(vec3(.34,.455,.54),vec3(.94,.692,.46),toward);
    #endif
    #ifdef LINDENS
      return mix(vec3(.48,.52,.57),vec3(.95,.86,.72),toward);
    #endif
    vec3 clear = mix(vec3(.38,.487,.58),vec3(.69,.708,.65),toward);
    vec3 old = mix(vec3(.204,.35,.404),vec3(.48,.56,.52),toward);
    return mix(clear,old,uncanny);
  }
  float rays(vec3 dir,float cosSun) {
    vec3 across=normalize(vec3(-eastSun.z,0.,eastSun.x));
    vec3 vertical=cross(across,eastSun);
    vec2 disc=vec2(dot(dir,across),dot(dir,vertical));
    float rr=dot(disc,disc);
    vec2 radial=disc*inversesqrt(rr+.00036);
    float gate=texture2D(weather,vec2(.724,.712)+radial*.27+vec2(.00043*secondsAir,.0)).r;
    float cut=dot(radial,vec2(.916,-.402));
    float crack=.82*exp2(-126.*(cut+.096)*(cut+.096))+.65*exp2(-860.*(cut-.12)*(cut-.12));
    crack+=.45*exp2(-320.*(cut-.55)*(cut-.55));
    float shade = smoothstep(.49,.65,gate);
    return (.08+.52*shade+crack)*smoothstep(.63,.961,cosSun)*smoothstep(.0,.035,rr)*smoothstep(-.05,.20,-disc.y);
  }
`;

const fog=`
  #ifdef LINDENS
    uniform float streetMist;
    // Two drifting scales in world space keep wisps independent of the eye.
    float banks(vec3 dir,float dist){
      float reach=min(dist,42.);
      float density=0.;
      for(int i=0;i<6;i++){
        vec3 p=cameraPosition+dir*(reach*(float(i)+.5)/6.);
        vec2 wind=p.xz-vec2(.39,.085)*secondsAir;
        float roll=textureLod(weather,wind*.029+vec2(.11,.29),1.).r;
        vec2 curl=wind*.056+vec2(.005,-.004)*secondsAir+vec2(.04,-.085)*p.y;
        float wisps=textureLod(weather,curl+roll*.23,1.).r;
        float cloud=smoothstep(.33,.68,roll*.61+wisps*.39);
        density+=cloud*(1.-smoothstep(.2,1.45+2.65*cloud,p.y));
      }
      return density*(reach/252.);
    }
  #endif

  #ifdef AVENUE_LIGHT
    uniform mat4 mistShadow;
    // Reuse the sun depth map for both the receiver and the nearby
    // patch of paving scattering light up onto a wall.
    float sunAccess(vec3 point){
      vec3 p=(mistShadow*vec4(point,1.)).xyz;
      if(any(greaterThan(abs(p-.5),vec3(.5)))) return 0.;
      return smoothstep(-.00018,.00002,textureLod(directionalShadowMap[0],p.xy,0.).r-p.z);
    }
    float diffuseAccess(vec3 point){
      vec3 p=(mistShadow*vec4(point,1.)).xyz;
      if(any(greaterThan(abs(p-.5),vec3(.49)))) return 0.;
      vec2 d=vec2(.0024,.0016);
      float a=textureLod(directionalShadowMap[0],p.xy-d,0.).r;
      float b=textureLod(directionalShadowMap[0],p.xy+d,0.).r;
      float c=textureLod(directionalShadowMap[0],p.xy+vec2(-d.x,d.y),0.).r;
      float e=textureLod(directionalShadowMap[0],p.xy+vec2(d.x,-d.y),0.).r;
      return dot(smoothstep(vec4(p.z-.001),vec4(p.z+.001),vec4(a,b,c,e)),vec4(.25));
    }
    vec3 windowSun(vec3 point,vec3 n,float strength){
      vec3 ray=reflect(normalize(point-cameraPosition),n);
      float spec=max(dot(ray,eastSun),0.);
      float sky=smoothstep(.03,.7,ray.y);
      float sun=sunAccess(point+n*.09)*smoothstep(0.,.16,dot(n,eastSun));
      return strength*(vec3(.064,.094,.133)*sky+
        vec3(1.,.76,.42)*sun*(.31*pow(spec,29.)+2.6*pow(spec,191.)));
    }
    vec3 sunReturn(vec3 point,vec3 n){
      float y=max(point.y,0.);
      vec3 gold=vec3(1.,.72,.42);
      float sky=.26+.38*smoothstep(1.,33.,y);
      if(y>14. || abs(n.y)>.9) return gold*sky;
      vec2 foot=point.xz+n.xz*(2.3+.34*y);
      float light=diffuseAccess(vec3(foot.x,.36,foot.y));
      vec2 uv=foot*.17+vec2(.007,-.009)*secondsAir;
      float sparkle=textureLod(weather,uv,0.).r;
      float wave=smoothstep(.32,.68,sparkle+.12*sin(2.7*y+foot.x+secondsAir*.48));
      // Broad secondary reflection from the upper storeys across the street.
      vec2 opposite=point.xz+12.*n.xz;
      float upper=diffuseAccess(vec3(opposite.x,10.+.42*y,opposite.y));
      float wash=smoothstep(.43,.68,sparkle+.09*sin(2.4*y+foot.y+.55*secondsAir));
      float pool=(1.-smoothstep(1.,14.,y))*(light*(.28+.86*wave)+upper*.69*wash);
      return gold*(sky+pool);
    }
    // Integrate direct light along the visible path only. The orthographic
    // sun projection lets us step through the cached shadow map in UV space.
    float litMist(vec3 dir,float dist) {
      float reach=min(dist,54.);
      vec3 start=(mistShadow*vec4(cameraPosition,1.)).xyz;
      vec3 delta=mat3(mistShadow)*dir*reach;
      float jitter=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
      float light=0.;
      for(int i=0;i<14;i++){
        float t=(float(i)+jitter)/14.;
        vec3 p=start+t*delta;
        float z=textureLod(directionalShadowMap[0],p.xy,0.).r;
        float height=cameraPosition.y+dir.y*(t*reach);
        light+=smoothstep(p.z-.0005,p.z+.001,z)*(1.-smoothstep(3.,16.,height));
      }
      return light*(reach/(14.*54.));
    }
  #endif

  vec3 air(vec3 base, vec3 ray) {
    float dist=length(ray);
    vec3 dir=ray/max(dist,.001);
    float dotSun=max(dot(dir,eastSun),.0);
    float front=dotSun*dotSun;
    front*=front;
    float high=front*front*front;
    float span=max(dist-7.,0.);
    vec3 world=ray+cameraPosition;
    float crest=1.-smoothstep(-1.6,10.5,world.y);
    float aboveWater=1.-smoothstep(-4.9,-1.7,world.y);
    float depth=span*(.00305+.0043*crest+.0048*aboveWater);
    vec3 shade=horizonAir(front);
    vec3 gold=vec3(1.,.616,.263);
    vec3 scatter=vec3(0.);
    #ifdef SUNBREAK
      vec2 drift=vec2(.00071,.00013)*secondsAir;
      vec2 uv=world.xz-world.y*eastSun.xz/eastSun.y;
      float aperture=texture2D(weather,uv*.009+vec2(.11,.47)+drift).r;
      float mottled=smoothstep(.33,.73,aperture);

      depth*= (1.01+uncanny*.76)*(.765+.572*(1.-mottled));
      base*=mix(vec3(.76,.815,.9),vec3(1.15,1.07,.90),mottled);
      base=mix(base, base*vec3(.71,.875,.94),uncanny);
      float sunblind=smoothstep(.90,1.,dotSun);
      float beam=rays(dir,dotSun);
      float space=1.-exp2(-.024*span);
      scatter=gold*space*((.076+.056*mottled)*sunblind+.27*beam);
      shade+=gold*(.058*high + aboveWater*.025);
      shade*=mix(1.,.90,uncanny);
    #endif
    float low=1.-smoothstep(-.3,3.8,world.y);
    float band = .35*low*smoothstep(12.,82.,dist);
    #ifdef AUTUMN
      // Thin, low mist. Limit forward scattering on nearby backlit masonry.
      depth=span*(.0011+.0041*crest+.007*aboveWater);
      band*=.59;
      shade=mix(shade,vec3(.60,.52,.44),.52*low);
      base*=mix(vec3(.87,.86,.86),vec3(1.),smoothstep(.0,22.,world.y));
      scatter*=.18+.59*smoothstep(42.,130.,dist);
    #endif
    #ifdef LINDENS
      float backlight=smoothstep(.57,.999,dotSun);
      depth=span*(.00088+.0012*crest+.003*aboveWater);
      band*=.13;
      float vapour=0.;
      if(streetMist>0. && dist>1. && dir.y<.57){
        vapour=streetMist*banks(dir,dist)*smoothstep(1.,6.,dist)*(1.-smoothstep(.24,.57,dir.y));
        band+=.27*vapour;
      }
      shade=mix(vec3(.44,.49,.56),vec3(.87,.75,.56),front);
      vec3 morning=vec3(1.,.79,.45);
      scatter=morning*backlight*(.036*smoothstep(12.,97.,dist)+(.021+.53*vapour)*beam);
      #ifdef AVENUE_LIGHT
        if(dotSun>.57 && dist>2.){
          scatter+=morning*(.064+.42*high+vapour*(.55+1.15*high))*backlight*litMist(dir,dist)*smoothstep(2.,8.,dist);
        }
      #endif
      base=mix(base,vec3(dot(base,vec3(.299,.587,.114))),.24);
      base*=mix(vec3(.68,.72,.76),vec3(1.03,1.,.96),smoothstep(.0,.47,max(base.r,base.g)));
    #endif
    float trans=exp2(-depth-band-.0035*max(0.,span-115.));
    // Air is applied in linear colour before the original sRGB transform.
    base /= 1.+max(vec3(0.),base-.49)*(.42+.47*smoothstep(12.,112.,dist));
    vec3 hazy = base*trans+shade*(1.-trans)+scatter;
    return hazy;
  }
`;
const skyFS=common+`
  varying vec3 vL;
  void main(){
    vec3 dir=normalize(vL);
    float sunCos=max(0.,dot(dir,eastSun));
    float alt=max(.0,dir.y);
    float s=sunCos*sunCos;
    s*=s;
    vec3 h=horizonAir(s);
    vec3 zen=mix(vec3(.090,.184,.307),vec3(.031,.088,.148),uncanny);
    #ifdef AUTUMN
      zen=vec3(.066,.17,.284);
    #endif
    vec3 colour=mix(h,zen,1.-exp2(-4.2*alt));
    vec3 gold=vec3(1.,.615,.265);
    #ifdef SUNBREAK
      vec2 proj=dir.xz/(alt+.105);
      vec2 uv=proj*.27+vec2(.024,.043)+vec2(.00071,.00013)*secondsAir;
      float blanket=texture2D(weather,uv).r;
      float detail=texture2D(weather,uv*2.83+vec2(.278,.49)).r;
      float density=.68*blanket+.32*detail;
      float cloud=smoothstep(.415,.617,density);
      float split=smoothstep(.0,.19,alt);
      float veil=cloud*split;
      vec3 grey=mix(vec3(.27,.29,.327),vec3(.109,.13,.173),uncanny);
      vec3 light=mix(vec3(.791,.773,.72),vec3(.5,.485,.451),uncanny);
      #ifdef AUTUMN
        grey=vec3(.276,.292,.336);
        light=vec3(.86,.785,.718);
      #endif
      vec3 bank=mix(light,grey,smoothstep(.41,.70,density));
      bank*=1.+.42*(detail-.5);
      float flare=exp2(17.*(sunCos-1.));
      bank+=gold*flare*.65;
      colour=mix(colour,bank,veil*.94);
      colour+=gold*flare*(.94-.57*veil);
      colour+=gold*rays(dir,sunCos)*.39*(1.-veil*.83)*smoothstep(.0,.13,alt);
      colour+=vec3(1.,.814,.515)*exp2(162.*(sunCos-1.))*(1.63-veil*1.22);
      colour+=vec3(1.,.93,.77)*smoothstep(.99966,.99988,sunCos)*(1.-veil*.8);
    #else
      colour+=gold*exp2(21.*(sunCos-1.))*.54;
    #endif
    #ifdef LINDENS
      float billow=smoothstep(.39,.55,density);
      vec3 overcast=mix(vec3(.91,.859,.785),vec3(.42,.434,.485),smoothstep(.52,.72,density));
      vec3 clearSky=mix(h,vec3(.315,.387,.498),smoothstep(.08,.98,alt));
      colour=mix(clearSky,overcast,billow)+vec3(1.,.91,.73)*(.64*flare+.21*s);
      // Roll off the bright opening before sRGB clipping erases its warmth.
      vec3 ivory=vec3(1.,.912,.791);
      colour=mix(colour,min(colour,ivory),smoothstep(.42,.79,s));
    #endif
    gl_FragColor=vec4(colour,1.);
    #include <colorspace_fragment>
  }
`;

function glows(geometrySource,uniforms,defines) {
  const geo=new T.PlaneGeometry(1,1);
  const mat=new T.ShaderMaterial({
    uniforms,defines,transparent:true,blending:T.AdditiveBlending,depthWrite:false,depthTest:true,
    vertexShader:`
      varying vec2 quad;
      varying float range;
      varying float wick;
      void main(){
        vec4 mv=modelViewMatrix*instanceMatrix*vec4(0.,${mantleHeight},0.,1.);
        range=length(mv.xyz);
        wick=fract(instanceMatrix[3].x*.046+instanceMatrix[3].z*.642);
        mv.xyz*=1.-.13/max(range,.26);
        mv.xy+=position.xy*min(4.5,2.4+.052*range);
        gl_Position=projectionMatrix*mv;
        quad=uv-.5;
      }`,
    fragmentShader:`
      uniform float secondsAir;
      uniform float uncanny;
      varying vec2 quad;
      varying float range;
      varying float wick;
      void main(){
        float r=dot(quad,quad);
        float halo=exp2(-18.*r)*.245+exp2(-109.*r)*.57;
        #ifdef AUTUMN
          halo*=.73;
        #elif defined(LINDENS)
          halo=exp2(-51.*r)*.15+exp2(-378.*r)*.84;
        #endif
        float flicker=.90+.064*sin(wick*73.+secondsAir*2.75)+.028*sin(secondsAir*4.5+wick*8.);
        float bright=smoothstep(.15,.80,wick);
        float a=halo*(1.-smoothstep(.15,.245,r))*exp2(-.021*range)*flicker;
        a*=mix(.52,1.04,bright)*(1.+uncanny*.44);
        gl_FragColor=vec4(vec3(1.,.64,.225),a);
      }`
  });
  const result=new T.InstancedMesh(geo,mat,geometrySource.instanceMatrix.count);
  result.instanceMatrix=geometrySource.instanceMatrix;
  result.frustumCulled=false;
  result.name='Warm wicks';
  result.renderOrder=10;
  result.count=0;
  return result;
}

export function lightMode() {
  const variant = Number(new URLSearchParams(location.search).get('m'));
  return [1,2,3,4,5,6].includes(variant) ? variant : 6;
}

// 15 September 2026, 09:00 CEST, 51.114 N 17.046 E. NOAA solar
// equations give 114.93° true bearing. EPSG:2180 convergence is -1.52°.
export function septemberSun(){
  const elevation=T.MathUtils.degToRad(22.90);
  const bearing=T.MathUtils.degToRad(114.93+1.52);
  return new T.Vector3().setFromSphericalCoords(1,Math.PI/2-elevation,bearing).multiply(new T.Vector3(1,1,-1));
}

export function morningAir({scene,sky,sunlight,bounce,sunVector,model,maps,facades}) {
  const mode = lightMode();
  if (mode === 1) return () => {};
  const autumn = mode === 5;
  const summer = mode === 6;
  const defines = summer ? {LINDENS:1} : autumn ? {AUTUMN:1} : {};
  const odd = mode === 4;
  const src=scene.getObjectByName('Lantern glass');
  const originals=new Set();
  const waves=model.getObjectByName('Water');
  const hemi=scene.children.find(m=>m.isHemisphereLight);
  if (summer) {
    sunVector.copy(septemberSun()).multiplyScalar(600);
    sunlight.color.setHex(0xffd69a);
    sunlight.intensity=5.75;
    // Diffuse sky and ground irradiance only, no second beam or shadows.
    hemi.color.setHex(0xc8d7f0);
    hemi.groundColor.setHex(0xffd5aa);
    hemi.intensity=1.35;
  } else if (autumn) {
    sunVector.set(502,195,344);
    sunlight.color.setHex(0xffbf73);
    sunlight.intensity=6.2;
    // Reflected light from the square reaches the west front before direct sun.
    bounce.position.set(-5,1.2,-2.5);
    bounce.color.setHex(0xffdfc4);
    bounce.intensity=1.07;
    hemi.color.setHex(0xb7d2ef);
    hemi.groundColor.setHex(0xb48b7d);
    hemi.intensity=1.02;
  } else {
    if (mode > 2) sunVector.set(502,odd ? 159 : 221,259);
    sunlight.color.setHex(odd ? 0xffc484 : 0xffd18b);
    sunlight.intensity=odd ? 3 : mode===2 ? 3.3 : 4.7;
    bounce.color.setHex(0x9dadcf);
    bounce.intensity=odd ? .21 : .35;
    hemi.color.setHex(odd ? 0x9eb7d5 : 0xb8c9ec);
    hemi.groundColor.setHex(odd ? 0xa28783 : 0xc19d90);
    hemi.intensity=odd ? .77 : mode===2 ? 1.38 : 1.04;
  }
  sunlight.position.copy(sunlight.target.position).add(sunVector);

  maps.weather=weatherMap();
  const shared={
    streetMist:{value:0},
    mistShadow:{value:sunlight.shadow.matrix},
    eastSun:{value:sunVector.clone().normalize()}, secondsAir:{value:0},
    weather:{value:maps.weather}, uncanny:{value:odd ? 1 : 0}
  };
  const halo=mode>2 && !summer ? glows(src,shared,defines) : null;
  sky.material.dispose();
  sky.material=new T.ShaderMaterial({
    defines,uniforms:shared,side:T.BackSide,depthWrite:false,
    vertexShader: 'varying vec3 vL; void main(){vL=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:(mode>2?'#define SUNBREAK\n':'')+skyFS
  });
  scene.traverse(m=>{
    if (!m.isMesh || m===sky) return;
    const mat=m.material;
    if(originals.has(mat))return;
    originals.add(mat);
    if (autumn || summer) mat.defines={...mat.defines,...defines};
    const prev=mat.onBeforeCompile;
    const originalKey=mat.customProgramCacheKey();
    mat.customProgramCacheKey=()=>originalKey+'|air'+mode;
    mat.onBeforeCompile=function(shader,renderer){
      prev.call(this,shader,renderer);
      Object.assign(shader.uniforms,shared);
      const head=(mode>2?'#define SUNBREAK\n':'')+common+fog;
      if (m===waves) {
        shader.fragmentShader=head+shader.fragmentShader
          .replace('vec3 sun = normalize(vec3(.73,.54,.782));','vec3 sun = eastSun;')
          .replace('light = mix(light,vec3(.96,.81,.63),smoothstep(80.,390.,dist));',
          'light = air(light*mix(vec3(.91,.934,1.),vec3(.61,.79,.92),uncanny),world-cameraPosition);');
        return;
      }
      shader.vertexShader='varying vec3 viewRayAir;\n'+shader.vertexShader
        .replace('#include <fog_vertex>', 'viewRayAir=mvPosition.xyz*mat3(viewMatrix);');
      const grade=m===facades
        ? 'gl_FragColor.rgb *= mix(vec3(.72,.786,.864),vec3(1.09,.92,.748),smoothstep(.0,18.,viewRayAir.y+cameraPosition.y));'
        : m===src && !summer ? 'gl_FragColor.rgb*=vec3(1.25,1.04,.73);' : '';
      const lit=summer && (mat.isMeshStandardMaterial || mat.isMeshLambertMaterial);
      const source=lit ? shader.fragmentShader.replace('void main() {',
        '#if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0 && defined(SHADOWMAP_TYPE_BASIC)\n#define AVENUE_LIGHT\n#endif\n'+head+'\nvoid main() {') : head+shader.fragmentShader;
      shader.fragmentShader='varying vec3 viewRayAir;\n'+source
        .replace('#include <fog_fragment>','')
        .replace('#include <colorspace_fragment>',grade+'\n gl_FragColor.rgb=air(gl_FragColor.rgb,viewRayAir);\n#include <colorspace_fragment>');
    };
  });
  if (halo) scene.add(halo);
  // Request idle frames only near the avenue, unless motion is reduced.
  const still = window.matchMedia('(prefers-reduced-motion: reduce)');
  let previous=performance.now();
  return (x,z)=>{
    if (halo) halo.count=src.count;
    const now=performance.now();
    if (!still.matches) shared.secondsAir.value+=Math.min(.10,(now-previous)*.001);
    previous=now;
    const axis=-48.42+.169*x+.255*Math.min(0,x+28.);
    shared.streetMist.value=summer ? (1-T.MathUtils.smoothstep(Math.abs(z-axis),10,23))
      *T.MathUtils.smoothstep(x,-117,-98)*(1-T.MathUtils.smoothstep(x,65,84)) : 0;
    return (shared.streetMist.value>0 || (summer && Math.hypot(x-72,z+28)<38)) && !still.matches;
  };
}
