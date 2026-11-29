import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const browser=await chromium.launch();
try{
 for(const viewport of [{width:390,height:844},{width:1366,height:900}]){
  const page=await browser.newPage({viewport});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>{window.__opened=[];window.open=(...args)=>{window.__opened.push(args[0]);return null;};});
  await page.goto('http://127.0.0.1:8765/asistente.html');
  await page.locator('#tasks input[value="Grifería"]').check();
  await page.locator('#scopeChecks input').check();
  await page.locator('#details').fill('Sustituir un grifo de prueba');
  await page.locator('#surface').selectOption('Buen estado aparente');
  await page.locator('#town').fill('Tarragona');
  await page.locator('#localArea').check();
  await page.locator('#ack').check();
  await page.locator('#form button[type=submit]').click();
  await page.locator('#result').waitFor({state:'visible'});
  assert.match(await page.locator('#approvedList').innerText(),/55–75/);
  await page.locator('#personalRequest summary').click();
  await page.locator('#customerName').fill('Prueba ficticia');
  await page.locator('#customerEmail').fill('test@example.invalid');
  await page.locator('#contactForm button[value=wa]').click();
  assert.equal(await page.evaluate(()=>window.__opened.length),0);
  await page.locator('#contactConsent').check();
  await page.locator('#contactForm button[value=wa]').click();
  const urls=await page.evaluate(()=>window.__opened);
  assert.equal(urls.length,1);
  assert.match(new URL(urls[0]).searchParams.get('text'),/Prueba ficticia/);
  await page.locator('#edit').click();
  assert.equal(await page.locator('#result').isVisible(),false);
  assert.deepEqual(errors,[]);
  await page.close();
 }
}finally{await browser.close();}
