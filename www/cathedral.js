import { squareShadows } from './cathedral-light.js';
import { softShadow } from './soft-shadow.js';
import * as THREE from './vendor/three/three.module.js';

// The three local images are albedo. Height and roughness are computed in
// linear space below. Never substitute the paving texture named "stone".
export async function cathedralMaps(paths = {
  brick: './katedra/brick.webp', sandstone: './katedra/stone.webp', copper: './katedra/copper.webp'
}) {
  const loader = new THREE.TextureLoader();
  const maps = {};
  const results = await Promise.allSettled(Object.entries(paths).map(async ([name,path]) => {
    const texture = await loader.loadAsync(path);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.wrapS = texture.wrapT = THREE.MirroredRepeatWrapping;
    texture.anisotropy = 4;
    maps[name] = texture;
  }));
  if (results.some(result => result.status==='rejected')) {
    for (const map of Object.values(maps)) map.dispose();
    return null;
  }
  return maps;
}

const varyings = 'varying vec2 metres; varying vec2 fabric; varying vec3 localSite;\n';
const base = /* glsl */ `
  uniform sampler2D brick, sandstone, copper;
  uniform bool retouch;
  float fleck(vec2 cell) {
    vec3 v = fract(cell.xyx * vec3(.1031,.1030,.0973));
    v += dot(v,v.yzx+33.33);
    return fract((v.x+v.y)*v.z);
  }
  // Fade fine joints below a pixel. Sizes are in units of one repeat.
  float joint(float x, float halfWidth) {
    float w = max(.0001,fwidth(x));
    float d = abs(fract(x+.5)-.5);
    return (1.-smoothstep(halfWidth-w*.55,halfWidth+w*.55,d)) *
      min(1.,2.*halfWidth/w);
  }

  // Material numbers correspond to scripts/island/masonry.py.
  vec3 surfaceColour(int kind, vec2 st, vec3 grain, out float relief, out float finish) {
    float dust = grain.g-.44;
    finish = clamp(.81-dust*.5,.6,1.);
    relief = .0028*dust;
    if (kind==1) {
      // 28 courses, about 95 mm per course, including lime mortar.
      vec3 fired = texture2D(brick,st/vec2(2.72,2.66)).rgb;
      #ifdef LINDENS
        // Uneven firing and pale, recessed lime joints on the original bond.
        vec2 block=st/vec2(.544,.285);
        float batch=(fleck(floor(block))-.5)*(1.-smoothstep(.65,1.3,length(fwidth(block))));
        fired*=vec3(1.09,1.31,1.04)*(1.+batch*.35);
        relief+=batch*.002;
        finish-=batch*.13;
      #endif
      float lime = smoothstep(.19,.35,fired.g);
      relief += .003*(fired.r-.32)-.005*lime;
      finish += .07*lime;
      return fired * (1.-lime*.21);
    }
    if (kind==7) {
      vec2 p = vec2(st.x/.173+st.y/.246,st.x/.173-st.y/.246);
      float lead = max(joint(p.x,.032),joint(p.y,.032));
      float shard = fleck(floor(p));
      float closeUp = 1.-smoothstep(.42,1.3,length(fwidth(p)));
      vec3 glass = mix(vec3(.026,.046,.069),vec3(.11,.18,.22),shard*shard);
      glass = mix(vec3(.046,.076,.102),glass,closeUp);
      relief = .004*lead;
      finish = .19+.27*shard;
      return glass * (1.-.85*lead);
    }
    if (kind==8 || kind==9) {
      vec3 patina = mix(texture2D(copper,st/5.33).rgb,vec3(.159,.27,.198),.43);
      float seam = joint(st.x/.535,.032);
      float fold = joint(st.y/1.82+floor(st.x/.535)*.5,.006);
      relief = .017*seam+.006*fold+.008*(patina.g-.29);
      finish = .49+patina.g*.48;
      return patina * vec3(.71,.81,.94) * (1.-.69*seam-.31*fold);
    }
    if (kind==13) {
      vec2 p = st/vec2(.195,.17);
      p.x += floor(p.y)*.5;
      float gap = max(joint(p.x,.04),joint(p.y,.052));
      relief += .012*(fract(p.y)-gap);
      return vec3(.45,.115,.045)*(.74+.4*fleck(floor(p))-.39*gap+dust*.61);
    }
    if (kind==10) {
      float ring = texture2D(sandstone,st*vec2(2.1,.24)).g;
      float board = joint(st.x/.18,.012);
      float stripe = sin(620.*st.x+16.*ring);
      relief += .0013*ring-.003*board+.00031*stripe;
      finish = .55;
      vec3 oak = vec3(.175,.052,.019)*(.21+1.6*ring+.15*stripe-.31*board);
      if (localSite.x<2.) {
        // Carved beads around the six panels of the oak west door.
        vec2 p = vec2(abs(localSite.z)-.72,mod(localSite.y-.207,1.17)-.585);
        float box = max(abs(p.x)-.372,abs(p.y)-.332);
        float angle = atan(p.y,p.x);
        float rose = length(p)-.175-.04*cos(8.*angle);
        float cut = min(abs(box),abs(rose));
        float w = max(.001,fwidth(cut));
        float bevel = 1.-smoothstep(.007,.013+w,cut);
        float boss = 1.-smoothstep(.045,.054+fwidth(p.x),length(p));
        oak *= 1.+.67*bevel-.58*(1.-smoothstep(.013,.029+w,cut+.014));
        relief += .007*bevel+.009*boss;
        oak = mix(oak,vec3(.69,.324,.069),boss);
      }
      return oak;
    }
    if (kind==11 || kind==15) {
      finish = .32;
      return vec3(.86,.49,.108)*(1.+dust);
    }
    if (kind==16) {
      finish = .43;
      return vec3(.235,.143,.065)*(1.+dust);
    }
    if (kind==6) return vec3(.032,.024,.021)*(1.+dust);
    if (kind==12) return vec3(.87,.675,.46)*(1.+dust*.63);
    if (kind==4 || kind==14) {
      vec2 p = st/vec2(.92,.394);
      #ifdef LINDENS
        // Four courses of brick fit one quoin. Keep the two footings
        // and their copings aligned with the projecting plinth at 0.76 m.
        if(retouch && kind==14 && abs(localSite.z)>4.65){
          p.y=st.y/.38;
          if(st.y>.76) p.y+=.5;
        }
      #endif
      p.x += .5*floor(p.y);
      float cut = max(joint(p.x,.006),joint(p.y,.014));
      relief -= .004*cut;
      vec3 tone = kind==4 ? vec3(.52,.56,.63) : vec3(.98,1.,1.02);
      return grain*tone*(.9+.2*fleck(floor(p))-.48*cut);
    }
    if (kind==5) return grain*vec3(.36,.33,.32);
    return grain*(kind==3 ? vec3(1.33,1.44,1.62) : vec3(1.01,1.04,1.12));
  }
`;

