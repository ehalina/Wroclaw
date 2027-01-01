import { walk } from './walk.js';

const keys = new Set(['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ShiftLeft', 'ShiftRight']);
const touchRunDelayMs = 1500;
const pitchLimit = 85 * Math.PI / 180;

export function createControls(canvas, camera, walls, requestFrame) {
  const events = new AbortController();
  const options = { signal: events.signal };
  const stick = document.getElementById('stick');
  const hint = document.getElementById('controls');
  const held = new Set();
  let move = null, look = null;
  let previous = 0;

  function begin() {
    hint.hidden = true;
    requestFrame();
  }

  function advance() {
    const now = performance.now();
    const right = held.has('KeyD') - held.has('KeyA') + (move?.right || 0);
    const forward = held.has('KeyW') - held.has('KeyS') + (move?.forward || 0);
    if (right || forward) {
      const run = held.has('ShiftLeft') || held.has('ShiftRight') || move?.run;
      walk(camera.position, camera.rotation.y, right, forward, (now - previous) / 1000, walls, run);
    }
    // A held stick keeps rendering even when the finger stops moving.
    if (move && !move.run && now >= move.runAt) {
      move.run = true;
      stick.classList.add('running');
    }
    previous = now;
    return Boolean(right || forward);
  }

  window.addEventListener('keydown', event => {
    if (document.querySelector('dialog[open]') || event.metaKey || event.ctrlKey || event.altKey || !keys.has(event.code) ||
        event.target.isContentEditable || event.target.matches?.('input, textarea, select')) return;
    if (!event.code.startsWith('Shift')) event.preventDefault();
    if (event.repeat || held.has(event.code)) return;
    advance();
    held.add(event.code);
    if (!event.code.startsWith('Shift')) begin();
  }, options);

  window.addEventListener('keyup', event => {
    if (event.key === 'Meta') held.clear();
    if (!held.has(event.code)) return;
    advance();
    held.delete(event.code);
    requestFrame();
  }, options);

  canvas.addEventListener('contextmenu', event => event.preventDefault(), options);
  canvas.addEventListener('pointerdown', event => {
    const touch = event.pointerType === 'touch';
    if (!touch && event.button !== 0) return;
    const pointer = { id: event.pointerId, x: event.clientX, y: event.clientY };
    if (touch && pointer.x < canvas.clientWidth / 2) {
      if (move) return;
      advance();
      move = { ...pointer, right: 0, forward: 0, run: false, runAt: Infinity };
      stick.style.left = pointer.x + 'px';
      stick.style.top = pointer.y + 'px';
      stick.firstElementChild.style.transform = '';
      stick.hidden = false;
    } else {
      if (look) return;
      look = pointer;
      canvas.classList.add('looking');
    }
    canvas.setPointerCapture(pointer.id);
    event.preventDefault();
    begin();
  }, options);

  function release(event) {
    if (move?.id === event.pointerId) {
      advance();
      move = null;
      stick.hidden = true;
      stick.classList.remove('running');
      requestFrame();
    }
    if (look?.id === event.pointerId) {
      look = null;
      canvas.classList.remove('looking');
    }
  }

  canvas.addEventListener('pointermove', event => {
    if (move?.id === event.pointerId) {
      advance();
      const x = event.clientX - move.x, y = event.clientY - move.y;
      const length = Math.hypot(x, y);
      if (length <= (move.run ? 61 : 75)) {
        move.runAt = Infinity;
        move.run = false;
        stick.classList.remove('running');
      } else if (move.runAt === Infinity) {
        move.runAt = previous + touchRunDelayMs;
      }
      const scale = Math.max(0, Math.min(1, (length - 4) / 38)) / (length || 1);
      move.right = x * scale;
      move.forward = -y * scale;
      stick.firstElementChild.style.transform =
        'translate(' + 33 * move.right + 'px,' + -33 * move.forward + 'px)';
    } else if (look?.id === event.pointerId) {
      if (event.pointerType !== 'touch' && !(event.buttons & 1)) return release(event);
      advance();
      const sensitivity = event.pointerType === 'touch' ? .006 : .004;
      const pitch = camera.rotation.x - (event.clientY - look.y) * sensitivity;
      const yaw = camera.rotation.y - (event.clientX - look.x) * sensitivity;
      camera.rotation.set(Math.max(-pitchLimit, Math.min(pitchLimit, pitch)), yaw, 0, 'YXZ');
      look.x = event.clientX;
      look.y = event.clientY;
    } else return;
    requestFrame();
  }, options);
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    canvas.addEventListener(type, release, options);
  }

  function reset() {
    held.clear();
    for (const pointer of [move, look]) {
      if (pointer && canvas.hasPointerCapture(pointer.id)) canvas.releasePointerCapture(pointer.id);
    }
    move = look = null;
    stick.hidden = true;
    stick.classList.remove('running');
    stick.firstElementChild.style.transform = '';
    canvas.classList.remove('looking');
  }
  window.addEventListener('blur', reset, options);

  return {
    advance, reset,
    dispose() { reset(); events.abort(); }
  };
}
