import { createDiagnostics } from './diagnostics.js';

let diagnostics;
const canvas = document.getElementById('view');
const status = document.getElementById('status');
const toggle = document.getElementById('toggle');
const stats = document.getElementById('stats');
const retry = document.getElementById('retry');
const mapButton = document.getElementById('open-map');
const mapDialog = document.getElementById('island-map');
const facadeButton = document.getElementById('facades');
const facadeInfo = document.getElementById('facade-info');
const cathedral = document.getElementById('katedra');
const modes = cathedral.querySelectorAll('button');
let facadeTimer;
let tap;
const copyStats = document.getElementById('copy-stats');
const copyResult = document.getElementById('copy-result');
const copyText = document.getElementById('copy-text');
let snapshot;
let feedbackTimer;
const sound = document.getElementById('sound');
const ambient = document.getElementById('ambient');
const soundError = document.getElementById('sound-error');
let soundErrorTimer;
let sampleX, sampleZ;
let scene;
let frame = 0;
let lastSample = 0;
let frames = 0;
let lost = false;
let paused = false;
let first = null;

function setSound(enabled) {
  sound.setAttribute('aria-pressed', String(enabled));
  sound.title = enabled ? 'Выключить звук' : 'Включить звук';
  soundError.hidden = true;
  syncSound();
}

function syncSound() {
  if (sound.getAttribute('aria-pressed') !== 'true' || paused || document.hidden) {
    ambient.pause();
    return;
  }
  if (ambient.error) ambient.load();
  ambient.play().catch(error => {
    if (error.name === 'AbortError') return;
    setSound(false);
    soundError.hidden = false;
    clearTimeout(soundErrorTimer);
    soundErrorTimer = setTimeout(() => { soundError.hidden = true; }, 3000);
  });
}

sound.onclick = () => setSound(sound.getAttribute('aria-pressed') !== 'true');

function updateFacades() {
  if (selectedId) selectBuilding(null);
  const active = Boolean(scene.facades?.visible);
  facadeButton.disabled = !scene.facades;
  facadeButton.setAttribute('aria-pressed',String(active));
  facadeButton.title = !scene.facades ? 'Изображения фасадов недоступны' :
    active ? 'Скрыть фасады (F)' : 'Показать фасады (F)';
  facadeInfo.hidden = true;
}

facadeButton.onclick = () => {
  scene.facades.visible = !scene.facades.visible;
  updateFacades();
  requestFrame();
};

modes.forEach((button,index) => {
  button.onclick = () => {
    if (cathedral.hidden) return;
    if (scene.facades) scene.facades.visible = false;
    updateFacades();
    scene.showSkin(index+1);
    modes.forEach(item => item.setAttribute('aria-pressed',String(item===button)));
    requestFrame();
  };
});

const editor = document.getElementById('building-editor');
const nameInput = document.getElementById('building-name');
const feedback = editor.querySelector('output');
const storageKey = 'tumski.buildingNames.v1';
let selectedId;
function readNames() {
  const values = JSON.parse(localStorage.getItem(storageKey) || '[]');
  return new Map(values.filter(([key,value]) => typeof key === 'string' && typeof value === 'string'));
}
function selectBuilding(point) {
  facadeInfo.hidden = true;
  selectedId = scene.pick(point);
  editor.hidden = !selectedId;
  if (!selectedId) return;
  editor.querySelector('small').textContent = '№ ' + (scene.map.buildings.findIndex(([id]) => id === selectedId)+1);
  feedback.textContent = '';
  nameInput.value = '';
  try {
    nameInput.value = readNames().get(selectedId) || '';
  } catch {
    feedback.textContent = 'Хранилище имён недоступно';
  }
}
editor.querySelector('button').onclick = () => selectBuilding(null);
nameInput.oninput = () => { feedback.textContent = ''; };
editor.onkeydown = event => {
  event.stopPropagation();
  if (event.key === 'Escape') selectBuilding(null);
};
editor.onsubmit = event => {
  event.preventDefault();
  if (!selectedId) return;
  const name = nameInput.value.normalize().trim().replace(/\s+/gu,' ');
  try {
    const names = readNames();
    for (const [id,value] of names) {
      if (id !== selectedId && name && value.toLowerCase() === name.toLowerCase()) {
        feedback.textContent = 'Это имя уже занято';
        nameInput.focus();
        return;
      }
    }
    if (name) names.set(selectedId,name);
    else names.delete(selectedId);
    localStorage.setItem(storageKey,JSON.stringify([...names]));
    nameInput.value = name;
    nameInput.blur();
    feedback.textContent = name ? 'Имя сохранено' : 'Имя удалено';
  } catch {
    feedback.textContent = 'Не удалось сохранить имя в браузере';
  }
};

