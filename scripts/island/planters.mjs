import { readFile,writeFile } from 'node:fs/promises';
import { chromium } from '@playwright/test';

const browser=await chromium.launch();
try {
  const page=await browser.newPage();
  for(const name of ['oak','grass']){
    const source=name==='oak' ? 'weathered-oak' : name;
    const src=await readFile('non_runtime_assets/environment/'+source+'.png','base64');
    const cover=name==='grass' ? await readFile('non_runtime_assets/environment/clover.png','base64') : null;
    const url=await page.evaluate(async ({name,src,cover})=>{
      const image=new Image();
      image.src='data:image/png;base64,'+src;
      await image.decode();
      const canvas=document.createElement('canvas');
      const grass=name==='grass';
      canvas.width=grass?960:768;
      canvas.height=grass?960:768;
      const ctx=canvas.getContext('2d');
      ctx.imageSmoothingQuality='high';
      if(grass){
        const clover=new Image();
        clover.src='data:image/png;base64,'+cover;
        await clover.decode();
        ctx.drawImage(clover,0,410,960,550);
        // Keep transparent gutters around each tuft, including its baseline.
        for(const [row,base] of [430,919].entries()){
          for(let col=0;col<3;col++){
            ctx.drawImage(image,col*512,base-286,512,290,col*320+5,row*200+6,310,188);
          }
        }
      } else ctx.drawImage(image,0,0,768,768);
      return canvas.toDataURL('image/webp',.92);
    },{name,src,cover});
    await writeFile('www/environment/'+name+'.webp',Buffer.from(url.split(',')[1],'base64'));
  }
} finally {
  await browser.close();
}
