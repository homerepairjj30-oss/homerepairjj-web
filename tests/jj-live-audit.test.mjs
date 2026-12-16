import test from 'node:test';
import assert from 'node:assert/strict';
import {inspectPublicReadiness,siteOrigin,workerUrl} from '../checks/jj-web-live-audit.mjs';

const pages=new Map([
 [siteOrigin+'/',{status:200,body:'<html><title>Home Repair JJ</title><a href="asistente.html">Pedir presupuesto con JJ</a><a data-jj-track-contact href="https://wa.me/34614064358">WhatsApp</a><script type="module" src="jj-web-analytics-ui.mjs"></script></html>'}],
 [siteOrigin+'/asistente.html',{status:200,body:'<form id="contactForm"></form><script>jj-secure-delivery-config.mjs</script>'}],
 [siteOrigin+'/contacto.html',{status:200,body:'Preparar una valoración con JJ <a href="tel:+34614064358">Llamar</a><a href="https://wa.me/34614064358" data-jj-track-contact>Escribir por WhatsApp</a>'}],
 [siteOrigin+'/jj-secure-delivery-config.mjs',{status:200,body:"enabled:false, endpoint:''"}],
 [siteOrigin+'/jj-web-analytics-config.mjs',{status:200,body:"enabled:false, endpoint:''"}],
 [workerUrl,{status:503,body:JSON.stringify({receptorActivo:false})}]
]);
const mock=overrides=>{
 const calls=[];
 return {calls,fetcher:async(url,options)=>{
  calls.push({url,options});
  const item=overrides?.get(url)??pages.get(url);
  if(!item)throw Error('unexpected network URL: '+url);
  return new Response(item.body,{status:item.status});
 }};
};
test('diagnóstico público es de solo lectura y valida estado cerrado',async()=>{
 const {calls,fetcher}=mock();
 const report=await inspectPublicReadiness({fetcher});
 assert.equal(report.ok,true);
 assert.equal(report.checks.length,9);
 assert.deepEqual(calls.map(x=>x.url),[siteOrigin+'/',siteOrigin+'/asistente.html',
  siteOrigin+'/contacto.html',siteOrigin+'/jj-secure-delivery-config.mjs',
  siteOrigin+'/jj-web-analytics-config.mjs',workerUrl]);
 for(const call of calls){
  assert.equal(call.options.method,'GET');
  assert.equal(call.options.credentials,'omit');
  assert.equal(call.options.redirect,'error');
  assert.equal(call.options.referrerPolicy,'no-referrer');
  assert.equal(call.options.body,undefined);
  assert.equal(call.options.headers,undefined);
 }
});
test('no confundir un desafío de Cloudflare con la web real',async()=>{
 const overrides=new Map([[siteOrigin+'/',{status:200,body:'<html>Just a moment...</html>'}]]);
 const report=await inspectPublicReadiness({fetcher:mock(overrides).fetcher});
 assert.equal(report.ok,false);
 assert.equal(report.checks.find(x=>x.name==='web_principal_accesible').ok,false);
 assert.equal(report.checks.find(x=>x.name==='version_actual_de_la_portada').ok,false);
});
test('si desaparecen los accesos directos, el diagnóstico de web publicada falla',async()=>{
 const overrides=new Map([[siteOrigin+'/contacto.html',{status:200,body:'Preparar una valoración con JJ sin teléfono ni WhatsApp'}]]);
 const report=await inspectPublicReadiness({fetcher:mock(overrides).fetcher});
 assert.equal(report.ok,false);
 assert.equal(report.checks.find(x=>x.name==='contacto_directo_telefono_y_whatsapp').ok,false);
});
test('si el receptor se activa no afirma que siga seguro/cerrado',async()=>{
 const overrides=new Map([[workerUrl,{status:200,body:'{"received":true}'}]]);
 const report=await inspectPublicReadiness({fetcher:mock(overrides).fetcher});
 assert.equal(report.ok,false);
 assert.equal(report.checks.find(x=>x.name==='receptor_de_pruebas_cerrado').ok,false);
});
test('si la analítica o solicitudes cambian a enabled true, detectarlo',async()=>{
 const overrides=new Map([
  [siteOrigin+'/jj-secure-delivery-config.mjs',{status:200,body:"enabled:true, endpoint:'https://test.invalid'"}],
  [siteOrigin+'/jj-web-analytics-config.mjs',{status:200,body:"enabled:true, endpoint:'https://test.invalid'"}]
 ]);
 const report=await inspectPublicReadiness({fetcher:mock(overrides).fetcher});
 assert.equal(report.ok,false);
 assert.equal(report.checks.find(x=>x.name==='envio_automatico_publico_apagado').ok,false);
 assert.equal(report.checks.find(x=>x.name==='estadisticas_publicas_apagadas').ok,false);
});
test('corte de red no se convierte en confirmación',async()=>{
 const fetcher=async()=>{throw Error('offline')};
 const report=await inspectPublicReadiness({fetcher});
 assert.equal(report.ok,false);
 assert.equal(report.checks.filter(x=>x.ok).length,0);
});
