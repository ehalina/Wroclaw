import * as T from './vendor/three/three.module.js';

// Face ranges refer to the current draw order, including cut roofs and prints.
// Only copy the selected triangles, leaving shared materials and batches intact.
export function buildingPicker(scene,model,facades,map,camera,refresh) {
  const district = model.getObjectByName('District').geometry;
  const cathedral = model.getObjectByName('Cathedral').geometry;
  const ids = map.buildings.map(([id]) => id);
  const church = ids.find(id => id.includes('-CAA2-'));
  const blocks = ids.filter(id => id !== church);
  const {ends} = district.userData;
  district.userData.ranges = ends?.map((end,i) => ({id:blocks[i],first:ends[i-1] || 0,end}));
  cathedral.userData.ranges = [{id:church,first:0,end:cathedral.index.count/3}];
  const targets = [...model.children];
  if (facades) targets.push(facades);
  const ray = new T.Raycaster();
  let selected, overlay;

  return point => {
    let id;
    if (point) {
      ray.setFromCamera(point,camera);
      const [hit] = ray.intersectObjects(targets.filter(mesh => mesh.visible));
      if (hit) id = hit.object.geometry.userData.ranges?.find(
        range => hit.faceIndex >= range.first && hit.faceIndex < range.end)?.id;
    }
    if (overlay) {
      scene.remove(overlay);
      overlay.geometry.dispose();
      overlay.material.dispose();
      overlay = null;
    }
    selected = id === selected ? null : id;
    if (selected) {
      const vertices = [];
      for (const mesh of targets) {
        const geometry = mesh.geometry;
        for (const range of geometry.userData.ranges || []) {
          if (range.id !== selected || !mesh.visible) continue;
          const p = geometry.attributes.position;
          for (let i=range.first*3; i<range.end*3; i++) {
            const j = geometry.index ? geometry.index.getX(i) : i;
            vertices.push(p.getX(j),p.getY(j),p.getZ(j));
          }
        }
      }
      const geometry = new T.BufferGeometry();
      geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
      overlay = new T.Mesh(geometry,new T.MeshBasicMaterial({
        color:0x20dbef, transparent:true, opacity:.4, side:T.DoubleSide,
        depthWrite:false, polygonOffset:true, polygonOffsetFactor:-1, polygonOffsetUnits:-2
      }));
      scene.add(overlay);
    }
    refresh();
    return selected;
  };
}
