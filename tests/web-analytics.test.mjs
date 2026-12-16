import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {webAnalyticsConfig} from '../jj-web-analytics-config.mjs';
import {createWebAnalytics,isWebAnalyticsConfigured} from '../jj-web-analytics.mjs';
const config={enabled:true,endpoint:'https://example.invalid/v1/analytics',consentVersion:1};
const fakeStore=()=>{
 const items=new Map();
 return {getItem:k=>items.get(k)??null,setItem:(k,v)=>items.set(k,v),
  removeItem:k=>items.delete(k),dump:()=>[...items.entries()]};
};
const ids=()=>{let i=0;return ()=>'jj_event_'+String(++i).padStart(24,'0');};
test('sitio principal mantiene analítica desactivada por defecto',()=>{
 assert.equal(webAnalyticsConfig.enabled,false);
 assert.equal(isWebAnalyticsConfigured(webAnalyticsConfig),false);
 const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
 assert.match(html,/jj-widget\.js/);
 assert.match(html,/jj-web-analytics-ui\.mjs/);
 const assistant=readFileSync(new URL('../asistente.html',import.meta.url),'utf8');
 assert.match(assistant,/import \{trackWebActivity\} from '\.\/jj-web-analytics-ui\.mjs';/);
 for(const event of ['quote_preview','category_interest','contact_open'])assert.match(assistant,new RegExp("trackWebActivity\\('"+event+"'"));

});
test('solo HTTPS y ruta exacta sin credenciales ni parámetros',()=>{
 assert.equal(isWebAnalyticsConfigured(config),true);
 for(const endpoint of ['http://example.invalid/v1/analytics','https://user:pass@example.invalid/v1/analytics',
  'https://example.invalid/v1/analytics?name=one','https://example.invalid/v1/requests',
  'https://example.invalid/v1/analytics#token']){
  assert.equal(isWebAnalyticsConfigured({...config,endpoint}),false);
 }
 assert.equal(isWebAnalyticsConfigured({...config,enabled:false}),false);
});
test('sin activación no toca almacenamiento ni hace solicitudes',async()=>{
 let touched=0,calls=0;
 const storage={getItem(){touched++;throw Error('forbidden')},setItem(){touched++;throw Error('forbidden')},removeItem(){touched++;throw Error('forbidden')}};
 const client=createWebAnalytics({config:webAnalyticsConfig,local:storage,session:storage,uuid:ids(),fetcher:async()=>{calls++;}});
 assert.equal(client.getChoice(),'unavailable');
 assert.equal(client.setChoice('accepted'),false);
 assert.equal(await client.record('page_view'),false);
 assert.equal(touched,0);assert.equal(calls,0);
});
test('requiere permiso explícito antes de crear IDs y no incluye datos privados',async()=>{
 const local=fakeStore(),session=fakeStore();const calls=[];
 let uuidCalls=0;
 const uuid=()=>{uuidCalls++;return 'jj_event_'+String(uuidCalls).padStart(24,'0');};
 const client=createWebAnalytics({config,local,session,uuid,fetcher:async(url,options)=>{
  const data=JSON.parse(options.body);calls.push({url,options,data});
  return Response.json({received:true,eventId:data.eventId},{status:201});
 }});
 assert.equal(client.getChoice(),'unknown');
 assert.equal(await client.record('page_view'),false);
 assert.equal(uuidCalls,0);assert.equal(calls.length,0);
 assert.equal(client.setChoice('accepted'),true);
 assert.equal(client.getChoice(),'accepted');
 assert.equal(await client.record('jj_open'),true);
 assert.equal(await client.record('quote_preview'),true);
 assert.equal(calls.length,2);
 assert.equal(calls[0].url,config.endpoint);
 assert.equal(calls[0].options.credentials,'omit');
 assert.equal(calls[0].options.referrerPolicy,'no-referrer');
 assert.deepEqual(Object.keys(calls[0].data).sort(),['consent','eventId','kind','sessionId']);
 assert.equal(calls[0].data.consent,true);
 assert.equal(calls[0].data.sessionId,calls[1].data.sessionId);
 assert.notEqual(calls[0].data.eventId,calls[1].data.eventId);
 assert.equal(session.dump().length,1);
 assert.equal(local.dump().length,1);
});
test('rechazar consentimiento impide nuevos eventos y elimina sesión',async()=>{
 let calls=0;
 const local=fakeStore(),session=fakeStore();
 const client=createWebAnalytics({config,local,session,uuid:ids(),fetcher:async(_url,options)=>{
  calls++;return Response.json({received:true,eventId:JSON.parse(options.body).eventId});
 }});
 client.setChoice('accepted');
 assert.equal(await client.record('contact_open'),true);
 client.setChoice('denied');
 assert.equal(await client.record('page_view'),false);
 assert.equal(session.dump().length,0);
 assert.equal(calls,1);
 client.setChoice('accepted');
 assert.equal(await client.record('page_view'),true);
 assert.equal(calls,2);
});
test('categorías restringidas y no se permiten campos de clientes',async()=>{
 const events=[],client=createWebAnalytics({
  config,local:fakeStore(),session:fakeStore(),uuid:ids(),
  fetcher:async(_url,opts)=>{
   const data=JSON.parse(opts.body);events.push(data);
   return Response.json({received:true,eventId:data.eventId});
  }
 });
 client.setChoice('accepted');
 assert.equal(await client.record('category_interest',{category:'Fontanería'}),true);
 assert.equal(await client.record('category_interest',{category:'Dirección de casa'}),false);
 assert.equal(await client.record('quote_preview',{category:'Fontanería'}),false);
 assert.equal(await client.record('unknown_event'),false);
 assert.deepEqual(events.map(e=>e.category),['Fontanería']);
});
test('solo confirma recepción ante respuesta válida; falla sin filtrar contenido',async()=>{
 const payloads=[];
 const client=createWebAnalytics({config,local:fakeStore(),session:fakeStore(),uuid:ids(),
  fetcher:async(_url,options)=>{
   payloads.push(JSON.parse(options.body));
   return Response.json({received:true,eventId:'otra_referencia'},{status:200});
  }});
 client.setChoice('accepted');
 assert.equal(await client.record('page_view'),false);
 assert.equal(payloads.length,1);
});
