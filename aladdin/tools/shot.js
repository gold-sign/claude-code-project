const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto('http://localhost:8765/'); await p.waitForTimeout(1200);
  const shots = process.argv.slice(2).map(Number);
  let i = 0;
  const snap = async n => { if (shots.includes(n)) await p.screenshot({ path: `raw/shot_${n}.png` }); };
  await snap(0);
  for (let n = 1; n <= 40; n++) {
    const dis = await p.$eval('#next', e => e.disabled); if (dis) break;
    await p.click('#next');
    const isSt = await p.$('#replay');
    await p.waitForTimeout(isSt && !(await p.$('#q')) ? 12500 : 1500);
    await snap(n);
  }
  console.log('errors:', errs); await b.close();
})();