const pointAt = event => ({
  x: 2*event.clientX/canvas.clientWidth - 1,
  y: 1 - 2*event.clientY/canvas.clientHeight
});
let lastTouch, touchTime = -Infinity;
canvas.addEventListener('dblclick', event => {
  if (scene && event.button === 0 && !event.sourceCapabilities?.firesTouchEvents &&
      event.timeStamp-touchTime>500) selectBuilding(pointAt(event));
});

// A short tap can inspect a print on either half of the touch controls.
canvas.addEventListener('pointerdown', event => {
  facadeInfo.hidden = true;
  tap = event.isPrimary && event.button === 0 && scene ? event : null;
});
canvas.addEventListener('pointermove', event => {
  if (tap && Math.hypot(event.clientX-tap.clientX,event.clientY-tap.clientY)>6) tap = null;
});
canvas.addEventListener('pointercancel', () => { tap = null; });
canvas.addEventListener('pointerup', event => {
  if (tap?.pointerId !== event.pointerId) return;
  tap = null;
  if (event.pointerType === 'touch') {
    touchTime = event.timeStamp;
    const previous = lastTouch;
    lastTouch = event;
    if (previous && event.timeStamp-previous.timeStamp<400 &&
        Math.hypot(event.clientX-previous.clientX,event.clientY-previous.clientY)<24) {
      lastTouch = null;
      selectBuilding(pointAt(event));
      return;
    }
  }
  if (!scene.facades?.visible || selectedId) return;
  const panel = scene.inspect(pointAt(event));
  if (!panel) return;
  facadeInfo.querySelector('strong').textContent = panel.title;
  facadeInfo.querySelector('small').textContent = panel.file + (panel.approximate ? ' · примерная привязка' : '');
  facadeInfo.hidden = false;
  clearTimeout(facadeTimer);
  facadeTimer = setTimeout(() => { facadeInfo.hidden = true; }, 5000);
});

function message(text) {
  status.querySelector('p').textContent = text;
  status.hidden = false;
  retry.hidden = false;
  stats.hidden = toggle.hidden = cathedral.hidden = true;
  mapDialog.close();
  mapButton.disabled = sound.disabled = facadeButton.disabled = true;
  facadeInfo.hidden = true;
  setSound(false);
  toggle.setAttribute('aria-expanded', 'false');
  canvas.dataset.state = 'error';
  scene?.resetInput();
  stop();
}

function stop() {
  diagnostics?.dispose();
  diagnostics = null;
  cancelAnimationFrame(frame);
  frame = lastSample = frames = 0;
}

function requestFrame() {
  if (scene && !frame && !document.hidden && !lost && !paused) {
    frame = requestAnimationFrame(draw);
  }
}

function draw(now) {
  frame = 0;
  try {
    if (!stats.hidden) {
      diagnostics ??= createDiagnostics(canvas.getContext('webgl2'));
      diagnostics.begin(now);
    }
    let render;
    try {
      render = scene.render(!stats.hidden);
    } finally {
      diagnostics?.end();
    }
    const { calls, triangles } = render;
    if (lost || !calls || !triangles) throw new Error('Empty frame');
    if (first === null) {
      first = Math.round(performance.now());
      document.getElementById('first').textContent = first + ' мс';
    }
    if (canvas.dataset.state !== 'ready') {
      status.hidden = true;
      toggle.hidden = false;
      toggle.disabled = false;
      mapButton.disabled = sound.disabled = false;
      updateFacades();
      cathedral.hidden = !scene.showSkin;
      canvas.dataset.state = 'ready';
    }
    if (!stats.hidden) {
      if (!lastSample) lastSample = now;
      else frames++;
      if (frames === 0 || now - lastSample >= 500) {
        const ms = frames ? (now - lastSample) / frames : 0;
        document.getElementById('interval').textContent = ms ? ms.toFixed(1) + ' мс' : '…';
        document.getElementById('buffer').textContent = canvas.width + ' × ' + canvas.height;
        document.getElementById('calls').textContent = calls;
        document.getElementById('triangles').textContent = triangles;
        const {x,z} = scene.camera.position;
        const speed = frames ? 1000*Math.hypot(x-sampleX,z-sampleZ)/(now-lastSample) : 0;
        document.getElementById('position').textContent = x.toFixed(1) + ', ' + z.toFixed(1);
        document.getElementById('elevation').textContent = scene.elevation.toFixed(2) + ' м';
        document.getElementById('speed').textContent = speed.toFixed(1) + ' м/с';
        snapshot = {
          firstFrameMs: first,
          buffer: { width: canvas.width, height: canvas.height },
          frameMs: ms || null,
          fps: ms ? 1000 / ms : null,
          ...diagnostics.sample(),
          ...scene.resources(),
          calls, triangles,
          position: { x, z },
          groundElevationM: scene.elevation,
          speedMps: speed
        };
        showDiagnostics(snapshot);
        copyStats.disabled = false;
        sampleX = x;
        sampleZ = z;
        lastSample = now;
        frames = 0;
      }
      requestFrame();
    }
  } catch {
    message('Не удалось отрисовать сцену. Попробуйте перезапустить просмотр.');
  }
}

