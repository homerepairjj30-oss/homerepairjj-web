import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {marketReferences,referencesFor} from './jj-market-references.mjs';

test('mercado: rangos válidos, referencias y alcance explícito',()=>{
 assert.ok(marketReferences.length>=5);
 for(const r of marketReferences){
  assert.equal(typeof r.job,'string');
  assert.ok(r.min>0 && r.max>=r.min);
  assert.ok(r.unit && r.scope && r.includes && r.date);
  assert.match(r.url,/^https:\/\//);
 }
});

test('mostrar solo trabajos solicitados, sin sumar servicios heterogéneos',()=>{
 const found=referencesFor(['Enchufes','Colocar suelo','No disponible']);
 assert.deepEqual(found.map(x=>x.job),['Enchufes','Colocar suelo']);
 assert.equal(referencesFor(['sin tarifa']).length,0);
 assert.deepEqual(referencesFor(null),[]);
});

test('maqueta diferencia precios publicados de la cotización de JJ',()=>{
 const html=readFileSync(new URL('./jj-preview.html',import.meta.url),'utf8');
 assert.match(html,/import \{referencesFor\}/);
 assert.match(html,/id="marketSection"/);
 assert.match(html,/No son tarifas de Home Repair JJ/);
 assert.match(html,/No se suman automáticamente/);
 assert.match(html,/rates:\[\]/);
 assert.match(html,/ref\.includes/);
 assert.match(html,/ref\.sourceName/);
 assert.doesNotMatch(html,/reduce\([^)]*r\.min/);
});
