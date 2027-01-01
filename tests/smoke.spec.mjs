import { test, expect } from '@playwright/test';
import { PNG } from 'pngjs';
import { fileURLToPath } from 'node:url';

const external = new WeakMap();
test.beforeEach(async ({ page, baseURL }) => {
  const unexpected = [];
  external.set(page, unexpected);
  page.on('pageerror', error => unexpected.push(error.message));
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.origin === new URL(baseURL).origin) return route.continue();
    unexpected.push(url.href);
    return route.abort();
  });
});
test.afterEach(({ page }) => {
  expect(external.get(page)).toEqual([]);
});

async function ready(page) {
  await expect(page.locator('#view')).toHaveAttribute('data-state', 'ready', { timeout: 15_000 });
  await expect(page.locator('#status')).toBeHidden();
  await expect(page.locator('canvas')).toHaveCount(1);
  await expect(page.locator('#build')).toHaveText('4.2.4');
}

async function checkView(page, label) {
  const canvas = page.locator('#view');
  await expect.poll(() => canvas.evaluate(c => {
    const ratio = c.clientWidth / c.clientHeight;
    return c.width * c.height <= 1440000 && Math.abs(c.width / c.height - ratio) < .01;
  })).toBe(true);
  // Inspect the composited image, not just the presence of a WebGL context.
  const bytes = await page.screenshot({ scale: 'css', caret: 'initial' });
  await test.info().attach(label, { body: bytes, contentType: 'image/png' });
  const { data, width, height } = PNG.sync.read(bytes);
  // Both spires silhouette against the warm opening in the clouds.
  // Portrait uses an 80° vertical field of view, landscape uses 71°.
  const scale = width < height ? Math.tan(71*Math.PI/360) / Math.tan(80*Math.PI/360) : 1;
  const pixel = (dx,y) => 4*(width*y + Math.floor(width/2 + dx*height*scale));
  for (const sign of [-1,1]) {
    let silhouettes = 0;
    for (let y = Math.round(height*(.5-.31*scale)); y < height*(.5-.15*scale); y++) {
      const gap = pixel(-.008,y);
      const tower = pixel(sign*.05,y);
      const sky = pixel(sign*.115,y);
      if (data[gap] > data[gap+2]+15 && data[tower] > 45 &&
          Math.min(data[sky],data[gap]) > data[tower]+35) silhouettes++;
    }
    expect(silhouettes).toBeGreaterThan(height*.025);
  }
}

async function openDiagnostics(page) {
  const button = page.getByRole('button', { name: 'Показатели 3D' });
  await button.click();
  const panel = page.locator('#stats');
  await expect(panel).toBeVisible();
  await page.evaluate(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: async text => { window.copied = JSON.parse(text); } }
    });
  });
  const copy = panel.getByRole('button', { name: 'Скопировать всё (JSON)' });
  const view = panel.getByRole('button', { name: 'Скопировать место и взгляд' });
  return {button,panel,copy,view};
}

test('first frame, local resources, rotation and diagnostics', async ({page}) => {
  await page.goto('/');
  await ready(page);
  await checkView(page, 'first');
  const {width, height} = page.viewportSize();
  await page.setViewportSize({ width: height, height: width });
  await checkView(page, 'rotated');
  const {button,panel,copy,view} = await openDiagnostics(page);
  for (const id of ['first', 'calls', 'triangles', 'buffer', 'interval']) {
    await expect(page.locator('#' + id)).toHaveText(/^[1-9]\d*/, { timeout: 10000 });
  }
  const list = await panel.locator('dl').boundingBox();
  for (const action of [copy, view]) {
    const box = await action.boundingBox();
    expect(box.height).toBeLessThanOrEqual(32);
    expect(box.y + box.height).toBeLessThanOrEqual(list.y);
  }
  await copy.click();
  const stats = await page.evaluate(() => window.copied);
  expect(stats.buffer).toEqual(await page.locator('#view').evaluate(({width,height}) => ({width,height})));
  for (const key of ['firstFrameMs', 'frameMs', 'calls', 'triangles']) expect(stats[key]).toBeGreaterThan(0);
  for (const key of ['fps', 'frameSamples', 'frameP95Ms', 'geometries', 'textures', 'estimatedTextureBytes', 'renderPixelRatio']) {
    expect(stats[key]).toBeGreaterThan(0);
  }
  expect(stats.frameP99Ms).toBeGreaterThanOrEqual(stats.frameP95Ms);
  expect(stats.devicePixelRatio).toBe(await page.evaluate(() => devicePixelRatio));
  expect(stats.renderPixelRatio).toBeLessThanOrEqual(2);
  expect(stats.cpuMs).toBeGreaterThanOrEqual(0);
  if (stats.gpuSamples) expect(stats.gpuMs).toBeGreaterThanOrEqual(0);
  else expect(stats.gpuMs).toBeNull();
  if (!stats.gpuTimerSupported) await expect(panel.locator('#gpu')).toHaveText('н/д');
  expect(stats.speedMps).toBe(0);
  expect(stats.groundElevationM).toBeCloseTo(120.74,1);
  await button.click();
  await expect(panel).toBeHidden();
});