function showDiagnostics(data) {
  const set = (id, value) => { document.getElementById(id).textContent = value; };
  const time = ms => ms === null ? '…' : ms.toFixed(2) + ' мс';
  set('fps', data.fps?.toFixed(1) ?? '…');
  set('low', data.fps1Low?.toFixed(1) ?? data.frameSamples + '/100');
  set('p95', time(data.frameP95Ms));
  set('p99', time(data.frameP99Ms));
  set('cpu', time(data.cpuMs));
  set('gpu', data.gpuTimerSupported ? time(data.gpuMs) : 'н/д');
  set('ratio', data.devicePixelRatio.toFixed(2) + ' / ' + data.renderPixelRatio.toFixed(2));
  set('geometries', data.geometries);
  set('textures', data.textures);
  set('memory', '≈ ' + (data.estimatedTextureBytes / 1048576).toFixed(1) + ' МиБ');
}

function refresh() {
  stop();
  scene?.resetInput();
  if (!scene || lost || paused || document.hidden) return;
  scene.resize();
  requestFrame();
}

async function copyJson(data) {
  const json = JSON.stringify(data, null, 2);
  clearTimeout(feedbackTimer);
  copyText.hidden = true;
  copyResult.textContent = '';
  try {
    await navigator.clipboard.writeText(json);
    copyResult.textContent = 'Скопировано';
    feedbackTimer = setTimeout(() => { copyResult.textContent = ''; }, 2000);
  } catch {
    copyResult.textContent = 'Скопируйте выделенный JSON вручную';
    copyText.value = json;
    copyText.hidden = false;
    copyText.focus();
    copyText.select();
  }
}

copyStats.onclick = () => copyJson(snapshot);
document.getElementById('copy-view').onclick = () => {
  const { camera } = scene;
  const { x, z } = camera.position;
  const direction = camera.getWorldDirection(camera.position.clone());
  // Map Y follows world Z. Keep the direction in Three.js world axes.
  copyJson({ position: { x, y: z }, direction });
};

retry.onclick = () => window.location.reload();
toggle.onclick = () => {
  stats.hidden = !stats.hidden;
  copyStats.disabled = true;
  copyText.hidden = true;
  copyResult.textContent = '';
  toggle.setAttribute('aria-expanded', String(!stats.hidden));
  stop();
  requestFrame();
};
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !mapDialog.open && !stats.hidden) toggle.click();
  if (event.repeat || event.metaKey || event.ctrlKey || event.altKey || mapDialog.open ||
      event.target.matches?.('input, textarea, select')) return;
  if (event.code === 'KeyF') facadeButton.click();
  if (/^Digit[123]$/.test(event.code)) modes[Number(event.code.at(-1))-1].click();
});
document.addEventListener('visibilitychange', () => { syncSound(); refresh(); });
window.addEventListener('pagehide', event => {
  paused = true;
  syncSound();
  scene?.resetInput();
  stop();
  if (!event.persisted) scene?.dispose();
});
window.addEventListener('pageshow', () => { paused = false; syncSound(); refresh(); });
window.addEventListener('resize', refresh);
canvas.addEventListener('webglcontextlost', event => {
  event.preventDefault();
  lost = true;
  message('Соединение с графическим устройством прервано. Восстанавливаем сцену…');
});

async function start() {
  try {
    const context = canvas.getContext('webgl2', { antialias: true, alpha: false });
    if (!context) {
      message('Для просмотра площадки нужен WebGL 2. Проверьте поддержку 3D на устройстве.');
      return;
    }
    const [{ createScene }, { setupMap }] = await Promise.all([import('./scene.js'), import('./map.js')]);
    scene = await createScene(canvas, context, requestFrame);
    setupMap(scene);
    mapDialog.addEventListener('close', () => {
      if (selectedId) selectBuilding(null);
      facadeInfo.hidden = true;
      refresh();
    });
    canvas.addEventListener('webglcontextrestored', () => {
      lost = false;
      scene.restore();
      refresh();
    });
    refresh();
  } catch {
    message('Не удалось загрузить 3D-сцену. Проверьте установку приложения.');
  }
}

start();
