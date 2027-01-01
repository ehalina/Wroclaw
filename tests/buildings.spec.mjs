import { test, expect } from '@playwright/test';

test('double click or tap toggles a building and saves its unique name',async ({page},info) => {
  await page.goto('/');
  const ready = page.locator('canvas[data-state=ready]');
  await expect(ready).toBeVisible({timeout:15000});
  const editor = page.locator('#building-editor');
  const input = editor.getByRole('textbox');
  const {width,height} = page.viewportSize();
  const pick = async (x=.5,y=.525) => {
    if (info.project.use.hasTouch) {
      await page.touchscreen.tap(width*x,height*y);
      await page.touchscreen.tap(width*x,height*y);
    } else await page.mouse.dblclick(width*x,height*y);
  };
  await pick();
  await expect(editor).toBeVisible();
  await input.fill('  Дом   Марии  ');
  await input.press('Enter');
  await expect(input).toHaveValue('Дом Марии');
  await expect(editor).toContainText('Имя сохранено');
  await pick();
  await expect(editor).toBeHidden();
  await page.reload();
  await expect(ready).toBeVisible({timeout:15000});
  await pick();
  await expect(input).toHaveValue('Дом Марии');
  if (!info.project.use.hasTouch) {
    await pick(.1,.475);
    await expect(input).toHaveValue('');
    await input.pressSequentially('wasdm');
    await expect(input).toHaveValue('wasdm');
    await input.fill('дом марии');
    await editor.getByText('Сохранить').click();
    await expect(editor).toContainText('уже занято');
    await pick();
    await expect(input).toHaveValue('Дом Марии');
  }
  await input.fill('');
  await input.press('Enter');
  await expect(editor).toContainText('Имя удалено');
  await editor.getByRole('button',{name:'Снять выделение'}).click();
  await expect(editor).toBeHidden();
});