test('copy the camera pose after rotation and recover from clipboard denial', async ({page}) => {
  await page.goto('/');
  await ready(page);
  const {width,height} = page.viewportSize();
  await page.setViewportSize({width:height, height:width});
  const {panel,copy,view} = await openDiagnostics(page);
  await expect(page.locator('#interval')).toHaveText(/^[1-9]\d*/, { timeout: 10000 });
  const panelHeight = await panel.evaluate(el => el.scrollHeight);
  await copy.click();
  const stats = await page.evaluate(() => window.copied);
  await view.click();
  const { position, direction } = await page.evaluate(() => window.copied);
  expect(position).toEqual({ x: stats.position.x, y: stats.position.z });
  expect(Math.hypot(direction.x, direction.y, direction.z)).toBeCloseTo(1, 6);
  await expect(page.locator('#copy-result')).toHaveText('Скопировано');
  expect(await panel.evaluate(el => el.scrollHeight)).toBe(panelHeight);
  await page.evaluate(() => { navigator.clipboard.writeText = async () => { throw new Error('Denied'); }; });
  await view.click();
  expect(JSON.parse(await page.locator('#copy-text').inputValue())).toEqual({ position, direction });
});

test('local paving and leaves load once, pond ripples move with the camera at rest', async ({page}) => {
  const textures = [], errors = [];
  page.on('request', request => {
    const path = new URL(request.url()).pathname;
    if (path.startsWith('/environment/')) textures.push(path.split('/').pop());
  });
  page.on('console', message => {
    if (message.type()==='error') errors.push(message.text());
  });
  await page.goto('/');
  await ready(page);
  await page.locator('#open-map').click();
  await page.locator('#viewpoints button[data-point="Б"]').click();
  await expect(page.locator('#island-map')).toBeHidden();
  const {width,height} = page.viewportSize();
  const water = () => page.screenshot({ scale:'css',caret:'initial',clip:{
    x:Math.floor(width*.37), y:Math.floor(height*.66), width:90, height:38
  }});
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  // Check shader compilation before the screenshot helper tries to inject
  // its own inline stylesheet, which our CSP blocks in Playwright WebKit.
  expect(errors).toEqual([]);
  const initial = await water();
  await expect.poll(async () => initial.equals(await water())).toBe(false);
  expect(textures.sort()).toEqual([
    'canopy.webp','creepers.webp','fans.png','granite.png','grass.webp','lawn.webp','lindens.webp','oak.webp','setts.png','stone.webp'
  ]);
});

test('island ambience starts on demand, loops and stops', async ({page}) => {
  await page.goto('/');
  await ready(page);
  const sound = page.getByRole('button', { name: 'Звуки острова' });
  const audio = page.locator('#ambient');
  await expect(sound).toHaveAttribute('aria-pressed', 'false');
  await expect(audio).toHaveJSProperty('paused', true);
  await expect(audio).toHaveJSProperty('loop', true);
  await sound.click();
  await expect.poll(() => audio.evaluate(el => el.currentTime)).toBeGreaterThan(0);
  await expect(sound).toHaveAttribute('aria-pressed', 'true');
  await sound.click();
  await expect(audio).toHaveJSProperty('paused', true);
  await expect(sound).toHaveAttribute('aria-pressed', 'false');
});

