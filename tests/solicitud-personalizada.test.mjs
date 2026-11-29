import test from 'node:test';
import assert from 'node:assert/strict';
import {personalRequestLinks as links} from '../jj-personal-request.mjs';
const valid={summary:'Cambiar grifo',name:'Cliente de prueba',email:'test@example.com',consent:true};
test('correo y WhatsApp preparados sin envío',()=>{const r=links(valid);assert.equal(r.ok,true);assert.equal(new URL(r.whatsapp).searchParams.get('text').includes('Cliente de prueba'),true);assert.match(r.mail,/^mailto:home.repair.jj30@gmail.com\?/);});
test('teléfono sin correo',()=>assert.equal(links({...valid,email:'',phone:'+34 600 000 000'}).ok,true));
test('sin autorización ni contacto válido no se generan enlaces',()=>{for(const patch of [{consent:false},{name:' '},{email:'',phone:''},{email:'incorrecto'},{phone:'abc'},{summary:''}]){const r=links({...valid,...patch});assert.equal(r.ok,false);assert.equal(r.mail,undefined);}});

test('referencia estable y válida para importar sin duplicar',()=>{const id='test_request_1234567890123456';const r=links({...valid,requestId:id});assert.equal(r.ok,true);assert.match(new URL(r.whatsapp).searchParams.get('text'),new RegExp('Referencia JJ: '+id));assert.equal(links({...valid,requestId:'bad'}).ok,false);assert.equal(links({...valid,phone:'123456'}).ok,false);});
