import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync,statSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {resolve,dirname} from 'node:path';
import {secureDeliveryConfig} from '../jj-secure-delivery-config.mjs';
import {webAnalyticsConfig} from '../jj-web-analytics-config.mjs';

// Verifica enlaces locales y documentos sin visitar dominios externos
// ni enviar formularios de prueba con datos de clientes.
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const services=[
 'fontanero-tarragona.html',
 'electricista-tarragona.html',
 'reformas-banos-tarragona.html',
 'pintura-pladur-tarragona.html',
 'aire-acondicionado-tarragona.html',
 'parquet-suelos-tarragona.html',
 'puertas-muebles-tarragona.html',
 'ventanas-persianas-tarragona.html'
];
const pages=[...services,'index.html','app.html','asistente.html','contacto.html',
 'aviso-legal.html','privacidad.html','cookies.html','accesibilidad.html'];
const site='https://homerepairjj.es';

function localReferences(html,page){
 const refs=[];
 const re=/<(?:a|link|script|img)\b[^>]*?\b(?:href|src)\s*=\s*["']([^"']+)["'][^>]*>/gi;
 for(const [,raw] of html.matchAll(re)){
  if(/^javascript:/i.test(raw))throw Error('Enlace inseguro javascript: en '+page);
  if(/^(?:mailto:|tel:|data:)/i.test(raw))continue;
  const url=new URL(raw,site+'/'+page);
  if(url.origin!==site)continue; // No prometer que los servicios externos respondan.
  const path=decodeURIComponent(url.pathname.slice(1))||'index.html';
  refs.push({raw,path,fragment:decodeURIComponent(url.hash.slice(1))});
 }
 return refs;
}

test('cada página interna, icono, estilo y módulo enlazados existe',()=>{
 let checked=0;
 for(const page of pages){
  const filename=resolve(root,page);
  assert.ok(existsSync(filename),'Página ausente: '+page);
  const html=readFileSync(filename,'utf8');
  assert.match(html,/<html\b/i,'HTML incompleto: '+page);
  assert.match(html,/<title\b/i,'Falta título: '+page);
  for(const ref of localReferences(html,page)){
   const target=resolve(root,ref.path);
   assert.ok(target===root||target.startsWith(root+'/'),'Ruta no permitida: '+ref.raw);
   assert.ok(existsSync(target),'Enlace roto en '+page+': '+ref.raw);
   assert.ok(statSync(target).isFile(),'El enlace no apunta a un archivo: '+ref.raw);
   if(ref.fragment){
    const targetHtml=readFileSync(target,'utf8');
    assert.ok(new RegExp('\\bid\\s*=\\s*["\\\']'+ref.fragment.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'["\\\']').test(targetHtml),
     'Ancla inexistente en '+page+': '+ref.raw);
   }
   checked++;
  }
 }
 assert.ok(checked>=30,'Se han comprobado menos enlaces de los esperados');
});

test('la web conserva todos los canales manuales de contacto',()=>{
 const home=readFileSync(resolve(root,'index.html'),'utf8');
 const contact=readFileSync(resolve(root,'contacto.html'),'utf8');
 assert.match(home,/Pedir presupuesto con JJ/);
 assert.match(home,/href="asistente\.html"/);
 assert.match(home,/wa\.me\/34614064358/);
 assert.match(contact,/tel:\+34614064358/);
 assert.match(contact,/mailto:home\.repair\.jj30@gmail\.com/);
 assert.match(contact,/wa\.me\/34614064358/);
 assert.match(contact,/confirma el envío/i);
});

test('el envío directo solo utiliza el receptor JJ y las estadísticas tienen una ruta separada',()=>{
 assert.equal(secureDeliveryConfig.enabled,true);
 assert.equal(secureDeliveryConfig.endpoint,'https://jj-receptor-pruebas.home-repair-jj30-cd4.workers.dev/v1/requests');
 assert.equal(webAnalyticsConfig.enabled,true);
 assert.equal(webAnalyticsConfig.endpoint,secureDeliveryConfig.endpoint.replace('/requests','/analytics'));
});

test('las páginas de servicios de Tarragona se pueden encontrar, identificar y usar',()=>{
 const home=readFileSync(resolve(root,'index.html'),'utf8');
 const sitemap=readFileSync(resolve(root,'sitemap.xml'),'utf8');
 const schema=html=>JSON.parse(html.match(/<script type="application\/ld\+json">([^<]+)<\/script>/)[1])['@graph'];
 const offers=schema(home).find(x=>x.hasOfferCatalog).hasOfferCatalog.itemListElement;
 const titles=new Set();
 for(const path of services){
  const html=readFileSync(resolve(root,path),'utf8');
  const url=site+'/'+path;
  const card=home.split('\n').filter(line=>line.includes('<a class="card service-link" href="'+path+'"'));
  assert.equal(card.length,1);
  assert.match(card[0],/<a [^>]+><div class="icon">.*<h3 [^>]+>.+<\/h3><p>.+<\/p>.*<\/a>/);
  assert.equal(card[0].match(/<a /g).length,1);
  assert.ok(sitemap.includes('<loc>'+url+'</loc>'));
  assert.ok(html.includes('rel="canonical" href="'+url+'"'));
  assert.doesNotMatch(html,/noindex/i);
  assert.equal((html.match(/<h1>/g)||[]).length,1);
  titles.add(html.match(/<title>([^<]+)<\/title>/)[1]);
  const service=schema(html).find(x=>x['@type']==='Service');
  assert.equal(service.url,url);
  assert.ok(offers.some(x=>x.itemOffered['@id']===service['@id']));
  assert.ok(html.includes('<h1>'+service.name+'</h1>'));
  assert.ok(html.includes('href="asistente.html"'));
  assert.ok(html.includes('href="tel:+34614064358"'));
  assert.ok(html.includes('href="https://wa.me/34614064358?'));
 }
 assert.equal(titles.size,services.length);
});

test('la portada enlaza a la información profesional sin mostrar el bloque de la app',()=>{
 const home=readFileSync(resolve(root,'index.html'),'utf8');
 const info=readFileSync(resolve(root,'app.html'),'utf8');
 assert.doesNotMatch(home,/jj-profesional|Google Search Console|Aplicación privada/i);
 assert.match(home,/<a href="privacidad\.html">Privacidad<\/a><a href="app\.html"[^>]*>App de gestión<\/a>/);
 assert.doesNotMatch(home,/noindex/i);
 assert.match(info,/Google Search Console/);
 assert.match(info,/href="privacidad\.html"/);
 assert.match(info,/href="aviso-legal\.html"/);
 assert.doesNotMatch(info,/\.apk|<form\b|<script\b/i);
});
