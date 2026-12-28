import * as THREE from './vendor/three/three.module.js';

// A single dressed block. X spans one instance, Y and Z are in metres.
// Duplicate corners across the cuts for a sharp change of normal on a bevel.
export function kerbGeometry() {
  const positions=[], uvs=[], indices=[], colors=[];
  function face(points,uv) {
    const start=positions.length/3;
    for (let i=0;i<points.length;i++) {
      const p=points[i];
      positions.push(...p);
      uvs.push(...uv[i]);
      const base = THREE.MathUtils.smoothstep(p[1],.005,.103);
      const end = p[0]<.01 || p[0]>.99;
      const shade = (.18+.82*base)*(end ? .44 : 1);
      colors.push(shade,shade,shade);
      if (i>=2) indices.push(start,start+i-1,start+i);
    }
  }
  // The shortened end sections cut back both upper corners and the arris.
  function section(x) {
    const cut = x<.01 || x>.99 ? .013 : 0;
    const w=.105-cut*.6, h=.103-cut;
    return [[x,-.06,-w],[x,h-.024,-w],[x,h,-w+.022],
      [x,h,w-.022],[x,h-.024,w],[x,-.06,w]];
  }
  const rings=[.005,.019,.27,.39,.69,.981,.995].map(section);
  const t=[-.168,-.024,0,.166,.19,.334];
  for (let j=1; j<rings.length; j++) {
    const a=rings[j-1], b=rings[j];
    for (let i=0;i<a.length-1;i++) {
      face([a[i],a[i+1],b[i+1],b[i]],
        [[a[i][0],t[i]],[a[i][0],t[i+1]],[b[i][0],t[i+1]],[b[i][0],t[i]]]);
    }
  }
  for (const end of [rings[0].slice().reverse(),rings.at(-1)]) {
    face(end,end.map(([,y,z])=>[z,y]));
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geo.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));
  geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

export function kerbMaterial(granite) {
  const mat = new THREE.MeshStandardMaterial({
    color:0xb8afa0,vertexColors:true,normalMap:granite,roughness:.71
  });
  mat.onBeforeCompile = shader => {
    shader.vertexShader = shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      // Anchor wear to the street, not gl_InstanceID (the visible list changes).
      vec2 origin = instanceMatrix[3].xz;
      float seed = dot(origin,vec2(23.41,13.13));
      float side = sign(position.z);
      float wear = sin(seed+position.x*37.+side*5.);
      float nick = pow(max(0.,wear),6.);
      float rim = smoothstep(.055,.105,abs(position.z));
      transformed.y += .005*sin(seed)+.002*wear-.015*rim*nick;
      transformed.z -= side*(.002*cos(seed*1.9)+nick*.009)*rim;
      vNormalMapUv = uv*vec2(length(instanceMatrix[0].xyz),1.)+origin;
    `);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <color_fragment>',`
        #include <color_fragment>
        vec3 crystal = texture2D(normalMap,vNormalMapUv*1.07).rgb;
        vec3 grit = texture2D(normalMap,vNormalMapUv.yx*2.7).rgb;
        float quartz = crystal.b*.71 + grit.b*.29;
        diffuseColor.rgb *= max(.19,1.+2.35*(quartz-.53));
      `)
      .replace('#include <roughnessmap_fragment>',`
        float roughnessFactor = clamp(roughness+.4*(.45-quartz),.46,.92);
      `)
      .replace('#include <normal_fragment_maps>',`
        vec2 bump = (crystal.rg-.5)*1.75 + (grit.gr-.5)*1.18;
        normal = normalize(tbn*vec3(bump,1.));
      `);
  };
  return mat;
}
