// Pruebas de la experiencia del cliente en navegador real.
// Ejecutar desde la raíz: node jj-browser-e2e.mjs (con servidor local en :8765).
import assert from 'node:assert/strict';
import {chromium} from 'playwright';

const base=process.env.JJ_PREVIEW_URL || 'http://127.0.0.1:8765/jj-preview.html';
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true});
const errors=[];
page.on('pageerror',error=>errors.push(error.message));
try {
  await page.goto(base,{waitUntil:'networkidle'});
  assert.match(await page.title(),/Asistente de presupuestos/);
  assert.equal(await page.getByRole('heading',{name:'1. Selecciona los trabajos'}).count(),1);

  // Dos partidas distintas deben conservarse al cambiar el filtro.
  await page.getByRole('button',{name:'Fontanería',exact:true}).click();
  await page.getByRole('checkbox',{name:'Grifería'}).check();
  await page.getByRole('button',{name:'Pintura y pladur'}).click();
  await page.getByRole('checkbox',{name:'Pintar paredes'}).check();
  await page.getByRole('button',{name:'Todos',exact:true}).click();
  assert.equal(await page.getByRole('checkbox',{name:'Grifería'}).isChecked(),true);
  assert.equal(await page.getByRole('checkbox',{name:'Pintar paredes'}).isChecked(),true);

  await page.locator('#details').fill('Pintar 12 m² de pared y sustituir un grifo');
  await page.locator('#surface').selectOption('Buen estado aparente');
  await page.locator('#town').fill('Tarragona');
  await page.locator('#ack').check();
  await page.getByRole('button',{name:'Preparar mi solicitud'}).click();

  await page.locator('#result').waitFor({state:'visible'});
  const summary=await page.locator('#out').innerText();
  assert.match(summary,/Grifería/);
  assert.match(summary,/Pintar paredes/);
  assert.match(summary,/Tarragona/);
  assert.match(summary,/pendientes de valoración técnica/);
  const email=await page.locator('#mail').getAttribute('href');
  const wa=await page.locator('#wa').getAttribute('href');
  assert.match(email,/^mailto:/);
  assert.match(wa,/^https:\/\/wa\.me\//);
  assert.ok(decodeURIComponent(email).includes('Pintar paredes'));
  assert.ok(decodeURIComponent(wa).includes('Grifería'));

  // Cálculo condicionado: solo m² reales para superficies en buen estado.
  const paint=page.locator('#marketList article').filter({hasText:'Pintura interior'});
  await paint.locator('input[type="number"]').fill('12');
  assert.match(await paint.innerText(),/72\.00–144\.00 €/);

  // Al cambiar estado a humedad, debe desaparecer la cifra calculada.
  await page.getByRole('button',{name:'Modificar solicitud'}).click();
  await page.locator('#surface').selectOption('Humedad o moho');
  await page.getByRole('button',{name:'Preparar mi solicitud'}).click();
  await page.locator('#result').waitFor({state:'visible'});
  assert.match(await page.locator('#out').innerText(),/Requiere visita técnica/);
  assert.doesNotMatch(await page.locator('#marketList').innerText(),/72\.00–144\.00 €/);
  assert.match(await page.locator('#marketList').innerText(),/revisión técnica/i);
  // Precio propio solo con alcance y zona confirmados.
  await page.getByRole('button',{name:'Modificar solicitud'}).click();
  await page.locator('#surface').selectOption('Buen estado aparente');
  await page.locator('#localArea').check();
  await page.getByRole('button',{name:'Fontanería',exact:true}).click();
  // El trabajo de grifería ya sigue seleccionado de las pruebas anteriores.
  await page.getByRole('checkbox',{name:/Confirmo que es cambiar UN grifo/}).check();
  await page.getByRole('button',{name:'Preparar mi solicitud'}).click();
  await page.locator('#result').waitFor({state:'visible'});
  assert.match(await page.locator('#approvedList').innerText(),/55–75 € SIN IVA/);
  assert.match(await page.locator('#out').innerText(),/55–75 € SIN IVA/);
  await page.getByRole('button',{name:'Modificar solicitud'}).click();
  await page.locator('#extraWork').check();
  await page.getByRole('button',{name:'Preparar mi solicitud'}).click();
  assert.doesNotMatch(await page.locator('#approvedList').innerText(),/55–75 € SIN IVA/);
  assert.match(await page.locator('#approvedList').innerText(),/valoración individual/);
    assert.deepEqual(errors,[]);
  console.log('OK — E2E móvil: categorías, envío, medidas, precio condicionado y humedad.');
} finally {
  await browser.close();
}
