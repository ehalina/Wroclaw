import { views } from './island.js';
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

function drawMap(svg, data, list) {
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
  element(svg,'path',{d:'M-254 192v7h100v-7M440 -354l-9 24 9-5 9 5Z',stroke:'#214750','stroke-width':3,fill:'none'});
  element(svg,'text',{x:-204,y:182},'100 м');
  element(svg,'text',{x:440,y:-365},'С');
  element(svg,'text',{x:41,y:168,fill:'#376c71','letter-spacing':7,transform:'rotate(18 41 168)'},'ОДРА');
  element(svg,'text',{x:205,y:-231,fill:'#344d3a'},'Ogród Botaniczny');
  const pins = views.map(({x,z},i) => {
    const pin = element(svg,'g',{class:'pin',transform:'translate(' + x + ' ' + z + ')'});
    pin.onclick = () => list.children[i].click();
    element(pin,'circle',{r:17,fill:'#24424a',stroke:'#fff8eb','stroke-width':3});
    element(pin,'text',{y:6,fill:'white'},i+1);
    return pin;
  });
  const player = element(svg,'g',{id:'you'});
  element(player,'path',{d:'M0 -21L15 15 0 9 -15 15Z',fill:'#d45118',stroke:'#fff','stroke-width':4,'stroke-linejoin':'round'});
  return (camera, showScreens) => {
    screens.setAttribute('visibility',showScreens ? 'visible' : 'hidden');
    document.getElementById('facade-legend').hidden = !showScreens;
    const {x,z} = camera.position;
    const pose = 'translate(' + x + ' ' + z + ') rotate(' + (-camera.rotation.y*180/Math.PI) + ')';
    field.setAttribute('transform',pose);
    player.setAttribute('transform',pose);
    pins.forEach((pin,i) => pin.setAttribute('visibility', Math.hypot(views[i].x-x,views[i].z-z)<32 ? 'hidden' : 'visible'));
  };
}

export function setupMap(scene) {
  const dialog = document.getElementById('island-map');
  const open = document.getElementById('open-map');
  const list = document.getElementById('viewpoints');
  const plan = document.getElementById('plan');
  let update;
  function show() {
    scene.resetInput();
    if (!update) update = drawMap(plan,scene.map,list);
    update(scene.camera,scene.facades?.visible);
    const {x,z} = scene.camera.position;
    views.forEach((view,i) => {
      const distance = Math.round(Math.hypot(view.x-x,view.z-z));
      list.children[i].lastChild.textContent = distance < 2 ? 'здесь' : distance + ' м';
    });
    dialog.showModal();
    dialog.scrollTop = 0;
  }
  views.forEach((view,i) => {
    const button = document.createElement('button');
    button.type = 'button';
    const number = document.createElement('span');
    number.textContent = i+1;
    button.append(number,view.title,document.createElement('small'));
    button.onclick = () => {
      scene.visit(view);
      dialog.close();
    };
    list.append(button);
  });
  open.onclick = show;
  document.getElementById('close-map').onclick = () => dialog.close();
  dialog.addEventListener('close', () => scene.resetInput());
  window.addEventListener('keydown', event => {
    if (event.code !== 'KeyM' || event.repeat || event.metaKey || event.altKey || event.ctrlKey || open.disabled) return;
    if (dialog.open) dialog.close();
    else show();
  });
}
