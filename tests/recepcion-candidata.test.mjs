import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {automaticDelivery} from '../jj-auto-config.mjs';
test('candidato deshabilitado y sin secretos',()=>{assert.equal(automaticDelivery.enabled,false);assert.equal(automaticDelivery.endpoint,'');assert.equal(automaticDelivery.sitekey,'');});
test('avisos y alternativas presentes',()=>{const h=readFileSync(new URL('../asistente.html',import.meta.url),'utf8');assert.match(h,/id="automaticSend" hidden/);assert.match(h,/Preparar WhatsApp/);assert.match(h,/Preparar correo/);assert.match(h,/Cloudflare Turnstile/);const p=readFileSync(new URL('../privacidad.html',import.meta.url),'utf8');assert.match(p,/Google Firebase/);assert.match(p,/Cloudflare Workers/);});
