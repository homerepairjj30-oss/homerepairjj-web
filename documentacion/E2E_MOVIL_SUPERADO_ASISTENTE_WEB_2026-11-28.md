# Verificación REAL del asistente en navegador móvil — 28/11/2026

## Resultado
**SUPERADO:** GitHub Actions `Probar asistente web JJ en navegador móvil`, ejecución **46195753208**, con Playwright/Chromium en contenedor oficial. URL: https://github.com/homerepairjj30-oss/homerepairjj-web/actions/runs/46195753208

También están **superadas** las comprobaciones de cálculos y seguridad de tarifas: https://github.com/homerepairjj30-oss/homerepairjj-web/actions/runs/46195496272

## Qué prueba
- Abre `jj-preview.html` como página web servida localmente, emulando **pantalla móvil 390 × 844**.
- Selecciona una reparación de fontanería y pintura desde categorías distintas; comprueba que ambas selecciones sobreviven al cambio de categoría.
- Introduce descripción, medidas, estado y localidad, marca la aceptación del aviso y genera el resumen.
- Comprueba que el correo `mailto:` y el enlace de WhatsApp `wa.me` llevan el texto de solicitud preparado; no se realiza ningún envío real.
- Introduce **12 m² realmente medidos** de pared en buen estado y espera una **referencia de mercado 72–144 €** (no tarifa JJ).
- Cambia el estado a **humedad** y verifica que se pide valoración técnica y que ya no aparece la cifra orientativa anterior.
- Comprueba que la ejecución no arroja errores JavaScript durante el recorrido.

## Historial de incidencias
1. Primer intento en Ubuntu 26.04: Playwright 1.58.2 no podía instalar Chromium en ese runner. No era un fallo del asistente.
2. Solución: usar `mcr.microsoft.com/playwright:v1.58.2-noble` como contenedor GitHub Actions, con Chromium previamente instalado.
3. Nueva ejecución **46195753208**, verificada en estado `completed` con conclusión `success`.

## Lo que NO demuestra todavía
- No hay despliegue público ni uso con clientes reales.
- No se han verificado todas las combinaciones de móvil/tablet/navegadores ni accesibilidad completa.
- No hay tarifas de venta aprobadas de Home Repair JJ, solo referencias externas y estimación condicional. El catálogo público sigue vacío.
- Los enlaces de contacto fueron inspeccionados, pero no se envió ningún mensaje ni se comprobó la recepción real.
- No se aplicaron impuestos desconocidos ni se agregaron precios de servicios distintos.
- No se tocó `main` ni `homerepairjj.es`.

## Para retomar
Rama `jj-asistente-preview`, archivos `jj-preview.html`, `jj-browser-e2e.mjs`, `.github/workflows/jj-web-browser-e2e.yml`. Ejecutar `node --test jj-*.test.mjs` y revisar las dos ejecuciones enlazadas. Siguiente tarea: decidir tarifas y condiciones comerciales publicables; después una revisión final visual y autorización para despliegue.