test('cold start with only the files in the local package', async ({page, context, browserName}) => {
  const root = new URL('../www/', import.meta.url);
  const origin = 'https://tumski.invalid';
  // WebKit's offline flag aborts even intercepted navigation. In both engines
  // serve the bundle from disk only, with no route through to the network.
  if (browserName === 'chromium') await context.setOffline(true);
  await page.route('**/*', async route => {
    const url = new URL(route.request().url());
    if (url.origin !== origin) {
      external.get(page).push(url.href);
      return route.abort();
    }
    const path = url.pathname;
    const file = new URL(path === '/' ? 'index.html' : '.' + path, root);
    if (!file.href.startsWith(root.href)) return route.abort();
    return route.fulfill({ path: fileURLToPath(file) });
  });
  await page.goto(origin);
  await ready(page);
  await checkView(page, 'offline');
});

test('missing GLB reports an error and retry loads the island', async ({page}) => {
  await page.route('**/island.glb', route => route.abort());
  await page.goto('/');
  await expect(page.getByRole('status')).toContainText('Не удалось загрузить');
  await page.unroute('**/island.glb');
  await page.getByRole('button', {name:'Повторить'}).click();
  await ready(page);
});

test('missing WebGL 2 gives a readable error instead of a blank screen', async ({page}) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function(type, ...rest) {
      return type === 'webgl2' ? null : original.call(this, type, ...rest);
    };
  });
  await page.goto('/');
  await expect(page.getByRole('status')).toContainText('WebGL 2');
  await expect(page.locator('#toggle')).toBeHidden();
  await expect(page.locator('#retry')).toBeVisible();
});

test('pause, resume and graphics context recovery', async ({page}) => {
  await page.goto('/');
  await ready(page);
  await page.evaluate(() => {
    window.dispatchEvent(new PageTransitionEvent('pagehide', {persisted:true}));
  });
  await page.setViewportSize({ width: 800, height: 420 });
  await page.evaluate(() => window.dispatchEvent(new PageTransitionEvent('pageshow', {persisted:true})));
  await checkView(page, 'resumed');
  const supported = await page.locator('canvas').evaluate(canvas => {
    const ext = canvas.getContext('webgl2').getExtension('WEBGL_lose_context');
    if (!ext) return false;
    window.restoreForTest = () => ext.restoreContext();
    ext.loseContext();
    return true;
  });
  if (supported) {
    await expect(page.getByRole('status')).toContainText('Восстанавливаем');
    await page.evaluate(() => window.restoreForTest());
    await ready(page);
    await checkView(page, 'restored');
  }
});

