// Renders every carousel/poster to out/ at exact LinkedIn dimensions.
// Run from the repo root:  node social-media/render.js
const { chromium } = require('playwright');
const path = require('path');
const url = require('url');
(async () => {
  const b = await chromium.launch();
  const ROOT = path.resolve(__dirname, '..');
  process.chdir(ROOT);
  const jobs = [
    { file:'social-media/carousels/01-inside-the-lab.html', sel:'.slide',  w:1080, h:1350, out:'carousel-01' },
    { file:'social-media/posters/02-10mw.html',             sel:'.poster', w:1200, h:627,  out:'poster-02'   },
  ];
  for (const j of jobs) {
    const ctx = await b.newContext({ viewport:{ width:j.w, height:j.h }, deviceScaleFactor:1 });
    const p = await ctx.newPage();
    const missing = [];
    p.on('response', r => { if (r.status()>=400) missing.push(r.status()+' '+decodeURIComponent(r.url().split('/').pop())); });
    p.on('requestfailed', r => missing.push('FAIL ' + decodeURIComponent(r.url().split('/').pop())));
    await p.goto(url.pathToFileURL(path.resolve(j.file)).href, { waitUntil:'networkidle' });
    await p.waitForTimeout(900);
    const els = await p.$$(j.sel);
    for (let i=0;i<els.length;i++){
      const n = String(i+1).padStart(2,'0');
      await els[i].screenshot({ path:'social-media/out/'+j.out+'-'+n+'.png' });
    }
    console.log(j.out+': '+els.length+' rendered' + (missing.length ? ('  MISSING: '+[...new Set(missing)].join(', ')) : '  all assets loaded'));
    await ctx.close();
  }
  await b.close();
})();
