// Pack two source sheets into one WebP with transparent gutters for mipmaps.
import { readFile,writeFile } from 'node:fs/promises';
import { chromium } from '@playwright/test';

const sources=await Promise.all(['lindens','linden-variants'].map(async name=>
  'data:image/png;base64,'+await readFile('non_runtime_assets/environment/'+name+'.png','base64')));
const browser=await chromium.launch();
try {
  const page=await browser.newPage();
  const url=await page.evaluate(async sheets=>{
    const images=await Promise.all(sheets.map(async src=>{
      const image=new Image();
      image.src=src;
      await image.decode();
      return image;
    }));
    const canvas=document.createElement('canvas');
    const w=464,h=624;
    canvas.width=w*3;
    canvas.height=h*2;
    const ctx=canvas.getContext('2d');
    ctx.imageSmoothingQuality='high';
    // Centre each trunk independently and align the feet at 97.5% height.
    const cells=[
      [0,0,0,768,1024,385,999],[1,543,0,543,720,809,709],
      [1,0,722,543,726,271,1435],[0,768,0,768,1024,1153,999],
      [1,0,0,543,720,280,709],[1,543,722,543,726,810,1435]
    ];
    cells.forEach(([sheet,x,y,width,height,trunk,base],i)=>{
      const scale=Math.min((w-18)/width,(h-28)/height);
      const left=w*(i%3+.5)-(trunk-x)*scale;
      const top=h*(Math.floor(i/3)+.975)-(base-y)*scale;
      ctx.drawImage(images[sheet],x,y,width,height,left,top,width*scale,height*scale);
    });
    return canvas.toDataURL('image/webp',.94);
  },sources);
  await writeFile('www/environment/lindens.webp',Buffer.from(url.split(',')[1],'base64'));
} finally {
  await browser.close();
}