async function scenePixels(page) {
  // Compare only the rendered scene, outside of the controls and hint.
  const {width, height} = page.viewportSize();
  await page.evaluate(() => new Promise(resolve =>
    requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
  return (await page.screenshot({ scale: 'css', clip: {
    x: 30, y: 100, width: width - 60, height: height - 200
  }})).toString('base64');
}

test('morning air moves at rest and respects reduced motion', async ({page}) => {
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.goto('/?katedra=lindens&m=6');
  await ready(page);
  const first=await scenePixels(page);
  await expect.poll(async()=>await scenePixels(page)!==first).toBe(true);
  await page.emulateMedia({reducedMotion:'reduce'});
  const still=await scenePixels(page);
  expect(await scenePixels(page)===still).toBe(true);
});

test('WASD and left drag work together, release and blur stop input', async ({page}) => {
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/');
  await ready(page);
  const view = () => scenePixels(page);
  const first = await view();
  await page.mouse.move(110, 150);
  await page.mouse.down({ button: 'right' });
  await page.mouse.move(170, 140);
  await page.mouse.up({ button: 'right' });
  expect(await view() === first).toBe(true);
  await page.mouse.down();
  await page.mouse.move(230, 120, {steps: 3});
  await page.mouse.up();
  await expect.poll(async () => await view() !== first).toBe(true);
  const turned = await view();
  await page.mouse.move(110, 180);
  expect(await view() === turned).toBe(true);
  const suppressed = await page.locator('#view').evaluate(canvas =>
    !canvas.dispatchEvent(new MouseEvent('contextmenu', { cancelable: true })));
  expect(suppressed).toBe(true);

  await page.keyboard.down('KeyW');
  await page.mouse.down();
  await page.mouse.move(50, 200, {steps: 4});
  await page.mouse.up();
  await expect.poll(async () => await view() !== first).toBe(true);
  await page.keyboard.up('KeyW');
  for (const key of ['KeyA', 'KeyS', 'KeyD']) {
    const before = await view();
    await page.keyboard.down(key);
    await expect.poll(async () => await view() !== before).toBe(true);
    await page.keyboard.up(key);
  }
  await page.keyboard.down('KeyW');
  await page.evaluate(() => window.dispatchEvent(new Event('blur')));
  const stopped = await view();
  expect(await view() === stopped).toBe(true);
  await page.keyboard.up('KeyW');
});

test('two fingers keep their roles across the centre and stop on cancel', async ({page}, info) => {
  test.skip(info.project.name !== 'chromium-mobile', 'Multitouch input uses Chromium mobile emulation');
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/');
  await ready(page);
  const session = await page.context().newCDPSession(page);
  const touch = (type, ...touchPoints) => session.send('Input.dispatchTouchEvent', {type, touchPoints});
  const left = { id: 1, x: 80, y: 550 };
  const right = { id: 2, x: 310, y: 350 };
  const stick = page.locator('#stick');
  await touch('touchStart', left, right);
  await expect(stick).toBeVisible();
  await expect(page.locator('#view')).toHaveClass('looking');
  const before = await scenePixels(page);
  await touch('touchMove', left, {...right, x: 180});
  await expect.poll(async () => await scenePixels(page) !== before).toBe(true);
  const stretch = () => touch('touchMove', {...left, x: 225, y: 485}, {...right, x: 180});
  await stretch();
  await expect(stick).not.toHaveClass('running');
  await page.waitForTimeout(800);
  await expect(stick).not.toHaveClass('running');
  await touch('touchMove', {...left, y: 510}, {...right, x: 180});
  await stretch();
  await page.waitForTimeout(850);
  await expect(stick).not.toHaveClass('running');
  await expect(stick).toHaveClass('running', {timeout: 2000});
  await touch('touchMove', {...left, y: 510}, {...right, x: 180});
  await expect(stick).not.toHaveClass('running');
  await touch('touchEnd', {...right, x: 180});
  await expect(page.locator('#view')).not.toHaveClass('looking');
  await expect(stick).toBeVisible();
  const moving = await scenePixels(page);
  await expect.poll(async () => await scenePixels(page) !== moving).toBe(true);
  await touch('touchCancel');
  await expect(stick).toBeHidden();
  const stopped = await scenePixels(page);
  expect(await scenePixels(page) === stopped).toBe(true);
});

test('Shift runs, releasing it walks, map pauses and relocates to the river', async ({page}) => {
  await page.goto('/');
  await ready(page);
  await page.locator('#toggle').click();
  const speed = () => page.locator('#speed').innerText().then(parseFloat);
  const ground = page.locator('#elevation');
  await expect(ground).toHaveText('120.74 м');
  await page.keyboard.down('KeyW');
  await expect.poll(speed).toBeGreaterThan(1);
  await expect(ground).not.toHaveText('120.74 м');
  await page.keyboard.down('ShiftLeft');
  await expect.poll(speed).toBeGreaterThan(12);
  await page.keyboard.up('ShiftLeft');
  await expect.poll(speed).toBeLessThan(9.6);
  expect(await speed()).toBeGreaterThan(0);
  await page.keyboard.press('KeyM');
  const map = page.getByRole('dialog');
  await expect(map).toBeVisible();
  const marker = page.locator('#you');
  const pose = await marker.getAttribute('transform');
  await page.keyboard.up('KeyW');
  await page.keyboard.press('Escape');
  await expect(map).toBeHidden();
  await expect.poll(speed).toBe(0);
  await page.locator('#open-map').click();
  await expect(marker).toHaveAttribute('transform',pose);
  await map.getByRole('button',{name:/Берег Одры/}).click();
  await expect(map).toBeHidden();
  await expect(page.locator('#position')).toHaveText('155.0, 113.0');
  await expect(ground).toHaveText('119.34 м');
  await page.locator('#open-map').click();
  await expect(marker).not.toHaveAttribute('transform',pose);
  await page.locator('#close-map').click();
});
