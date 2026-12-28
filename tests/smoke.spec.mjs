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
  await expect(page.locator('#build')).toHaveText('4.2.1');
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
  const mean = (u, v) => {
    const offset = (Math.floor(height * v) * width + Math.floor(width * u)) * 4;
    return (data[offset] + data[offset + 1] + data[offset + 2]) / 3;
  };
  const opening = mean(.5, .52);
  // Both walls are in shade, the middle looks through the arch into the light.
  expect(opening).toBeGreaterThan(180);
  for (const x of [.16, .84]) {
    expect(opening - mean(x, .52)).toBeGreaterThan(25);
  }
  let rulePixels = 0;
  for (let y = Math.floor(height * .53); y < height * .88; y += 2) {
    for (let x = Math.floor(width * .55); x < width; x += 2) {
      if (mean(x / width, y / height) < 55) rulePixels++;
    }
  }
  expect(rulePixels).toBeGreaterThan(20);
}

test('first frame, local resources, rotation and diagnostics', async ({page}) => {
  await page.goto('/');
  await ready(page);
  await checkView(page, 'first');
  const {width, height} = page.viewportSize();
  await page.setViewportSize({ width: height, height: width });
  await checkView(page, 'rotated');
  const button = page.getByRole('button', { name: 'Показатели 3D' });
  await button.click();
  await expect(page.locator('#stats')).toBeVisible();
  for (const id of ['first', 'calls', 'triangles', 'buffer', 'interval']) {
    await expect(page.locator('#' + id)).toHaveText(/^[1-9]\d*/, { timeout: 10000 });
  }
  await button.click();
  await expect(page.locator('#stats')).toBeHidden();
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

test('missing module reports an error and retry loads the scene', async ({page}) => {
  await page.route('**/courtyard.js', route => route.abort());
  await page.goto('/');
  await expect(page.getByRole('status')).toContainText('Не удалось загрузить');
  await page.unroute('**/courtyard.js');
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