// Storywalk colour pass. All variation is locked to the building in metres.
// Use a second scale of the patina to break up large expanses of masonry.
const paint = /* glsl */ `
  // Masonry courses and the eight-petal rose follow westwork.py.
  float nextLedge(float y){
    return y<10. ? 6.65 : y<17. ? 13.97 : y<25. ? 21.1 :
      y<32. ? 28.16 : y<42. ? 37.1 : y<51. ? 46.24 : 56.45;
  }
  float rubyPetal(vec2 p){
    return smoothstep(.34,.82,cos(8.*atan(p.y,p.x)))*smoothstep(.33,.56,length(p));
  }
  #ifdef LINDENS
    // Alternate long faces and headers. Fade to K2's filtered courses when
    // the joints get too small to resolve. All distances are in metres.
    vec3 bond(vec3 base, vec2 st, float grain, float px, inout float relief, inout float finish){
      float detail=1.-smoothstep(.012,.065,px);
      if(detail<=0.) return base;
      float y=st.y+.004*(grain-.44);
      float row=floor(y/.095);
      float x=st.x+.105*mod(row,2.)+.052*fleck(vec2(row,7.));
      float pair=floor(x/.42);
      float split=.27+.022*fleck(vec2(pair,row));
      float u=mod(x,.42);
      float header=step(split,u);
      vec2 cell=vec2(2.*pair+header,row);
      float fire=fleck(cell);
      float wear=fleck(cell+31.);
      float edge=min(min(u,.42-u),abs(u-split));
      float bed=.0475-abs(mod(y,.095)-.0475);
      float chip=smoothstep(.47,.63,grain+.13*(wear-.5));
      float d=min(edge,bed)-.0045-.011*chip-.002*wear;
      float w=max(.001,px*.4);
      float face=smoothstep(-w,w,d);
      float bevel=smoothstep(-.004-w,.01+w,d);
      float grit=clamp(1.45*(grain-.44)+.71*(base.r-.33),-.35,.4);
      vec3 clay=mix(vec3(.185,.048,.03),vec3(.46,.157,.075),fire);
      float ash=smoothstep(.84,.99,wear)*(.45+.44*header);
      clay=mix(clay,vec3(.096,.073,.064),ash);
      vec3 lime=vec3(.38,.31,.234)*(.72+.24*grain);
      vec3 surface=mix(lime,clay,face)*(1.+grit-.27*face*(1.-bevel));
      relief=mix(relief,.003*grit+bevel*(.006+.004*fire-.003*chip),detail);
      finish=mix(finish,.96-.13*face-.14*ash,detail);
      return mix(base,surface,detail);
    }

    // Interlock limestone quoins with the brick returns of the bottom
    // buttresses. westwork.py also uses BLOCK for the central porch.
    float pierStone(vec3 site,float px){
      bool north=site.z<0.;
      float offset=site.x-(north ? 5.24 : 5.04);
      float across=abs(site.z)-(north ? 8.12 : 8.43);
      float inset=7.12-max(-offset,across);
      float row=floor(site.y/.38+.5);
      float reach=.24+.24*mod(row,2.)+.15*fleck(vec2(row,3.));
      float foot=1.-smoothstep(.95-px,.95+px,site.y);
      return max(foot,1.-smoothstep(reach-px,reach+px,inset));
    }

    vec3 oldMasonry(vec3 colour, inout int kind, vec3 site, vec2 st, vec3 grain,
                    inout float relief, inout float finish) {
      float y=site.y;
      float tower=site.z<0. ? -8.12 : 8.43;
      float across=abs(site.z-tower);
      float front=1.-smoothstep(2.,5.,site.x);
      vec2 face=vec2(site.x+.91*site.z,y);
      float salt=texture2D(sandstone,face*vec2(.21,.16)).g;
      float drip=texture2D(copper,face*vec2(1.13,.14)).g;
      float damp=1.-smoothstep(.2,2.4,y+2.7*(drip-.29));
      float exposure=smoothstep(.32,.54,salt+.63*(drip-.3));
      float crust=texture2D(sandstone,face*vec2(.31,.59)+vec2(.63,.14)).g;
      float pits=smoothstep(.34,.53,crust+.51*(grain.g-.44));
      float px=max(.0001,length(fwidth(st)));
      bool pierBase=kind==14 && abs(site.z)>4.65;
      if(kind==1 || pierBase){
        float stone=0.;
        vec3 block=colour;
        if(pierBase){
          stone=pierStone(site,px);
          colour=texture2D(brick,st/vec2(2.72,2.66)).rgb*vec3(1.09,1.31,1.04);
        }
        float depth=relief;
        colour=bond(colour,st,grain.g,px,relief,finish);
        float mortar=smoothstep(.14,.29,colour.g);
        vec3 clay=mix(vec3(.77,.77,.71),vec3(1.61,1.91,1.51),exposure);
        colour*=mix(clay,vec3(1.14,1.02,.85),mortar);
        colour*=1.+.5*(pits-.5);
        // Soiling immediately below the projecting courses of the west towers.
        float ledge=nextLedge(y);
        float runoff=1.-smoothstep(.04,1.18,abs(ledge-y-.09+.74*(drip-.31)));
        float pier=smoothstep(2.28,2.82,across);
        float recess=1.-smoothstep(.04,.77,abs(across-2.53));
        float side=smoothstep(12.,14.,abs(site.z))*(1.-smoothstep(9.,11.,site.x));
        float west=max(front*smoothstep(3.,4.7,abs(site.z)),side);
        float chalk=smoothstep(.46,.61,salt+.63*(grain.g-.44)+.12*damp);
        colour=mix(colour,vec3(.39,.334,.27),chalk*(.22+.35*runoff));
        if(pierBase){
          float course=smoothstep(.75,.78,y)*(1.-smoothstep(.93,.97,y));
          float groove=1.-smoothstep(.007,.021+px,abs(y-.82));
          block*=vec3(.86,.85,.82)*(.76+.4*exposure);
          block*=.67+.33*smoothstep(.94,.98,y)+.41*course-.33*groove;
          colour=mix(colour,block,stone);
          depth+=.019*course-.009*groove;
          relief=mix(relief,depth+.012,stone);
          if(stone<.5) kind=1;
        }
        colour*=1.+west*(.13*pier-.56*runoff-.39*recess);
        // A narrow carved band under the first projecting course.
        float band=6.62-y;
        if(west>0. && band>0. && band<.24){
          vec2 p=vec2(mod(st.x,.21)-.105,band-.115);
          // Four overlapping lobes, one per quadrant by reflection.
          float hollow=length(abs(p)-vec2(.03));
          float cut=(1.-smoothstep(.045-px,.059+px,hollow))*(1.-smoothstep(.015,.07,px));
          float trim=west*smoothstep(0.,.03+px,.12-abs(band-.12));
          colour=mix(colour,grain*vec3(.73,.65,.59)*(.91-.68*cut),trim);
          relief+=trim*(.016-.014*cut);
        }
      } else if(kind==2 || kind==3 || kind==4 || kind==14){
        float beds=joint((y+.13)/.46,.017);
        float stain=smoothstep(.32,.54,drip+.28*(.45-grain.g));
        colour*=mix(vec3(1.02,.92,.79),vec3(.54,.44,.33),stain);
        colour*=1.+.52*(exposure-.5)+.39*(pits-.5)-(kind==14 ? 0. : .45*beds);
        float oxide=smoothstep(.38,.57,drip+.24*(crust-.45));
        colour*=mix(vec3(1.),vec3(.43,.64,.59),oxide);
        // A weathered drip edge on the tower string courses. Keep the
        // raised lip bright and collect grime in the groove just below.
        if((kind==2 || kind==3) && site.x<10. && abs(site.z)>3.){
          float h=y-nextLedge(y);
          float lip=1.-smoothstep(.017,.045+px,abs(h-.135));
          float slot=1.-smoothstep(.008,.025+px,abs(h-.065));
          float fade=1.-smoothstep(.04,.16,px);
          colour*=1.+fade*(.46*lip-.71*slot);
          relief+=fade*(.012*lip-.008*slot);
        }
      } else if(kind==7){
        vec3 eye=normalize(vViewPosition);
        float sky=1.-abs(dot(normalize(vNormal),eye));
        colour=colour*(.72+.65*pits)+vec3(.042,.073,.098)*(.42+sky+exposure*.39);
        colour*=1.-.49*joint(y/1.08,.039);
        vec2 p=vec2(site.z,y-19.86);
        float radius=length(p);
        float ruby=rubyPetal(p);
        vec3 enamel=mix(vec3(.036,.16,.22),vec3(.48,.088,.035),ruby);
        colour=mix(colour,enamel*(.85+grain.g),front*(1.-smoothstep(1.84,1.96,radius)));
      } else if(kind==8 || kind==9){
        colour*=mix(vec3(.81,1.05,1.01),vec3(1.31,1.74,1.66),exposure);
        colour*=1.-.51*joint(y/1.54,.034);
      } else if(kind==10 || kind==6){
        colour*=vec3(.88,.81,.76);
      } else if(kind==11 || kind==15){
        colour*=vec3(1.8,1.63,1.27);
      }
      if(kind==1 || kind==14 || kind==4){
        float moss=smoothstep(.265,.42,drip+.38*(grain.g-.44))*damp;
        colour=mix(colour,vec3(.077,.095,.044)*(.54+grain.g),moss*.87);
      }
      return colour*mix(vec3(1.),vec3(.46,.51,.48),damp);
    }
  #else
  #ifdef AUTUMN
  // Westwork coordinates match tower() and west_window() in westwork.py.
  vec3 westFinish(vec3 colour, int kind, vec3 site, float grain, float drip) {
    float y=site.y;
    float towerAxis=site.z<0. ? -8.12 : 8.43;
    float across=abs(site.z-towerAxis);
    if (kind==1) {
      // Soot beneath string courses, washed edges on the stepped piers.
      float ledge=nextLedge(y);
      float runoff=1.-smoothstep(.0,1.27,abs(ledge-y+.6*(drip-.3)));
      float worn=smoothstep(2.28,2.77,across);
      vec2 block=vec2(site.z+.45*site.x,y);
      float fire=texture2D(sandstone,block*vec2(.17,.28)).g;
      vec3 clay=mix(vec3(.64,.62,.72),vec3(1.58,1.39,1.17),smoothstep(.25,.62,fire));
      colour*=clay*mix(vec3(.92,.87,.94),vec3(1.25,1.24,1.12),worn);
      colour*=1.-runoff*(.48+.65*(drip-.3));
    } else if (kind==2 || kind==3 || kind==14) {
      // Pale limestone with iron stains in pores and dark block joints.
      float bed=joint((y+.13)/.46,.014);
      float rust=smoothstep(.32,.54,drip+.28*(.45-grain));
      colour*=mix(vec3(1.43,1.35,1.19),vec3(.86,.64,.45),rust)*(1.-.41*bed);
    } else if (kind==7) {
      // Ruby and amber insets follow the eight petals of the central rose.
      vec2 p=vec2(site.z,y-19.86);
      float radius=length(p);
      float ruby=rubyPetal(p);
      vec3 enamel=mix(vec3(.035,.154,.24),vec3(.58,.051,.021),ruby);
      enamel=mix(enamel,vec3(.98,.46,.095),1.-smoothstep(.055,.105,abs(radius-1.48)));
      colour=mix(colour,colour*.43+enamel*(.56+grain),1.-smoothstep(1.89,1.97,radius));
    } else if (kind==11 || kind==15) {
      colour*=vec3(1.73,1.44,.95);
    }
    return colour;
  }
  #endif
  vec3 painted(vec3 colour, int kind, vec3 site, vec2 st, vec3 grain) {
    float y = site.y;
    float u = site.x;
    float v = abs(site.z);
    vec2 face = vec2(u+site.z*.91,y);
    float wash = texture2D(copper,face*.062+vec2(.21,.56)).g;
    float drip = texture2D(copper,face*vec2(.94,.094)).g;
    float bloom = smoothstep(.17,.48,wash+.56*(drip-.28));
    float tide = 1.-smoothstep(.08,1.54,y+1.54*(wash-.3)+2.5*(drip-.29));
    float fade = smoothstep(1.,27.,y);
    #ifdef AUTUMN
      float westFace=(1.-smoothstep(2.,4.,u))*(1.-smoothstep(13.,15.,v));
      if (westFace>0.) colour=mix(colour,westFinish(colour,kind,site,grain.g,drip),westFace);
    #endif
    float marks = .08+.93*(grain.g-.44)+1.14*(drip-.31);
    if (kind==7) {
      vec2 panes = vec2(st.x/.173+st.y/.246,st.x/.173-st.y/.246);
      float cut = fleck(floor(panes));
      float sparkle = 1.-smoothstep(.3,1.35,length(fwidth(panes)));
      vec3 jewel = cut>.93 ? vec3(.33,.041,.016) : cut<.074 ? vec3(.026,.104,.34) : colour;
      vec3 ray = normalize(vViewPosition);
      float sheen = pow(1.-abs(dot(normalize(vNormal),ray)),3.);
      colour = mix(colour,jewel,sparkle*.81);
      colour += vec3(.57,.74,.83)*(.23*sheen+.09*bloom);
      return colour*(.43+.64*bloom+.51*fade)+vec3(.61,.27,.078)*sparkle*smoothstep(.979,1.,cut);
    }
    if (kind==8 || kind==9) {
      vec3 verdigris = mix(vec3(.5,.52,.56),vec3(1.22,1.29,1.24),bloom);
      return colour*verdigris*(.92+.19*marks);
    }
    // Warm weathering towards the upper brick courses. Lower stone collects
    // damp grey-green deposits. Keep the carving lighter than the recesses.
    if (kind==1 || kind==13) {
      colour *= mix(vec3(.61,.58,.67),vec3(1.34,1.58,1.21),bloom);
      colour *= vec3(1.01,1.05,1.)*(.8+.56*fade+.21*marks);
    } else if (kind==12) {
      colour *= mix(vec3(.78,.51,.49),vec3(1.02,.96,.93),bloom);
    } else if (kind==10 || kind==6) {
      colour *= vec3(1.19,.88,.67)*(.7+.5*bloom+.21*marks);
    } else if (kind!=11 && kind!=15 && kind!=16) {
      vec3 honey = mix(vec3(.63,.5,.49),vec3(1.22,1.06,.87),bloom);
      float stain = smoothstep(.37,.47,drip)*(.7+.3*sin(y));
      colour *= mix(honey,vec3(.5,.71,.64),stain);
      colour *= (.89+.31*marks)*(kind==3 ? 1.17 : 1.);
    }
    // Abrasion at the base and shelter from rain inside the three porches.
    colour *= mix(vec3(1.),vec3(.52,.55,.49),tide);
    float west = (1.-smoothstep(2.22,2.9,v))*(1.-smoothstep(5.4,7.77,y))*smoothstep(-2.,1.75,u);
    float side = (1.-smoothstep(3.9,5.2,abs(u-30.))) * (1.-smoothstep(3.8,5.9,y))
      * (1.-smoothstep(12.8,site.z<0. ? 16.1 : 14.6,v));
    colour *= 1.-.51*max(west*(1.-smoothstep(2.,5.,u)),side);
    return max(vec3(.003),colour);
  }
  #endif
`;

