import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
const browser=await chromium.launch();
const url='http://127.0.0.1:8765/';
const expected={
  christmas:['2026-12-21T11:00:00Z','hero-navidad.webp'],
  winter:['2027-01-07T12:00:00Z','hero-invierno.webp'],
  spring:['2027-04-04T12:00:00Z','hero-primavera.webp'],
  summer:['2027-07-04T12:00:00Z','hero-verano.webp'],
  autumn:['2027-10-04T12:00:00Z','hero-otono.webp'],
};
try {
  await mkdir('seasonal-preview',{recursive:true});
  for(const [name,viewport] of [['desktop',{width:1440,height:960}],['mobile',{width:390,height:844}],['tablet',{width:820,height:1180}]]) {
    const page=await browser.newPage({viewport});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    // Local fixtures only: no real requests, analytics, or customer data.
    await page.route('**/*',route=>route.request().url().startsWith(url)?route.continue():route.abort());
    await page.clock.install({time:new Date(expected.christmas[0])});
    await page.goto(url,{waitUntil:'domcontentloaded'});
    await page.locator('.hero[data-jj-season="christmas"][data-jj-season-photo="ready"]').waitFor();
    await page.waitForTimeout(600);
    const widget=page.locator('#jj-widget');
    await widget.locator('#jj-panel').waitFor({state:'visible',timeout:8000});
    await widget.getByRole('button',{name:'Minimizar asistente'}).click();
    const hero=page.locator('.hero');
    const v=await hero.evaluate(el=>({bg:getComputedStyle(el).backgroundImage,width:el.offsetWidth,scroll:document.documentElement.scrollWidth,particles:el.querySelectorAll('.jj-season-particles i').length}));
    assert.match(v.bg,/hero-navidad\.webp/);
    assert.equal(v.width,v.scroll);
    assert.equal(v.particles,22);
    const ctas=page.locator('.hero-actions a');
    assert.equal(await ctas.count(),2);
    assert.equal(await ctas.first().getAttribute('href'),'asistente.html');
    assert.match(await ctas.last().getAttribute('href'),/^https:\/\/wa\.me\//);
    for(const a of await ctas.all()) {assert(await a.isVisible());await a.click({trial:true});}
    await page.screenshot({path:'seasonal-preview/navidad-'+name+'.png'});
    await page.emulateMedia({reducedMotion:'reduce'});
    assert.equal(await page.locator('.jj-season-particles').evaluate(el=>getComputedStyle(el).display),'none');
    for(const [theme,[date,asset]] of Object.entries(expected)) {
      await page.evaluate(async date=>{const {applySeason}=await import('/hero-season.mjs');applySeason(document.querySelector('.hero'),new Date(date));},date);
      await page.locator('.hero[data-jj-season="'+theme+'"][data-jj-season-photo="ready"]').waitFor();
      assert.ok((await hero.evaluate(el=>getComputedStyle(el).backgroundImage)).includes(asset));
      if(name==='desktop'&&theme!=='christmas') await page.screenshot({path:'seasonal-preview/'+theme+'.png'});
    }
    await page.evaluate(async()=>{const {applySeason}=await import('/hero-season.mjs');applySeason(document.querySelector('.hero'),new Date(),'original');});
    assert.equal(await hero.getAttribute('data-jj-season-photo'),null);
    assert.equal(await page.locator('.jj-season-particles').count(),0);
    assert.match(await hero.evaluate(el=>getComputedStyle(el).backgroundImage),/data:image\/webp/);
    assert.deepEqual(errors,[]);
    console.log(name+': calendario, 5 fotos, enlaces y movimiento reducido OK');
    await page.close();
  }
  const page=await browser.newPage();
  await page.route('**/*',route=>route.request().url().startsWith(url)&&!route.request().url().endsWith('hero-navidad.webp')?route.continue():route.abort());
  await page.clock.install({time:new Date(expected.christmas[0])});
  await page.goto(url,{waitUntil:'domcontentloaded'});
  await page.locator('.hero[data-jj-season="christmas"]').waitFor();
  assert.match(await page.locator('.hero').evaluate(el=>getComputedStyle(el).backgroundImage),/data:image\/webp/);
  console.log('Fallback si falla el recurso: OK');
  await page.close();
}finally{await browser.close();}
