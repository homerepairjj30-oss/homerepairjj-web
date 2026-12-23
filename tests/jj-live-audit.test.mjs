import test from 'node:test';
import assert from 'node:assert/strict';
import {inspectPublicReadiness,siteOrigin,workerUrl} from '../checks/jj-web-live-audit.mjs';

const pages=new Map([
 [siteOrigin+'/',{status:200,body:'<html><title>Home Repair JJ</title><a href="asistente.html">Pedir presupuesto con JJ</a><a data-jj-track-contact href="https://wa.me/34614064358">WhatsApp</a><script type="module" src="jj-web-analytics-ui.mjs"></script></html>'}],
 [siteOrigin+'/asistente.html',{status:200,body:'<form id="contactForm"><input id="remoteConsent"><button id="sendSecure"></button></form><script>jj-secure-delivery-config.mjs; prepareSecureRequest({materials:\' de suministro sin IVA · \'+euro(mats.amount),waste:valor})</script>'}],
 [siteOrigin+'/contacto.html',{status:200,body:'Preparar una valoración con JJ <a href="tel:+34614064358">Llamar</a><a href="https://wa.me/34614064358" data-jj-track-contact>Escribir por WhatsApp</a>'}],
 [siteOrigin+'/jj-secure-delivery-config.mjs',{status:200,body:"enabled:true, endpoint:'"+workerUrl+"'"}],
 [siteOrigin+'/jj-web-analytics-config.mjs',{status:200,body:"enabled:false, endpoint:''"}],
 [workerUrl,{status:200,body:JSON.stringify({receptorActivo:true})}]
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
test('diagnóstico público es de solo lectura y valida el destino y el receptor activo',async()=>{
 const {calls,fetcher}=mock();
 const report=await inspectPublicReadiness({fetcher});
 assert.equal(report.ok,true);
 assert.equal(report.checks.length,10);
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
test('un acuse genérico no confirma disponibilidad',async()=>{
 const overrides=new Map([[workerUrl,{status:200,body:'{"received":true}'}]]);
 const report=await inspectPublicReadiness({fetcher:mock(overrides).fetcher});
 assert.equal(report.ok,false);
 assert.equal(report.checks.find(x=>x.name==='receptor_clientes_disponible').ok,false);
});
test('rechaza un destino ajeno para las fichas y las estadísticas',async()=>{
 const overrides=new Map([
  [siteOrigin+'/jj-secure-delivery-config.mjs',{status:200,body:"enabled:true, endpoint:'https://test.invalid'"}],
  [siteOrigin+'/jj-web-analytics-config.mjs',{status:200,body:"enabled:true, endpoint:'https://test.invalid'"}]
 ]);
 const report=await inspectPublicReadiness({fetcher:mock(overrides).fetcher});
 assert.equal(report.ok,false);
 assert.equal(report.checks.find(x=>x.name==='envio_directo_con_destino_jj').ok,false);
 assert.equal(report.checks.find(x=>x.name==='estadisticas_solo_destino_propio_o_apagadas').ok,false);
});
test('corte de red no se convierte en confirmación',async()=>{
 const fetcher=async()=>{throw Error('offline')};
 const report=await inspectPublicReadiness({fetcher});
 assert.equal(report.ok,false);
 assert.equal(report.checks.filter(x=>x.ok).length,0);
});

test('el mantenimiento del receptor o el botón desactivado se detectan como interrupciones',async()=>{
 for(const item of [[workerUrl,{status:503,body:'{"receptorActivo":false}'}],
  [siteOrigin+'/jj-secure-delivery-config.mjs',{status:200,body:"enabled:false, endpoint:''"}]]){
  const report=await inspectPublicReadiness({fetcher:mock(new Map([item])).fetcher});
  assert.equal(report.ok,false);
 }
});

test('distingue el asistente anterior aunque tenga el botón de envío',async()=>{
 const url=siteOrigin+'/asistente.html';
 const body=pages.get(url).body.replace(/materials:.*?,waste:/,"materials:'Suministro por valorar',waste:");
 const report=await inspectPublicReadiness({fetcher:mock(new Map([[url,{body,status:200}]])).fetcher});
 assert.deepEqual(report.checks.filter(row=>!row.ok).map(row=>row.name),['asistente_con_prevision_de_suministro']);
});

test('admite solo el destino de estadísticas independiente con versión de permiso conocida',async()=>{
 for(const consentVersion of [1,2]){
  const body="enabled:true,endpoint:'"+workerUrl.replace('/requests','/analytics')+"',consentVersion:"+consentVersion;
  const overrides=new Map([[siteOrigin+'/jj-web-analytics-config.mjs',{status:200,body}]]);
  assert.equal((await inspectPublicReadiness({fetcher:mock(overrides).fetcher})).ok,consentVersion===1);
 }
});