// Diffuse morning bounce from the open square, stronger on upper mouldings.
// Evaluate separately from albedo, using the relief normal and sky access.
const morning = /* glsl */ `
  #if defined(LINDENS) && defined(WEST_LIGHT)
    if(retouch){
      vec3 n=transformDirectionByInverseViewMatrix(normal,viewMatrix);
      float sunward=smoothstep(-.4,.84,dot(n,vec3(.2065,0.,.9784)));
      float high=smoothstep(4.,48.,localSite.y);
      float right=smoothstep(-11.,14.,localSite.z);
      float openSky=smoothstep(.12,.95,fabric.y);
      float tower=1.-smoothstep(10.,19.,localSite.x);
      float stone=kind==2 || kind==3 || kind==14 ? 1. : 0.;
      float carving=kind==3 ? .19 : 0.;
      float slope=clamp(dot(n,normalize(vec3(-.72,.47,.54))),0.,1.);
      float bounce=(.12+.30*high+.29*right+.51*sunward)*(.19+.81*slope);
      bounce*=.32+.68*openSky;
      float edge=smoothstep(1.8,4.6,localSite.z-(localSite.z<0. ? -8.12:8.43))
        *smoothstep(3.,4.7,abs(localSite.z));
      float rim=pow(sunward,3.)*(.25+.75*high);
      bounce+=.44*edge*(.23+.77*high)*openSky+.36*rim;
      // The southern tower catches light from the bright gap above the roofs.
      float sunEdge=smoothstep(8.6,13.2,localSite.z)*smoothstep(6.,28.,localSite.y);
      bounce+=.65*sunEdge*openSky;
      if(kind==8 || kind==9) bounce+=.87*rim;
      if(kind==7) bounce*=.71;
      if(kind==14 || kind==4) bounce*=.58;
      if(tower>0.){
        vec3 view=transformDirectionByInverseViewMatrix(normalize(vViewPosition),viewMatrix);
        vec3 face=transformDirectionByInverseViewMatrix(normalize(vNormal),viewMatrix);
        if(!gl_FrontFacing) face=-face;
        float lit=squareVisibility(cameraPosition-view*length(vViewPosition),face);
        float diffuse=max(0.,dot(n,squareLight));
        float beam=lit*diffuse;
        float glint=max(0.,dot(n,normalize(view+squareLight)));
        bool metal=kind==8 || kind==9 || kind==11 || kind==15 || kind==16;
        float shine=metal ? 1.95 : .04+.18*stone+carving;
        float exponent=metal ? 28. : 17.;
        if(kind==7){
          // Small differences in the angle of old panes break the reflection.
          vec2 pane=floor(metres/vec2(.38,.54));
          vec2 tilt=vec2(fleck(pane),fleck(pane+19.))-.5;
          vec3 paneNormal=normalize(n+vec3(0.,tilt*.23));
          glint=max(0.,dot(paneNormal,normalize(view+squareLight)));
          shine=.48;
          exponent=29.;
          beam*=.68;
        }
        if(kind==11 || kind==15) shine+=1.35;
        vec3 gold=vec3(1.,.745,.425);
        outgoingLight*=1.-.16*tower*(1.-beam);
        float fill=bounce*(.32+.43*lit)*(1.+.15*stone+carving);
        outgoingLight+=gold*tower*(diffuseColor.rgb*(fill+beam*(.67+.55*high))
          +shine*pow(glint,exponent)*beam);
      }
    }
  #endif
`;

