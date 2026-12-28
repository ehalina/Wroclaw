import * as THREE from '../vendor/three/three.module.js';

// Local linearisation of EPSG:2180 at (363200, 362600). Grid north differs
// from true north by about 1.52 degrees here. Only send the pose on a click.
export function streetView(camera) {
  const {x,z} = camera.position;
  const lat = 51.11382163 + .0000002388*x - .0000089898*z;
  const lon = 17.04498549 + .0000142821*x + .0000003795*z;
  const heading = (358.48 - camera.rotation.y * 180/Math.PI) % 360;
  const pitch = camera.rotation.x * 180/Math.PI;
  const query = new URLSearchParams({
    api:1, map_action:'pano', viewpoint:lat.toFixed(6)+','+lon.toFixed(6),
    heading:heading.toFixed(1), pitch:pitch.toFixed(1)
  });
  return 'https://www.google.com/maps/@?' + query;
}

// Each view occupies two rows of the atlas. U follows the aerial survey's
// horizontal axis, not the length of the bent screen.
export function geometry(paths) {
  const positions = [], uv = [], indices = [];
  for (const [i,{side,points}] of paths.entries()) {
    const axis = side === 'N' || side === 'S' ? 0 : 1;
    const origin = points[0][axis];
    const end = points.at(-1)[axis] - origin;
    for (let j=1; j<points.length; j++) {
      const a = points[j-1], b = points[j];
      const start = (a[axis]-origin)/end, finish = (b[axis]-origin)/end;
      for (let half=0; half<2; half++) {
        const left = Math.max(start,half/2), right = Math.min(finish,(half+1)/2);
        if (right <= left) continue;
        const k = positions.length/3, row = 2*i+half;
        for (const u of [left,right]) {
          const t = (u-start)/(finish-start);
          const x = a[0]+(b[0]-a[0])*t, z = a[1]+(b[1]-a[1])*t;
          positions.push(x,-6,z, x,54,z);
          uv.push(2*u-half,1-(row+1)/8, 2*u-half,1-row/8);
        }
        indices.push(k,k+1,k+2,k+2,k+1,k+3);
      }
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  geo.setIndex(indices);
  return geo;
}

async function load() {
  const response = await fetch('./perimeter/path.json');
  if (!response.ok) throw new Error('Missing perimeter');
  const paths = await response.json();
  const texture = await new THREE.TextureLoader().loadAsync('./perimeter/banks.webp');
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  const material = new THREE.MeshBasicMaterial({
    map:texture, side:THREE.DoubleSide, alphaTest:.5, alphaToCoverage:true
  });
  material.addEventListener('dispose',()=>texture.dispose());
  return new THREE.Mesh(geometry(paths),material);
}

export function install({scene,camera,model,renderer,visit,views,requestFrame}) {
  const style = document.createElement('link');
  style.rel = 'stylesheet';
  style.href = './perimeter/preview.css';
  document.head.append(style);
  const panel = document.createElement('div');
  panel.id = 'banks';
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = 'Берега';
  button.title = 'Фотографии за границей прогулки (B)';
  button.setAttribute('aria-keyshortcuts','B');
  button.setAttribute('aria-pressed','false');
  const link = document.createElement('a');
  link.textContent = 'Street View';
  link.href = streetView(camera);
  link.hidden = true;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.title = 'Открыть ближайшую панораму Google Maps по направлению взгляда';
  for (const event of ['focus','pointerdown','click']) {
    link.addEventListener(event,() => { link.href = streetView(camera); });
  }
  panel.append(button,link);
  document.getElementById('view-tools').prepend(panel);
  const credit = document.createElement('p');
  credit.textContent = 'Берега · локальный просмотр. Główny Urząd Geodezji i Kartografii, Geoportal, MGGP Aero, Wrocław. Наклонные ортофото и высоты NMPT от 20.03.2025, получены 28.12.2026. Фасады спроецированы на упрощённые экраны. Привязка приблизительная.';
  document.querySelector('#credits').append(credit);
  const beyond = model.getObjectByName('Beyond');
  let banks;
  button.onclick = async () => {
    if (!banks) {
      button.disabled = true;
      button.textContent = 'Загрузка…';
      try {
        banks = await load();
        banks.visible = false;
        scene.add(banks);
      } catch {
        button.textContent = 'Повторить';
        button.title = 'Не удалось загрузить фотографии берегов';
        return;
      } finally {
        button.disabled = false;
      }
    }
    banks.visible = !banks.visible;
    if (beyond) beyond.visible = !banks.visible;
    button.textContent = 'Берега';
    button.title = (banks.visible ? 'Скрыть' : 'Показать') + ' фотографии берегов (B)';
    button.setAttribute('aria-pressed',String(banks.visible));
    link.hidden = !banks.visible;
    renderer.shadowMap.needsUpdate = true;
    requestFrame();
  };
  document.addEventListener('keydown', event => {
    if (event.code === 'KeyB' && !event.repeat && !event.metaKey && !event.ctrlKey && !event.altKey &&
        !document.querySelector('dialog[open]') && !event.target.matches?.('input, textarea, select')) button.click();
  });
  const preset = new URLSearchParams(location.search).get('banks');
  if (preset === 'river' || preset === 'bridge') {
    visit(views[preset === 'river' ? 5 : 2]);
    button.click();
  }
}
