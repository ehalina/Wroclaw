import { setupPlaces } from './map-places.js';
import { panels } from './facade-data.js';

const ns = 'http://www.w3.org/2000/svg';

function element(parent, name, attributes, text = '') {
  const node = document.createElementNS(ns, name);
  for (const [key,value] of Object.entries(attributes)) node.setAttribute(key, value);
  node.textContent = text;
  parent.append(node);
  return node;
}

const line = points => 'M' + points.join('L');
const polygon = rings => rings.map(line).join('');

// Keep the numbers on the same side of each alley on the overview.
// In a neighbourhood view the labels start at the actual camera positions.
const callouts = {
  1: [-200,-114], 2: [-166,-48], 3: [-146,-116], 4: [-106,-65], 17: [-80,-122],
  5: [-25,-87], 6: [14,-60], 18: [7,-17], 19: [58,-44], 11: [90,-5],
  28: [137,5], 33: [186,-20], 29: [233,-20], 32: [225,-72], 31: [138,-45],
  30: [93,-68], 35: [57,-103], 36: [74,-155], 37: [131,-161],
  38: [180,-144], 39: [144,-103], 40: [184,-78],
  15: [48,9], 21: [96,49], 22: [47,54], 23: [-5,37], 24: [-27,79],
  25: [6,118], 27: [58,106]
};

function drawMap(svg, data, entries) {
  function area(shapes, fill, extra = {}) {
    element(svg, 'path', {d: shapes.map(polygon).join(''), 'fill-rule':'evenodd', fill, ...extra});
  }
  area(data.park,'#cdd7b9');
  area(data.water,'#9cc6ca');
  const streets = element(svg,'g', {fill:'none', stroke:'#fffdf4','stroke-linecap':'round','stroke-linejoin':'round'});
  for (const [width, path] of data.streets) {
    element(streets,'path',{d:line(path),'stroke-width':width});
  }
  area(data.background,'#d7cdbb');
  area(data.buildings.map(b => b[2]),'#a1917e');
  area(data.buildings.filter(b => b[0].includes('-CAA2-') || b[0].includes('-C9F4-')).map(b => b[2]), '#aa6842');
  area([data.boundary],'none',{stroke:'#506960','stroke-width':2,'stroke-dasharray':'5 5'});
  const field = element(svg,'path',{d:'M0 0L-36 -58Q0 -77 36 -58Z',fill:'#e86625',opacity:.43});
  const screens = element(svg,'g',{id:'facade-lines','stroke-width':6,'stroke-linecap':'round'});
  for (const {title, wall:[x1,y1,x2,y2]} of panels) {
    const segment = element(screens,'line',{x1,y1,x2,y2});
    element(segment,'title',{},title);
  }
  const landmarks = element(svg,'g',{});
  element(landmarks,'path',{d:'M-254 192v7h100v-7M440 -354l-9 24 9-5 9 5Z',stroke:'#214750','stroke-width':3,fill:'none'});
  element(landmarks,'text',{x:-204,y:182},'100 м');
  element(landmarks,'text',{x:440,y:-365},'С');
  element(landmarks,'text',{x:41,y:168,fill:'#376c71','letter-spacing':7,transform:'rotate(18 41 168)'},'ОДРА');
  element(landmarks,'text',{x:205,y:-231,fill:'#344d3a'},'Ogród Botaniczny');
  const overview = svg.getAttribute('viewBox');
  const leaders = element(svg, 'g', {stroke:'#24424a', fill:'#24424a'});
  const pins = entries.map(({place,button,section}) => {
    const {x,z,point,title} = place;
    const link = element(leaders,'line',{x1:x,y1:z});
    const dot = element(leaders,'circle',{cx:x,cy:z});
    const pin = element(svg,'g',{class:'pin','data-point':point});
    pin.onclick = () => button.click();
    element(pin,'title',{},title);
    element(pin,'circle',{r:16,fill:typeof point === 'number' ? '#24424a' : '#80542c',stroke:'#fff8eb','stroke-width':2});
    element(pin,'text',{y:6,fill:'white'},point);
    button.onmouseenter = button.onfocus = () => pin.classList.add('highlight');
    button.onmouseleave = button.onblur = () => pin.classList.remove('highlight');
    return {pin,link,dot,section,place};
  });
  const player = element(svg,'g',{id:'you'});
  element(player,'path',{d:'M0 -21L15 15 0 9 -15 15Z',fill:'#d45118',stroke:'#fff','stroke-width':4,'stroke-linejoin':'round'});
  return (scene, box) => {
    svg.setAttribute('viewBox',box ? box.join(' ') : overview);
    landmarks.setAttribute('visibility',box ? 'hidden' : 'visible');
    const showScreens = scene.facades?.visible;
    screens.setAttribute('visibility',showScreens ? 'visible' : 'hidden');
    document.getElementById('facade-legend').hidden = !showScreens;
    const {x,z} = scene.camera.position;
    const {width,height} = svg.viewBox.baseVal;
    const metresPerPixel = Math.max(width/svg.clientWidth,height/svg.clientHeight);
    const scale = box ? metresPerPixel : Math.min(1.32,metresPerPixel*.84);
    const pose = 'translate(' + x + ' ' + z + ') rotate(' + (-scene.camera.rotation.y*180/Math.PI) + ') scale(' + scale + ')';
    field.setAttribute('transform',pose);
    player.setAttribute('transform',pose);
    screens.setAttribute('stroke-width',Math.min(6,4*metresPerPixel));
    const active = [];
    for (const entry of pins) {
      const {pin,link,dot,section,place} = entry;
      const visibility = section.hidden ? 'hidden' : 'visible';
      for (const node of [pin,link,dot]) node.setAttribute('visibility',visibility);
      if (section.hidden) continue;
      const label = !box && callouts[place.point];
      active.push({...entry,x:label ? label[0] : place.x,z:label ? label[1] : place.z});
    }
    spreadLabels(active, {x,z}, 37*scale);
    for (const {x,z,pin,link,dot} of active) {
      link.setAttribute('x2',x);
      link.setAttribute('y2',z);
      link.setAttribute('stroke-width',1.6*scale);
      dot.setAttribute('r',2.4*scale);
      pin.setAttribute('transform','translate(' + x + ' ' + z + ') scale(' + scale + ')');
    }
  };
}

