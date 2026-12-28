const canvas = document.getElementById('view');
const status = document.getElementById('status');
const toggle = document.getElementById('toggle');
const stats = document.getElementById('stats');
const retry = document.getElementById('retry');
const mapButton = document.getElementById('open-map');
const mapDialog = document.getElementById('island-map');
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

function message(text) {
  status.querySelector('p').textContent = text;
  status.hidden = false;
  retry.hidden = false;
  stats.hidden = toggle.hidden = true;
  mapDialog.close();
  mapButton.disabled = sound.disabled = true;
  setSound(false);
  toggle.setAttribute('aria-expanded', 'false');
  canvas.dataset.state = 'error';
  scene?.resetInput();
  stop();
}

function stop() {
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
    const { calls, triangles } = scene.render();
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
        document.getElementById('speed').textContent = speed.toFixed(1) + ' м/с';
        snapshot = {
          firstFrameMs: first,
          buffer: { width: canvas.width, height: canvas.height },
          frameMs: ms || null,
          calls, triangles,
          position: { x, z },
          speedMps: speed
        };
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
    mapDialog.addEventListener('close', refresh);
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
