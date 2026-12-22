import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Script} from 'node:vm';
import {secureDeliveryConfig} from '../jj-secure-delivery-config.mjs';
import {prepareSecureRequest,isSecureDeliveryConfigured,sendSecureRequest,getTurnstileToken} from '../jj-secure-delivery.mjs';

const input=()=>({
 requestId:'request_123456789012345678901234',name:'Cliente prueba',
 email:'test@example.invalid',phone:'',town:'Tarragona',notes:'Cambiar un grifo',
 jobs:[{job:'Grifería',answers:[{question:'Cantidad declarada',answer:'1 unidad'}]}],
 condition:'Buen estado aparente',materials:'Suministro por valorar',
 waste:'No solicitada',consent:true,remoteConsent:true
});
const config={enabled:true,endpoint:'https://jj-receptor.example.invalid/v1/requests',turnstileSiteKey:'PUBLIC_SITE_KEY'};
test('el envío directo tiene destino verificado y consentimiento independiente',()=>{
 assert.equal(secureDeliveryConfig.enabled,true);
 assert.equal(secureDeliveryConfig.endpoint,'https://jj-receptor-pruebas.home-repair-jj30-cd4.workers.dev/v1/requests');
 assert.equal(isSecureDeliveryConfigured(secureDeliveryConfig),true);
 const html=readFileSync(new URL('../asistente.html',import.meta.url),'utf8');
 assert.match(html,/id="secureDelivery" hidden/);
 assert.match(html,/secureDeliveryEnabled=isSecureDeliveryConfigured/);
 assert.match(html,/id="remoteConsent"/);
 assert.match(html,/sendSecureRequest\(\{config:secureDeliveryConfig,payload,token\}\)/);
 assert.match(html,/id="servicePrivacyNotice"/);
 const script=html.split('<script type="module">')[1].split('</script>')[0].replace(/^\s*import [^\n]+;\s*$/gm,'');
 assert.doesNotThrow(()=>new Script(script), 'el módulo del navegador debe analizarse sin errores de sintaxis');
});
test('solo se construye solicitud con permiso explícito y datos válidos',()=>{
 const valid=prepareSecureRequest(input());
 assert.equal(valid.requestId,input().requestId);
 assert.equal(valid.jobs[0].answers[0].answer,'1 unidad');
 assert.equal(valid.remoteConsent,undefined);
 for(const patch of [{remoteConsent:false},{consent:false},{name:''},{email:''},{town:''},{notes:''},{requestId:'bad'},
  {phone:'abc',email:''},{jobs:[]},{jobs:[{job:'Grifería',answers:[]},{job:'Grifería',answers:[]}]}]){
  assert.throws(()=>prepareSecureRequest({...input(),...patch}));
 }
});
test('no permite endpoint inseguro ni credenciales o parámetros',()=>{
 assert.equal(isSecureDeliveryConfigured(config),true);
 for(const endpoint of ['http://other.invalid/v1/requests','https://user:pass@host/v1/requests',
  'https://host/v1/requests?name=José','https://host/other','https://host/v1/requests#secret']){
  assert.equal(isSecureDeliveryConfigured({...config,endpoint}),false);
 }
 assert.equal(isSecureDeliveryConfigured({...config,enabled:false}),false);
});
test('no realiza peticiones cuando el receptor no está configurado',async()=>{
 let calls=0;
 const result=await sendSecureRequest({config:{...secureDeliveryConfig,enabled:false},payload:prepareSecureRequest(input()),token:'token',fetcher:()=>{calls++;throw Error('unexpected');}});
 assert.equal(result.ok,false);assert.equal(calls,0);
});
test('solo afirma entrega ante confirmación inequívoca del servidor y referencia igual',async()=>{
 const payload=prepareSecureRequest(input());let captures=[];
 const fetcher=async(url,options)=>{captures.push({url,options});return Response.json({received:true,id:payload.requestId},{status:201});};
 const sent=await sendSecureRequest({config,payload,token:'mock-token',fetcher});
 assert.equal(sent.ok,true);assert.equal(sent.id,payload.requestId);
 assert.equal(captures[0].options.credentials,'omit');
 assert.equal(captures[0].options.redirect,'error');
 const body=JSON.parse(captures[0].options.body);assert.equal(body.token,'mock-token');
 assert.equal(body.email,'test@example.invalid');
 assert.equal((await sendSecureRequest({config,payload,token:'token',fetcher:async()=>Response.json({received:true,id:'unrelated'})})).ok,false);
 assert.equal((await sendSecureRequest({config,payload,token:'token',fetcher:async()=>Response.json({received:false,id:payload.requestId})})).ok,false);
 assert.equal((await sendSecureRequest({config,payload,token:'token',fetcher:async()=>Response.json({error:'disabled'},{status:503})})).ok,false);
 assert.equal((await sendSecureRequest({config,payload,token:'token',fetcher:async()=>Response.json({error:'reference_conflict'},{status:409})})).error,'reference_conflict');
 assert.equal((await sendSecureRequest({config,payload,token:'token',fetcher:async()=>Response.json({error:'temporarily_unavailable'},{status:429})})).error,'temporarily_unavailable');
 assert.equal((await sendSecureRequest({config,payload,token:'token',fetcher:async()=>{throw Error('offline')}})).error,'not_confirmed');
});
test('la verificación antispam requiere proveedor real y no admite ausencia',async()=>{
 await assert.rejects(()=>getTurnstileToken({siteKey:'key',container:{},api:{}}),/verification_unavailable/);
});