// Move only the labels. Keep the player fixed and connect displaced labels
// to their actual coordinates, even when several viewpoints share a street.
function spreadLabels(labels, player, gap) {
  for (let pass = 0; pass < 60; pass++) {
    let moved = false;
    for (let i=0; i<labels.length; i++) {
      const a = labels[i];
      for (let j=-1; j<i; j++) {
        const b = j < 0 ? player : labels[j];
        const dx = a.x-b.x, dz = a.z-b.z;
        const d = Math.hypot(dx,dz);
        if (d >= gap-.01) continue;
        const shift = (gap-d) / (j < 0 ? 1 : 2);
        const sx = d ? shift*dx/d : shift;
        const sz = d ? shift*dz/d : 0;
        a.x += sx;
        a.z += sz;
        if (j >= 0) {
          b.x -= sx;
          b.z -= sz;
        }
        moved = true;
      }
    }
    if (!moved) break;
  }
}

export function setupMap(scene) {
  const dialog = document.getElementById('island-map');
  const open = document.getElementById('open-map');
  const plan = document.getElementById('plan');
  let update, area;
  const places = setupPlaces(scene, dialog, box => {
    area = box;
    update(scene,area);
  });
  new ResizeObserver(() => {
    if (dialog.open) update(scene,area);
  }).observe(plan);
  function show() {
    scene.resetInput();
    if (!update) update = drawMap(plan,scene.map,places.entries);
    dialog.showModal();
    places.reset();
  }
  open.onclick = show;
  document.getElementById('close-map').onclick = () => dialog.close();
  dialog.addEventListener('close', () => scene.resetInput());
  window.addEventListener('keydown', event => {
    if (event.code !== 'KeyM' || event.repeat || event.metaKey || event.altKey || event.ctrlKey || open.disabled) return;
    if (dialog.open) dialog.close();
    else show();
  });
}
