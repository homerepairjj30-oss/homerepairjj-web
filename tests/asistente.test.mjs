import test from 'node:test';
import assert from 'node:assert/strict';
import {approvedSimpleQuote,approvedSimpleJobs,simulateApprovedVAT} from '../jj-approved-simple-prices.mjs';
import {referenceQuote} from '../jj-public-reference-quote.mjs';
import {estimate} from '../jj-estimate.mjs';
const ok={surface:'Buen estado aparente',scopeConfirmed:true,localAreaConfirmed:true};
for(const row of approvedSimpleJobs){test(row.job+' precio autorizado y límites',()=>{const q=approvedSimpleQuote(row.job,ok);assert.equal(q.status,'orientative_range');assert.equal(q.price.min,row.min);assert.equal(q.price.max,row.max);assert.equal(q.price.vatIncluded,false);for(const change of [{extraWork:true},{scopeConfirmed:false},{localAreaConfirmed:false},{surface:'Humedad o moho'}])assert.equal(approvedSimpleQuote(row.job,{...ok,...change}).price,null);});}
test('sin tarifa aprobada no hay importe',()=>{assert.equal(approvedSimpleQuote('Otro',ok).price,null);assert.equal(estimate([{id:'Otro',quantity:1}],{version:'test',rates:[]},21).total,null);});
test('superficies medidas y alcance',()=>{const p={surface:'Buen estado aparente'};assert.equal(referenceQuote('Pintar paredes',{...p,quantity:12.5}).price.min,75);for(const quantity of [0,-1,501,1.234,null])assert.equal(referenceQuote('Pintar paredes',{...p,quantity}).price,null);assert.equal(referenceQuote('Pintar paredes',{...p,quantity:10,ownMaterials:true}).price,null);});

test('simulación fiscal de rangos autorizados sin determinar IVA aplicable',()=>{
 const q=approvedSimpleQuote('Grifería',ok);
 assert.deepEqual(simulateApprovedVAT(q.price,21),{vat:21,min:{base:5500,tax:1155,total:6655},max:{base:7500,tax:1575,total:9075}});
 assert.equal(simulateApprovedVAT(q.price,10).min.total,6050);
 assert.equal(simulateApprovedVAT(q.price,0),null);
 assert.equal(simulateApprovedVAT(null,21),null);
});

test('enchufe local: tarifa actualizada y duración sin desplazamiento',()=>{
 const q=approvedSimpleQuote('Enchufes',ok);
 assert.equal(q.price.min,35);assert.equal(q.price.max,45);
 assert.equal(q.duration,'15–30 minutos');assert.match(q.includes,/desplazamiento habitual incluido/);
 assert.equal(simulateApprovedVAT(q.price,21).min.total,4235);
 assert.equal(simulateApprovedVAT(q.price,21).max.total,5445);
 assert.equal(approvedSimpleQuote('Grifería',ok).duration,'30–60 minutos');
 assert.equal(approvedSimpleQuote('Fugas',ok).duration,'1–2 horas');
 assert.equal(approvedSimpleQuote('Enchufes',{...ok,extraWork:true}).duration,undefined);
});