export function cathedralMaterial(maps, retouch, westLight) {
  const material = new THREE.MeshStandardMaterial({side:THREE.DoubleSide});
  if(westLight) material.defines.WEST_LIGHT=1;
  material.customProgramCacheKey = () => 'cathedral';
  material.onBeforeCompile = shader => {
    shader.uniforms.retouch = retouch;
    if(westLight) Object.assign(shader.uniforms,westLight.uniforms);
    for (const name of ['brick','sandstone','copper']) shader.uniforms[name] = {value:maps[name]};
    shader.vertexShader = varyings+'attribute vec2 _masonry;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>', `#include <begin_vertex>
      fabric = _masonry;
      metres = uv;
      vec2 delta = position.xz-vec2(71.85,-28.25);
      localSite = vec3(dot(delta,vec2(cos(.208),-sin(.208))),position.y-.05,
        dot(delta,vec2(sin(.208),cos(.208))));`);
    shader.fragmentShader = varyings+shader.fragmentShader
      .replace('#include <shadowmap_pars_fragment>',softShadow)
      .replace('#include <aomap_fragment>',`
        float openness = clamp(fabric.y,0.,1.);
        reflectedLight.indirectDiffuse *= retouch ? .22+.8*openness*openness : .41+.59*openness;
        reflectedLight.indirectSpecular *= openness;
      `)
      .replace('void main() {',base+paint+(westLight ? squareShadows : '')+'\nvoid main() {')
      .replace('#include <color_fragment>',`
        int kind = int(255.*fabric.x+.5);
        vec3 grain = texture2D(sandstone,metres/1.83).rgb;
        float relief, finish;
        vec3 albedo = surfaceColour(kind,metres,grain,relief,finish);
        #ifdef LINDENS
          diffuseColor.rgb = retouch ? oldMasonry(albedo,kind,localSite,metres,grain,relief,finish) : albedo;
        #else
          diffuseColor.rgb = retouch ? painted(albedo,kind,localSite,metres,grain) : albedo;
        #endif
      `)
      .replace('#include <opaque_fragment>',morning+'\n#include <opaque_fragment>')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(finish,.18,1.);')
      .replace('#include <normal_fragment_maps>',`
        // Surface gradient of the relief in metres (Mikkelsen).
        vec3 dx = -dFdx(vViewPosition), dy = -dFdy(vViewPosition);
        vec3 r1 = cross(dy,normal), r2 = cross(normal,dx);
        float det = dot(dx,r1);
        vec3 gradient = (r1*dFdx(relief)+r2*dFdy(relief))*sign(det)/max(abs(det),1e-8);
        normal = normalize(normal-clamp(gradient,vec3(-.57),vec3(.57)));
      `);
  };
  return material;
}
