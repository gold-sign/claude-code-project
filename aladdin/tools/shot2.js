const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const errs=[];
  for (const [name,w,h,clicks] of [['L0',1280,720,0],['L1',1280,720,1],['L16',1280,720,-2],['L17',1280,720,-1],['P0',820,1180,0],['P5',820,1180,4],['P6q',820,1180,6]]) {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    p.on('pageerror', e => errs.push(e.message));
    await p.goto('http://localhost:8765/'); await p.waitForTimeout(600);
    if (clicks<0) { await p.click('.chip:last-child'); if (clicks===-1) await p.click('#next'); }
    else for (let i=0;i<clicks;i++){ await p.click('#next'); await p.waitForTimeout(150); }
    await p.waitForTimeout(name==='P5'?12500:1800);
    await p.screenshot({ path: `raw/z_${name}.png` }); await p.close();
  }
  console.log('errors', errs); await b.close();
})();
