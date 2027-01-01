import { test, expect } from '@playwright/test';

test('cathedral modes share a view, hide prints and reuse textures offline', async ({page,context},info) => {
  const loads = [], errors = [];
  page.on('request', request => {
    const path = new URL(request.url()).pathname;
    if (path.startsWith('/katedra/')) loads.push(path);
  });
  page.on('pageerror',error => errors.push(error.message));
  page.on('console',message => {
    if (message.type()==='error' && /webgl|shader/i.test(message.text())) errors.push(message.text());
  });
  // Freeze cloud drift and lantern flicker for pixel-identical comparisons.
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/?katedra=north');
  const buttons = page.locator('#katedra button');
  const facade = page.locator('#facades');
  await expect(buttons.nth(2)).toBeVisible({timeout:15000});
  if (info.project.use.browserName==='chromium') await context.setOffline(true);
  await page.evaluate(() => {
    Object.defineProperty(navigator,'clipboard',{
      value:{ writeText:async text => { window.saved = JSON.parse(text); } }
    });
  });
  // Read both exports in the same measured frame. Leaving the stats panel
  // open on a software renderer can trigger the adaptive resolution budget.
  const snapshot = () => page.evaluate(async () => {
    const toggle = document.querySelector('#toggle');
    toggle.click();
    await new Promise(requestAnimationFrame);
    document.querySelector('#copy-view').click();
    const view = window.saved;
    document.querySelector('#copy-stats').click();
    const { geometries,textures,estimatedTextureBytes } = window.saved;
    toggle.click();
    return {view,geometries,textures,estimatedTextureBytes};
  });
  const {width,height} = page.viewportSize();
  const sample = async () => {
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    return page.screenshot({ scale:'css', caret:'initial',clip:{
      x:Math.floor(width/2)-70,y:Math.floor(height*.6),width:140,height:110
    }});
  };
  const initial = await snapshot();
  expect(initial.estimatedTextureBytes).toBeGreaterThan(0);
  expect(initial.view.position.x).toBeCloseTo(90.12530221466437,10);
  expect(initial.view.direction.y).toBeCloseTo(.4948176678730189,10);
  const painted = await sample();
  await facade.click();
  await expect(facade).toHaveAttribute('aria-pressed','true');
  if (info.project.use.hasTouch) await buttons.first().tap();
  else await buttons.first().click();
  await expect(facade).toHaveAttribute('aria-pressed','false');
  const model = await sample();
  await page.keyboard.press('2');
  await expect(buttons.nth(1)).toHaveAttribute('aria-pressed','true');
  const base = await sample();
  expect(base.equals(model)).toBe(false);
  expect(base.equals(painted)).toBe(false);
  for (const mode of '3123123') await page.keyboard.press(mode);
  expect(painted.equals(await sample())).toBe(true);
  const warm = await snapshot();
  expect(warm.view).toEqual(initial.view);
  for (const mode of '123123') await page.keyboard.press(mode);
  expect(await snapshot()).toEqual(warm);
  expect(loads.sort()).toEqual(['/katedra/brick.webp','/katedra/copper.webp','/katedra/stone.webp']);
  expect(errors).toEqual([]);
});

test('one missing cathedral map leaves the neutral mesh and walking controls', async ({page}) => {
  await page.route('**/katedra/stone.webp', route => route.abort());
  await page.goto('/?katedra=portal');
  await expect(page.locator('#view')).toHaveAttribute('data-state','ready',{timeout:15000});
  await expect(page.locator('#katedra')).toBeHidden();
  await page.keyboard.press('2');
  await page.keyboard.press('KeyF');
  await expect(page.locator('#facades')).toHaveAttribute('aria-pressed','true');
  await page.locator('#open-map').click();
  await expect(page.locator('#island-map')).toBeVisible();
});

test('linden light preserves the west view and offers the autumn comparison', async ({page}) => {
  await page.emulateMedia({reducedMotion:'reduce'});
  const view = async suffix => {
    await page.goto('/?katedra=autumn'+suffix);
    await expect(page.locator('#view')).toHaveAttribute('data-state','ready',{timeout:15000});
    const {width,height}=page.viewportSize();
    return page.screenshot({clip:{x:Math.floor(width/2)-70,y:Math.floor(height/2)-50,width:140,height:100}});
  };
  const morning = await view('');
  const pose = await page.evaluate(async () => {
    Object.defineProperty(navigator,'clipboard',{
      value:{ writeText:async text => { window.saved=JSON.parse(text); } }
    });
    document.querySelector('#toggle').click();
    await new Promise(requestAnimationFrame);
    document.querySelector('#copy-view').click();
    return window.saved;
  });
  expect(pose.position.x).toBeCloseTo(42.71587085395266,10);
  expect(pose.position.y).toBeCloseTo(-37.91825187949025,10);
  expect(pose.direction.x).toBeCloseTo(.8020573396864625,10);
  expect(pose.direction.y).toBeCloseTo(.583372656569034,10);
  expect(pose.direction.z).toBeCloseTo(.1279858094581683,10);
  expect(morning.equals(await view('&m=6'))).toBe(true);
  expect(morning.equals(await view('&m=5'))).toBe(false);
  expect(morning.equals(await view('&m=4'))).toBe(false);
});

test('missing linden atlas falls back to the original street trees',async ({page})=>{
  let requested=false;
  await page.route('**/lindens.webp',route=>{
    requested=true;
    return route.abort();
  });
  await page.goto('/?katedra=lindens');
  const view=page.locator('canvas[data-state=ready]');
  await expect(view).toBeVisible({timeout:15000});
  expect(requested).toBe(true);
  await page.goto('/?katedra=lindens&trees=3d');
  await expect(view).toBeVisible({timeout:15000});
});

for(const [view,x,z,dx,dy,dz] of [
  ['brick',24.467015708097257,-43.848557551530355,.8156246597447406,.5479977970664778,.1856201196706964],
  ['masonry',66.75,-36.9,3*Math.cos(.15)/Math.sqrt(13),Math.sin(.15),-2*Math.cos(.15)/Math.sqrt(13)]
]) test(`${view} view keeps the west tower pose when comparing finishes`,async ({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/?katedra='+view);
  await expect(page.locator('#view')).toHaveAttribute('data-state','ready',{timeout:15000});
  const pose=await page.evaluate(async ()=>{
    Object.defineProperty(navigator,'clipboard',{
      value:{ writeText:async text=>{ window.saved=JSON.parse(text); } }
    });
    document.querySelector('#toggle').click();
    await new Promise(requestAnimationFrame);
    document.querySelector('#copy-view').click();
    document.querySelector('#toggle').click();
    return window.saved;
  });
  expect(pose.position.x).toBeCloseTo(x,10);
  expect(pose.position.y).toBeCloseTo(z,10);
  expect(pose.direction.x).toBeCloseTo(dx,10);
  expect(pose.direction.y).toBeCloseTo(dy,10);
  expect(pose.direction.z).toBeCloseTo(dz,10);
  const {width,height}=page.viewportSize();
  const sample=()=>page.screenshot({clip:{x:Math.floor(width/2)-50,y:Math.floor(height/2)-50,width:100,height:100}});
  const painted=await sample();
  const buttons=page.locator('#katedra button');
  await buttons.nth(1).click();
  await expect.poll(async()=>painted.equals(await sample())).toBe(false);
  await buttons.nth(2).click();
  await expect.poll(async()=>painted.equals(await sample())).toBe(true);
});
