import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const html=readFileSync(new URL('./jj-preview.html',import.meta.url),'utf8');

test('el asistente no expone tarifas sin autorizar',()=>{
 assert.match(html,/rates:\[\]/);
 assert.match(html,/pending-verification/);
 assert.match(html,/jj-estimate\.mjs/);
 assert.match(html,/pendientes de valoración técnica/);
});

test('permite trabajos de varias categorías sin reiniciar seleccionados',()=>{
 assert.match(html,/const selected=new Set\(\)/);
 assert.match(html,/selected\.add\(name\)/);
 assert.match(html,/selected\.delete\(name\)/);
 assert.match(html,/const allJobs=/);
});

test('recoge medidas, estado e información mínima de obra',()=>{
 for (const key of ['id="details"','id="surface"','id="town"','id="own"','id="waste"']) {
  assert.ok(html.includes(key),key);
 }
 assert.match(html,/Humedad o moho/);
 assert.match(html,/Requiere visita técnica/);
});

test('ofrece envío explícito por correo y WhatsApp y privacidad',()=>{
 assert.match(html,/mailto:home\.repair\.jj30@gmail\.com/);
 assert.match(html,/https:\/\/wa\.me\/34614064358/);
 assert.match(html,/id="ack" required/);
 assert.match(html,/\.\/privacidad\.html/);
 assert.match(html,/No se envía automáticamente/);
 assert.doesNotMatch(html,/\bfetch\(/);
 assert.doesNotMatch(html,/localStorage|sessionStorage/);
});

test('no declara el presupuesto como definitivo',()=>{
 assert.match(html,/No constituye un presupuesto cerrado/);
 assert.match(html,/tarifas públicas expresamente aprobadas/);
});
