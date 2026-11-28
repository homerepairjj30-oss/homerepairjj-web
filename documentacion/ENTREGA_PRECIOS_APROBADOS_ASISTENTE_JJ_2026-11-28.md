# ENTREGABLE WEB — tres servicios aprobados (28/11/2026)

## Aprobación del propietario
José confirmó el 28/11/2026 los rangos propuestos para los tres servicios sencillos de Home Repair JJ:
- **Cambiar un grifo accesible:** 55–75 € **sin IVA**, grifo y materiales aparte.
- **Reparar una fuga visible sencilla:** 75–110 € **sin IVA**, materiales aparte.
- **Sustituir un enchufe existente con visita:** 50–65 € **sin IVA**, mecanismo y materiales aparte.

Son precios de orientación para una única intervención normal, no un contrato ni un compromiso automático de precio. No reutilizar estos rangos para obras complejas o múltiples actuaciones sin visita o revisión. Tampoco publicar costes, gastos, márgenes ni el archivo de la aplicación privada.

## Qué se ha implementado
- `jj-approved-simple-prices.mjs`: tres servicios acotados, su descripción y exclusiones. `approvedSimpleQuote` exige zona ordinaria de Tarragona/alrededores (aproximadamente 30 km), estado conocido y confirmación expresa del **alcance simple y exacto**; bloquea daños, averías ocultas y trabajo adicional.
- `jj-preview.html`: casillas visibles de confirmación por servicio, zona y trabajos adicionales; sección **Orientación Home Repair JJ** separada de `Referencias de mercado publicadas`. Si la valoración está bloqueada, muestra el motivo en vez de precios propios. El resumen preparado para correo y WhatsApp incluye cada rango condicionado y sus exclusiones.
- `jj-approved-simple-prices.test.mjs`: pruebas de aprobación, zona, alcance y bloqueo de daños.
- `jj-browser-e2e.mjs`: prueba móvil ampliada para verificar que aparece rango de grifería al confirmar alcance/zona y desaparece si se marca trabajo adicional.

## Importes e impuestos
Los tres rangos se expresan explícitamente **SIN IVA**. No se aplica automáticamente un tipo reducido, porque depende de las circunstancias legales de cada obra. Materiales/repuestos y desplazamientos fuera del área o condiciones ordinarias pueden incrementar el precio tras confirmación.

## Estado de publicación
**En rama `jj-asistente-preview`, NO en la web pública `main`.** La página de pruebas se abre sirviendo el repositorio con un servidor que admita módulos ES, no visualizando GitHub como texto ni usando `file://`. Antes de anunciarla como publicada se requiere última prueba E2E, revisar estética y privacidad/contacto en dominio real, preparar integración visible en página principal y recibir consentimiento para despliegue.

## Punto de recuperación
Repositorio `homerepairjj30-oss/homerepairjj-web`, rama `jj-asistente-preview`. Archivos clave `jj-preview.html`, `jj-approved-simple-prices.mjs`, `jj-approved-simple-prices.test.mjs`, `jj-browser-e2e.mjs`. La fuente completa de la app Android y sus experimentos 3D siguen en el repo separado `homerepairjj30-oss/homerepairjj-app` y respaldos correspondientes. No rehacer trabajo ni reiniciar la app.