test('acepta descripciones en varias líneas sin enviar caracteres de control',()=>{
 const notes='Revisar grifo\r\nCambiar llave\nMedir lavabo';
 assert.equal(prepareSecureRequest({...input(),notes}).notes,'Revisar grifo Cambiar llave Medir lavabo');
 for(const bad of ['\n\r','a\u0000b',5,'x'.repeat(1801)])assert.throws(()=>prepareSecureRequest({...input(),notes:bad}));
});

test('un fallo de carga de Turnstile permite reintentar sin perder el formulario',async()=>{
 const {loadTurnstile}=await import('../jj-secure-delivery.mjs');
 let removed=0;
 const host={},scripts=[];
 const page={head:{append:s=>scripts.push(s)},createElement:()=>({remove(){removed++}})};
 const first=loadTurnstile({page,host});
 assert.equal(first,loadTurnstile({page,host}));
 scripts[0].onerror();
 await assert.rejects(first,/verification_unavailable/);
 await assert.rejects(loadTurnstile({page,host,timeoutMs:5}),/verification_unavailable/);
 assert.equal(removed,2);
 const retry=loadTurnstile({page,host});
 host.turnstile={render(){}};
 scripts[2].onload();
 assert.equal(await retry,host.turnstile);
 assert.equal(await loadTurnstile({page,host}),host.turnstile);
 assert.equal(scripts.length,3);
});

test('si cambia el formulario durante Turnstile se exige una revisión antes del envío',()=>{
 const html=readFileSync(new URL('../asistente.html',import.meta.url),'utf8');
 const block=html.slice(html.indexOf('let secureRevision='),html.indexOf("$('contactForm').addEventListener('submit'"));
 const fields={ack:{checked:true},contactConsent:{checked:true},remoteConsent:{checked:true},result:{hidden:false},edit:{addEventListener(){}}};
 const ctx={document:{addEventListener(){}},$:name=>fields[name],requestId:'A'};
 new Script(block).runInNewContext(ctx);
 assert.equal(ctx.stillAuthorized(0,'A'),true);
 for(const key of ['ack','contactConsent','remoteConsent']){
  fields[key].checked=false;assert.equal(ctx.stillAuthorized(0,'A'),false);fields[key].checked=true;
 }
 fields.result.hidden=true;assert.equal(ctx.stillAuthorized(0,'A'),false);fields.result.hidden=false;
 assert.equal(ctx.stillAuthorized(0,'B'),false);
 ctx.reviewPendingSubmission();assert.equal(ctx.stillAuthorized(0,'A'),false);
 const guard=html.indexOf('if(!stillAuthorized(');
 assert.ok(guard>html.indexOf('const token=await getTurnstileToken(')&&guard<html.indexOf('const delivered=await sendSecureRequest('));
 assert.match(html,/privacidad.html#envio-directo/);
 const privacy=readFileSync(new URL('../privacidad.html',import.meta.url),'utf8');
 for(const item of ['id="envio-directo"','Turnstile','Firebase Cloud Messaging','WhatsApp'])assert.ok(privacy.includes(item));
});

function widgetPrueba(extra={}){
 const estados=[],retirados=[];
 let eventos;
 const api={
  render(_,options){eventos=options;return 'widget-jj';},
  execute(id){assert.equal(id,'widget-jj');},
  remove(id){retirados.push(id);}
 };
 const promesa=getTurnstileToken({siteKey:'key',container:{clientWidth:320},api,onState:s=>estados.push(s),...extra});
 return {estados,retirados,eventos,promesa};
}
test('Turnstile se presenta en español y no se desmonta en el primer fallo transitorio de carga',async()=>{
 const {eventos,estados,retirados,promesa}=widgetPrueba();
 assert.equal(eventos.language,'es');
 assert.equal(eventos.size,'flexible');
 assert.equal(eventos['error-callback']('200500'),false);
 assert.deepEqual(retirados,[]);
 eventos['before-interactive-callback']();
 eventos['after-interactive-callback']();
 eventos.callback('token-prueba');
 eventos['before-interactive-callback']();
 assert.equal(await promesa,'token-prueba');
 assert.deepEqual(estados,['loading','interactive','checking']);
 assert.deepEqual(retirados,['widget-jj']);
});
test('un fallo repetido, rechazo o caducidad nunca autoriza envío y solo expone un código numérico',async()=>{
 for(const [code,expected] of [['200500','200500'],['300001','300001'],['contenido privado',''],['110620','']]){
  const {eventos,retirados,promesa}=widgetPrueba({container:{clientWidth:255}});
  assert.equal(eventos.size,'compact');
  if(code==='200500')eventos['error-callback'](code);
  assert.equal(eventos['error-callback'](code),true);
  eventos.callback('tardío');
  await assert.rejects(promesa,e=>e.code===expected&&e.message===(code==='110620'?'verification_timeout':'verification_failed'));
  assert.deepEqual(retirados,['widget-jj']);
 }
});
test('al cancelar o agotarse el tiempo se descarta la respuesta tardía',async()=>{
 const control=new AbortController();
 const w=widgetPrueba({signal:control.signal});
 control.abort();
 w.eventos.callback('tardío');
 await assert.rejects(w.promesa,/verification_cancelled/);
 assert.equal(w.retirados.length,1);
 await assert.rejects(widgetPrueba({timeoutMs:5}).promesa,/verification_timeout/);
});
