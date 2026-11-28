# PUNTO DE RECUPERACIÓN — Asistente web Home Repair JJ (28/11/2026)

## Dónde está el trabajo y qué NO hay que perder

- Repositorio GitHub: `homerepairjj30-oss/homerepairjj-web`.
- **Rama de desarrollo:** `jj-asistente-preview`. NO fusionar por error en `main` ni alterar la web pública `https://homerepairjj.es/` sin autorización y revisión.
- Página de pruebas: `jj-preview.html`. Para probarla debe servirse desde un entorno web compatible con módulos JS; ver el HTML en GitHub no equivale a ejecutarlo.
- Este documento es el índice para recuperar el proceso tras cambiar de conversación o interrumpirse una sesión.

## Avances confirmados en el código de la rama

1. El asistente permite seleccionar **varios trabajos de categorías diferentes**, indicar detalles, medidas, localidad, aporte de materiales, escombros y estado de la instalación o superficie.
2. Incluye aviso de presupuesto orientativo/no vinculante, información de privacidad, confirmación del usuario y apertura de una solicitud preparada por WhatsApp o correo **sin envío automático**. No almacena el formulario en un backend.
3. Referencias externas de mercado: `jj-market-references.mjs` y sus pruebas. Son **fuentes externas**, con alcance e IVA/materiales heterogéneos; NO son tarifas de la empresa, no se suman automáticamente, no se trasladan a la app privada.
4. `jj-public-reference-quote.mjs`: calcula *únicamente* rangos ilustrativos proporcionales para superficies reales en m² (pintura y laminado), cuando el estado declarado permite estimación. Bloquea medidas ausentes/incorrectas, humedad, grietas, desniveles o alcance no comparable. Los trabajos por intervención solo enseñan su referencia, sin multiplicaciones automáticas.
5. Pruebas: `jj-public-reference-quote.test.mjs`, `jj-market-references.test.mjs`, `jj-preview.smoke.test.mjs` y otras `jj-*.test.mjs`. Workflow `.github/workflows/jj-web-preview-tests.yml` prepara comprobación automática en la rama, **sin despliegue de producción**.
6. `jj-estimate.mjs`, `jj-catalog-adapter.mjs` y `jj-flutter-rate-bridge.mjs` solo calculan tarifas aprobadas. Actualmente `jj-preview.html` usa `catalog={version:'pending-verification',rates:[]}`: **NO hay catálogo comercial público aprobado ni presupuesto automático de venta**.
7. Para tarifas justas de José existe por separado el cálculo **privado**, en el repo `homerepairjj30-oss/homerepairjj-app`: `herramientas/precio_justo_jj.mjs`, tests y `documentacion/REGLAS_PRECIO_JUSTO_INTERNO_JJ_2026-11-28.md`. Tiene en cuenta horas, material, ayudante, traslado, otros gastos e imprevistos; nunca incluir costes privados y márgenes en la web pública.

## Verificación GitHub realizada antes de este punto

Se consultó GitHub y se confirmaron estos blobs en `jj-asistente-preview`:
- `jj-preview.html`: `4c87ede25a419415683320a13c132f2111209837`
- `jj-public-reference-quote.mjs`: `83190ceea528493f6148dd1b2560df959db04679`
- `jj-public-reference-quote.test.mjs`: `a33c4c37206f60b5679a2b6eb39b77dc586396d8`
- `jj-market-references.mjs`: `141a7e033a3688e4a86e34a54ad8f107c9f1d6fc`
- `.github/workflows/jj-web-preview-tests.yml`: `d3d3b2b4e1c0960f0bd862ca2ec639b7010121ad`

Los SHA de blob son una referencia de recuperación histórica; pueden cambiar después con nuevas mejoras. **No significan que se haya validado en navegador o desplegado la web.**

## Decisiones comerciales del propietario

- Quiere **precios moderados y competitivos en Tarragona**, similares a los de mercado, sin cifras abusivas y sin trabajar a pérdidas.
- Punto de partida de estudio **30 €/hora sin IVA**, ajustado por horas reales, materiales, desplazamiento, ayudante, gastos e imprevistos; es referencia interna, no tarifa pública autorizada automáticamente.
- Antes de cotizar, identificar materiales incluidos/excluidos, mediciones exactas, estado previo y tipo de IVA aplicable. La referencia externa de 6–12 €/m² de pintura no justifica cobrarla en una vivienda con moho sin inspección.
- Cliente debe elegir **correo o WhatsApp**; evitar dar por enviadas solicitudes que solo se han preparado.
- Web pública y aplicación privada son dos proyectos independientes.

## Qué falta antes de decir «terminado»

1. Comprobar resultado **real** de los tests de Node/GitHub Actions; corregir cualquier error, sin dar por aprobado solo porque el código exista.
2. Probar la página en un navegador móvil/tablet: categorías, formulario, estado problemático, mediciones, correo, WhatsApp, privacidad, accesibilidad y ausencia de pérdida de datos al cambiar de categoría.
3. Revisar veracidad y vigencia de las referencias externas y sus condiciones de IVA/materiales.
4. Acordar y **aprobar expresamente** una tabla comercial PUBLICABLE por trabajo concreto, unidad, duración, mínimo y materiales, con rangos apropiados. Solo entonces ofrecer al cliente precio estimado propio de Home Repair JJ.
5. Integrar con la web principal y autorizar el despliegue después de revisión; hasta entonces no tocar `main`.
6. La app Android sigue en otro repositorio, con el avatar humano 3D y la intro pendientes de validación visual. No confundir que la web avance con que la APK esté terminada.

## Cómo continuar sin empezar desde cero

Abrir el repo y rama anteriores; inspeccionar los archivos listados, ejecutar `node --test jj-*.test.mjs` en un clon de esa rama, solucionar problemas que aparezcan, probar `jj-preview.html` servido desde un servidor web local (no `file://`), y preparar la tabla de precios para aprobación. **Mantener `main` y los respaldos de Android intactos**.
