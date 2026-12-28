import { test, expect } from '@playwright/test';

test('island map, close-ups, direction choices and original postcards', async ({page}) => {
  await page.goto('/');
  const open = page.locator('#open-map');
  await open.click({timeout:15000});
  const map = page.locator('#island-map');
  const panel = page.locator('#map-angles');
  const pins = map.locator('.pin[visibility=visible]');
  const choices = map.locator('#viewpoints button:visible');
  const area = name => map.getByRole('button',{name,exact:true});
  for (const [name,n] of [['Весь остров',32],['Мост',6],['Собор',10],['Сад',7],['Дворы',6]]) {
    await area(name).click();
    await expect(pins).toHaveCount(n);
    await expect(choices).toHaveCount(n);
    const unobstructed = await pins.evaluateAll(nodes => nodes.every(node => {
      const {x,y,width,height} = node.getBoundingClientRect();
      return node.contains(document.elementFromPoint(x+width/2,y+height/2));
    }));
    expect(unobstructed,name).toBe(true);
  }
  await map.locator('.pin[data-point="40"]').click();
  await expect(panel.locator('#directions button')).toHaveCount(4);
  await panel.getByText('Назад к башням собора').click();
  await expect(map).toBeHidden();
  await open.click();
  const marker = map.locator('#you');
  await expect(marker).toHaveAttribute('transform',/^translate\(147 -70\)/);
  const pose = await marker.getAttribute('transform');
  await area('Дворы').click();
  await map.locator('#viewpoints [data-point="40"]').click();
  await panel.getByText('Вглубь прохода').click();
  await open.click();
  await expect(marker).toHaveAttribute('transform',/^translate\(147 -70\)/);
  await expect(marker).not.toHaveAttribute('transform',pose);
  await area('Собор').click();
  await map.locator('.pin[data-point="19"]').click();
  await panel.getByText('Закат над островом',{exact:true}).click();
  const image = panel.locator('img');
  await expect(image).toHaveAttribute('src','./storywalk/sunset.jpg');
  await image.evaluate(el => el.decode());
  await page.keyboard.press('Escape');
  await expect(panel).toBeHidden();
  await expect(map).toBeVisible();
  await area('Мост').click();
  await map.locator('.pin[data-point="1"]').click();
  await panel.locator('#postcard button').click();
  await expect(map).toBeHidden();
  await open.click();
  await expect(marker).toHaveAttribute('transform',/^translate\(-158 -100\)/);
});
