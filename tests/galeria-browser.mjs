import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const base='http://127.0.0.1:8765/';
const browser=await chromium.launch();
const sample={titulo:'Prueba local',descripcion:'Prueba del visor',servicio:'reformas-banos',despues:'trabajos/fin.webp',altDespues:'Final'};
const demo=[{...sample,antes:'trabajos/inicio.webp',altAntes:'Inicio'}, {...sample,servicio:'fontanero',titulo:'Grifería'}];
try{
 for(const width of [320,390,1366]){
  const page=await browser.newPage({viewport:{width,height:844}});
  page.setDefaultTimeout(5500);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  let obras=[];
  await page.route('**/*',r=>{
   const url=r.request().url();
   if(!url.startsWith(base))return r.abort();
   if(url===base+'trabajos-jj.mjs')return r.fulfill({contentType:'text/javascript',body:'export const trabajos='+JSON.stringify(obras)});
   if(url.startsWith(base+'trabajos/'))return r.fulfill({contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="600" height="420"><rect width="600" height="420" fill="'+(url.includes('fin')?'#657951':'#b99261')+'"/></svg>'});
   return r.continue();
  });
  await page.goto(base);
  const gallery=page.locator('.jj-galeria');
  assert.equal(await gallery.count(),0);
  await page.getByRole('button',{name:'Rechazar'}).click();
  obras=demo;
  await page.reload();
  await gallery.waitFor();
  await gallery.evaluate(el=>el.scrollIntoView({behavior:'instant',block:'center'}));
  const btn=name=>gallery.getByRole('button',{name,exact:true});
  const range=gallery.getByRole('slider');
  await range.press('ArrowRight');
  assert.equal(await range.inputValue(),'51');
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  await btn('Antes').click();
  assert.equal(await range.isVisible(),false);
  await btn('Después').click();
  assert.ok(await gallery.locator('.jg-fin').isVisible());
  await btn('Comparar').click();
  await btn('Ampliar').click();
  await page.locator('dialog[open] input').press('ArrowLeft');
  assert.equal(await range.inputValue(),'49');
  await page.keyboard.press('Escape');
  await page.locator('dialog').waitFor({state:'hidden'});
  await btn('Trabajo siguiente').click();
  assert.equal(await gallery.locator('h3').innerText(),'Grifería');
  assert.equal(await range.isVisible(),false);
  await btn('Trabajo anterior').click();
  await btn('Fontanería').click();
  assert.equal(await btn('Trabajo siguiente').isVisible(),false);
  await gallery.getByRole('link').click();
  await page.locator('#choices button[aria-pressed=true]').waitFor();
  assert.equal(await page.locator('#choices [aria-pressed=true]').innerText(),'Fontanería');
  assert.equal(await page.locator('#tasks input:checked').count(),0);
  assert.deepEqual(errors,[]);
  console.log('Galería y acceso a JJ verificados en',width);
  await page.close();
 }
}finally{await browser.close()}
