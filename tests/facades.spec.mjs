import { test, expect } from '@playwright/test';

test('Storywalk prints, identification, map and a reversible switch on the same view', async ({page},info) => {
  let loads = 0;
  page.on('request', request => {
    if (new URL(request.url()).pathname === '/facades.jpg') loads++;
  });
  // Freeze cloud drift and lantern flicker for pixel-identical comparisons.
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/');
  const button = page.getByRole('button',{name:'Фасады'});
  const caption = page.locator('#facade-info');
  await expect(button).toBeEnabled({timeout:15000});
  await expect(button).toHaveAttribute('aria-pressed','false');
  await page.keyboard.press('KeyF');
  await expect(button).toHaveAttribute('aria-pressed','true');
  const {width,height} = page.viewportSize();
  const centre = async () => {
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    return page.screenshot({ scale:'css',clip:{
      x:Math.floor(width/2)-50, y:Math.floor(height/2)-80, width:100, height:160
    }});
  };
  const framed = await centre();
  if (info.project.use.hasTouch) await page.touchscreen.tap(width/2,height*.54);
  else await page.mouse.click(width/2,height*.54);
  await expect(caption).toContainText('Собор Иоанна Крестителя');
  await expect(caption).toContainText('tumski_18.jpg');
  await expect(caption).toContainText('примерная привязка');
  if (info.project.use.hasTouch) await button.tap();
  else await button.click();
  await expect(button).toHaveAttribute('aria-pressed','false');
  await expect(caption).toBeHidden();
  expect(framed.equals(await centre())).toBe(false);
  await page.locator('#open-map').click();
  await expect(page.locator('#facade-lines')).toHaveAttribute('visibility','hidden');
  await expect(page.locator('#facade-legend')).toBeHidden();
  await page.keyboard.press('KeyF');
  await expect(button).toHaveAttribute('aria-pressed','false');
  await page.locator('#close-map').click();
  await page.keyboard.press('KeyF');
  await expect(button).toHaveAttribute('aria-pressed','true');
  expect(framed.equals(await centre())).toBe(true);
  await page.locator('#open-map').click();
  await expect(page.locator('#facade-lines line').first()).toBeVisible();
  await expect(page.locator('#facade-legend')).toBeVisible();
  await page.locator('#close-map').click();
  expect(loads).toEqual(1);

  for (const width of [320,336,375,495,667]) {
    await page.setViewportSize({width,height:width>500 ? 375 : 720});
    const boxes = await page.locator('header button').evaluateAll(nodes =>
      nodes.map(n => { const {left,right,width} = n.getBoundingClientRect(); return {left,right,width}; }));
    boxes.forEach((box,i) => {
      expect(box.left).toBeGreaterThanOrEqual(i ? boxes[i-1].right : 0);
      expect(box.right).toBeLessThanOrEqual(width);
      expect(box.width).toBeGreaterThanOrEqual(44);
    });
  }
});

test('missing atlas leaves an unobstructed walk and usable map', async ({page}) => {
  await page.route('**/facades.jpg', route => route.abort());
  await page.goto('/');
  await expect(page.locator('#view')).toHaveAttribute('data-state','ready',{timeout:15000});
  await expect(page.locator('#facades')).toBeDisabled();
  await expect(page.locator('#facades')).toHaveAttribute('aria-pressed','false');
  await page.keyboard.press('KeyF');
  await page.locator('#open-map').click();
  await expect(page.locator('#facade-legend')).toBeHidden();
  await page.locator('#viewpoints button').nth(1).click();
  await expect(page.locator('#island-map')).toBeHidden();
});
