import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const browser=await chromium.launch();
try{
 for(const viewport of [{width:390,height:844},{width:1366,height:900}]){
  const page=await browser.newPage({viewport});
  const errors=[],sent=[];let challenges=0;
  page.on('pageerror',e=>errors.push(e.message));
  // Only the test browser sees enabled config. No requests to real services.
  await page.route('**/jj-auto-config.mjs',r=>r.fulfill({contentType:'application/javascript',body:"export const automaticDelivery={enabled:true,endpoint:'https://example.invalid/v1/requests',sitekey:'mock-public-key'};"}));
  await page.route('https://challenges.cloudflare.com/**',r=>{
   challenges++;
   return r.fulfill({contentType:'application/javascript',body:"window.turnstile={render(c,o){window.__challenge=o;return 'mock';},execute(){window.__challenge.callback('fake-token');},remove(){}};"});
  });
  await page.route('https://example.invalid/v1/requests',r=>{
   const cors={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'Content-Type','Access-Control-Allow-Methods':'POST, OPTIONS'};
   if(r.request().method()==='OPTIONS')return r.fulfill({status:204,headers:cors});
   const data=r.request().postDataJSON();sent.push(data);
   return r.fulfill({status:sent.length===1?503:201,headers:cors,contentType:'application/json',body:JSON.stringify(sent.length===1?{error:'not_confirmed'}:{received:true,id:data.requestId})});
  });
  await page.goto('http://127.0.0.1:8765/asistente.html');
  await page.locator('#tasks input[value="Grifería"]').check();
  await page.locator('#details').fill('Sustituir grifo ficticio');
  await page.locator('#surface').selectOption('Buen estado aparente');
  await page.locator('#town').fill('Tarragona');
  await page.locator('#ack').check();
  await page.locator('#form button[type=submit]').click();
  await page.locator('#personalRequest summary').click();
  await page.locator('#customerName').fill('Cliente ficticio');
  await page.locator('#customerEmail').fill('test@example.invalid');
  assert.equal(challenges,0);
  await page.locator('#automaticSend').click();
  assert.equal(sent.length,0);assert.equal(challenges,0);
  await page.locator('#contactConsent').check();
  await page.locator('#automaticSend').click();
  await page.waitForFunction(()=>document.querySelector('#automaticStatus').textContent.includes('No se ha confirmado'));
  assert.equal(sent.length,1);
  assert.ok((await page.locator('#automaticStatus').innerText()).includes(sent[0].requestId));
  assert.equal(await page.locator('#customerName').inputValue(),'Cliente ficticio');
  await page.locator('#automaticSend').click();
  await page.waitForFunction(()=>document.querySelector('#automaticStatus').textContent.includes('Solicitud recibida'));
  assert.equal(sent.length,2);
  assert.equal(sent[0].requestId,sent[1].requestId);
  assert.equal(sent[1].notes,'Sustituir grifo ficticio');
  assert.equal(sent[1].consent,true);
  assert.equal(sent[1].token,'fake-token');
  assert.deepEqual(sent[1].jobs,[{job:'Grifería',answers:[]}]);
  await page.locator('#automaticSend').click();
  await page.waitForFunction(()=>!document.querySelector('#automaticSend').disabled);
  assert.equal(sent.length,2);
  assert.deepEqual(errors,[]);
  await page.close();
 }
}finally{await browser.close();}
