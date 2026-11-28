import test from 'node:test';
import assert from 'node:assert/strict';
import {referenceQuote} from './jj-public-reference-quote.mjs';
import {readFileSync} from 'node:fs';

test('pintura 12 m² realmente pintados: rango proporcional sin confundir con vivienda',()=>{
  const r=referenceQuote('Pintar paredes',{quantity:12,surface:'Buen estado aparente'});
  assert.equal(r.status,'market_reference_only');
  assert.deepEqual([r.price.min,r.price.max,r.price.quantity],[72,144,12]);
});

test('laminado 20 m² medidos: referencia solo mano de obra sin mezclar IVA',()=>{
  const r=referenceQuote('Colocar suelo',{quantity:20,surface:'Buen estado aparente'});
  assert.equal(r.status,'market_reference_only');
  assert.deepEqual([r.price.min,r.price.max],[160,280]);
  assert.match(r.includes,/IVA del 21 % incluido/);
});

test('sin medidas reales no inventa superficie ni coste',()=>{
  for(const q of [null,0,-1,501,Number.NaN,Number.POSITIVE_INFINITY,1.234]){
    assert.equal(referenceQuote('Pintar paredes',{quantity:q,surface:'Buen estado aparente'}).status,'requires_quantity');
  }
});

test('humedad o desperfectos impiden derivar cifra incluso con metros',()=>{
  for(const state of ['Humedad o moho','Grietas o desconchados','Desniveles o irregularidades','No lo sé']){
    const r=referenceQuote('Colocar suelo',{quantity:24,surface:state});
    assert.equal(r.status,'requires_visit');
    assert.equal(r.price,null);
  }
});

test('pintura con material del cliente no se compara con referencia que incluye materiales',()=>{
  assert.equal(referenceQuote('Pintar paredes',{quantity:20,surface:'Buen estado aparente',ownMaterials:true}).status,'scope_mismatch');
});

test('evita multiplicar intervenciones por un número arbitrario',()=>{
  assert.equal(referenceQuote('Fugas',{quantity:3,surface:'Buen estado aparente'}).status,'requires_visit');
  const r=referenceQuote('Fugas',{quantity:1,surface:'Buen estado aparente'});
  assert.equal(r.status,'market_reference_only');
  assert.deepEqual([r.price.min,r.price.max],[80,180]);
});

test('sin estado declarado o sin referencia no da cifra',()=>{
  assert.equal(referenceQuote('Grifería',{surface:null}).status,'requires_state');
  assert.equal(referenceQuote('Trabajo desconocido',{surface:'Buen estado aparente'}).status,'no_reference');
});

test('la web conserva precios privados bloqueados y muestra el control real por m²',()=>{
  const html=readFileSync(new URL('./jj-preview.html',import.meta.url),'utf8');
  assert.match(html,/import \{referenceQuote\}/);
  assert.match(html,/rates:\[\]/);
  assert.match(html,/input\.type='number'/);
  assert.match(html,/referenceQuote\(ref\.job/);
  assert.match(html,/NO es presupuesto cerrado/);
  assert.doesNotMatch(html,/localStorage|sessionStorage/);
});

test('la interfaz no muestra un precio de mercado fijo si debe bloquear la valoración',()=>{
  const html=readFileSync(new URL('./jj-preview.html',import.meta.url),'utf8');
  assert.match(html,/price\.textContent='Referencia de mercado condicionada al estado de la obra\.'/);
  assert.doesNotMatch(html,/price\.textContent='Referencia publicada: '/);
  assert.match(html,/q\.status==='market_reference_only'/);
});
