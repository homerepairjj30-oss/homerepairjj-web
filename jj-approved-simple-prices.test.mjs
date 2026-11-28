import test from 'node:test';
import assert from 'node:assert/strict';
import {approvedSimpleJobs,approvedSimpleQuote} from './jj-approved-simple-prices.mjs';

const opt={surface:'Buen estado aparente',scopeConfirmed:true,localAreaConfirmed:true};
test('solo las tres partidas expresamente aprobadas tienen rango sin IVA',()=>{
 assert.deepEqual(approvedSimpleJobs.map(x=>[x.job,x.min,x.max]),[
  ['Grifería',55,75],['Fugas',75,110],['Enchufes',50,65]]);
 for(const t of approvedSimpleJobs){
  const q=approvedSimpleQuote(t.job,opt);
  assert.equal(q.status,'orientative_range');
  assert.equal(q.price.vatIncluded,false);
  assert.equal(q.price.materialsIncluded,false);
 }
 assert.equal(approvedSimpleQuote('Reforma completa',opt).status,'not_approved');
});
test('no ofrece precio sin confirmar servicio simple y área',()=>{
 assert.equal(approvedSimpleQuote('Enchufes',{...opt,scopeConfirmed:false}).status,'requires_scope');
 assert.equal(approvedSimpleQuote('Enchufes',{...opt,localAreaConfirmed:false}).status,'requires_location');
 assert.equal(approvedSimpleQuote('Enchufes',{...opt,surface:null}).status,'requires_state');
});
test('humedad, daño o obra adicional obliga a visita',()=>{
 for(const surface of ['Humedad o moho','Grietas o desconchados','Desniveles o irregularidades','No lo sé'])
   assert.equal(approvedSimpleQuote('Grifería',{...opt,surface}).price,null);
 assert.equal(approvedSimpleQuote('Fugas',{...opt,extraWork:true}).status,'requires_visit');
});
