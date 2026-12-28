import { test, expect } from '@playwright/test';
import { spawn } from 'node:child_process';
import { once } from 'node:events';

test('banks only exist on the dev server and toggle independently of Storywalk', async ({page}) => {
  const ordinary = await page.request.get('/scene.js');
  expect(await ordinary.text()).not.toContain('perimeter');
  expect((await page.request.get('/perimeter/banks.webp')).status()).toBe(404);

  const server = spawn('python3',['scripts/perimeter/serve.py','0'],{stdio:['ignore','pipe','inherit']});
  try {
    const [line] = await once(server.stdout,'data');
    const url = line.toString().match(/http:\/\/127\.0\.0\.1:\d+/)[0];
    const external = [], errors = [];
    let loads = 0;
    page.on('pageerror',error=>errors.push(error.message));
    page.on('request',request=>{
      if (!request.url().startsWith(url+'/')) external.push(request.url());
      if (request.url().endsWith('/banks.webp')) loads++;
    });
    await page.goto(url+'/?banks=river');
    const banks = page.locator('#banks button');
    const street = page.locator('#banks a');
    await expect(banks).toHaveAttribute('aria-pressed','true',{timeout:15000});
    await street.focus();
    const params = new URL(await street.getAttribute('href')).searchParams;
    expect(params.get('map_action')).toBe('pano');
    expect(params.get('viewpoint')).toBe('51.112843,17.047242');
    expect(Number(params.get('heading'))).toBeCloseTo(179.2,0);
    await page.keyboard.press('KeyF');
    await page.keyboard.press('KeyB');
    await expect(street).toBeHidden();
    await expect(page.locator('#facades')).toHaveAttribute('aria-pressed','true');
    await page.locator('#open-map').click();
    await page.keyboard.press('KeyB');
    await expect(banks).toHaveAttribute('aria-pressed','false');
    await page.locator('#close-map').click();
    await banks.click();
    await expect(street).toBeVisible();
    expect(loads).toBe(1);
    expect(external).toEqual([]);
    expect(errors).toEqual([]);
  } finally {
    server.kill();
  }
});
