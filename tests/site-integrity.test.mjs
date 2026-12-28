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
const shower='cambiar-banera-por-ducha-tarragona.html';
const pages=[...services,shower,'index.html','asistente.html','contacto.html',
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
  const destination='asistente.html#'+path.replace('-tarragona.html','');
  assert.equal(html.split('href="'+destination+'"').length-1,2);
  assert.ok(html.includes('href="tel:+34614064358"'));
  assert.ok(html.includes('href="https://wa.me/34614064358?'));
 }
 assert.equal(titles.size,services.length);
});

test('el mapa contiene una sola URL canónica por página pública y cada título es único',()=>{
 const sitemap=readFileSync(resolve(root,'sitemap.xml'),'utf8');
 const urls=[...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1]);
 const expected=pages.map(path=>site+'/'+(path==='index.html'?'':path));
 assert.deepEqual(urls.sort(),expected.sort());
 const titles=new Set();
 for(const path of pages){
  const html=readFileSync(resolve(root,path),'utf8');
  const url=site+'/'+(path==='index.html'?'':path);
  assert.deepEqual([...html.matchAll(/rel="canonical" href="([^"]+)"/g)].map(m=>m[1]),[url],path);
  assert.doesNotMatch(html,/noindex/i,path);
  assert.equal((html.match(/<h1\b/g)||[]).length,1,path);
  const title=html.match(/<title>([^<]+)<\/title>/)[1];
  assert.ok(!titles.has(title),path);
  titles.add(title);
 }
});

test('la zona de servicio y la ruta de cada servicio coinciden con la información de la web',()=>{
 const read=path=>readFileSync(resolve(root,path),'utf8');
 const graph=html=>JSON.parse(html.match(/<script type="application\/ld\+json">([^<]+)<\/script>/)[1])['@graph'];
 const business=graph(read('index.html')).find(x=>x.hasOfferCatalog);
 const contact=read('contacto.html');
 assert.match(contact,/id="zona"/);
 assert.equal(business.areaServed,'Tarragona y alrededores');
 assert.match(contact,/Trabajo en Tarragona y alrededores/);
 for(const file of [...pages,'jj-approved-simple-prices.mjs']){
  assert.doesNotMatch(read(file),/\b30\s*(?:km|kil[oó]metros)\b/i,file);
 }
 assert.equal(graph(contact).find(x=>x['@id']===business['@id']).areaServed,business.areaServed);
 for(const path of [...services,shower]){
  const html=read(path);
  const data=graph(html);
  const service=data.find(x=>x['@type']==='Service');
  assert.equal(service.url,site+'/'+path);
  assert.equal(service.areaServed,business.areaServed);
  assert.ok(business.hasOfferCatalog.itemListElement.some(x=>x.itemOffered['@id']===service['@id']));
  assert.ok(html.includes('href="contacto.html#zona"'));
  const route=data.find(x=>x['@type']==='BreadcrumbList');
  assert.equal(data.find(x=>x['@type']==='WebPage').breadcrumb['@id'],route['@id']);
  const steps=route.itemListElement;
  assert.equal(steps[0].item,site+'/');
  assert.equal(steps.at(-1).item,service.url);
  const nav=html.match(/<nav class="ruta".*?<\/nav>/)[0];
  steps.forEach((step,i)=>{
   assert.equal(step.position,i+1);
   assert.ok(nav.includes(step.name),path);
  });
  const related=html.match(/<nav [^>]*aria-label="Otros servicios">([\s\S]*?)<\/nav>/)[1];
  assert.ok(!related.includes('href="'+path+'"'),path);
 }
});

test('se puede llegar a la guía de ducha y abrir el presupuesto de baño',()=>{
 for(const path of ['index.html','reformas-banos-tarragona.html','fontanero-tarragona.html']){
  assert.ok(readFileSync(resolve(root,path),'utf8').includes('href="'+shower+'"'),path);
 }
 const html=readFileSync(resolve(root,shower),'utf8');
 assert.equal(html.split('href="asistente.html#reformas-banos"').length-1,2);
 assert.match(html,/href="https:\/\/wa\.me\/34614064358\?/);
});
