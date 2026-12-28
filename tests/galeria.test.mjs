import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,statSync} from 'node:fs';
import {valida} from '../galeria-jj.mjs';
import {trabajos} from '../trabajos-jj.mjs';

test('la galería admite solo fotos locales descritas y servicios válidos',()=>{
 const t={titulo:'Prueba',descripcion:'Prueba local',servicio:'fontanero',despues:'trabajos/resultado.webp',altDespues:'Resultado'};
 assert.ok(valida(t));
 assert.ok(valida({...t,antes:'trabajos/inicio.jpg',altAntes:'Inicio'}));
 for(const cambio of [{servicio:'constructor'},{despues:'https://example.org/a.jpg'},{antes:t.despues,altAntes:'Inicio'},{antes:'trabajos/inicio.jpg'},{altDespues:''},{despues:'trabajos/../foto.jpg'}]){
  assert.equal(valida({...t,...cambio}),false);
 }
});
test('cada obra publicada tiene sus archivos y enlaza al servicio correcto',()=>{
 const html=readFileSync(new URL('../asistente.html',import.meta.url),'utf8');
 for(const t of trabajos){
  assert.ok(valida(t));
  assert.ok(html.includes('id="'+t.servicio+'"'));
  for(const src of [t.antes,t.despues].filter(Boolean)){
   assert.ok(statSync(new URL('../'+src,import.meta.url)).size>0);
  }
 }
});
