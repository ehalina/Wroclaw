// Leave transparent gutters around each of the four cutouts for mipmaps.
import { readFile,writeFile } from 'node:fs/promises';
import { chromium } from '@playwright/test';

const png=await readFile('non_runtime_assets/environment/creepers.png','base64');
const browser=await chromium.launch();
try {
  const page=await browser.newPage();
  const url=await page.evaluate(async src=>{
    const sheet=new Image();
    sheet.src='data:image/png;base64,'+src;
    await sheet.decode();
    const canvas=document.createElement('canvas');
    canvas.width=canvas.height=1024;
    const ctx=canvas.getContext('2d');
    ctx.imageSmoothingQuality='high';
    for(let i=0;i<4;i++){
      const x=i%2,y=Math.floor(i/2);
      ctx.drawImage(sheet,x*sheet.width/2,y*sheet.height/2,sheet.width/2,sheet.height/2,
        x*512+10,y*512+10,492,492);
    }
    return canvas.toDataURL('image/webp',.94);
  },png);
  await writeFile('www/environment/creepers.webp',Buffer.from(url.split(',')[1],'base64'));
} finally {
  await browser.close();
}
