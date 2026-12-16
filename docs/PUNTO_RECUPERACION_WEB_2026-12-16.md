# Punto de recuperación — WEB Home Repair JJ — 16 de diciembre de 2026

**Este documento describe un estado verificado, no una activación de funciones pendientes.**

## Versiones guardadas en GitHub

| Elemento | Repositorio y referencia | Commit exacto |
| --- | --- | --- |
| Web pública | `homerepairjj30-oss/homerepairjj-web` — `respaldo-web-estable-20261216` | `36eff2f13d4d8c27f6e8f2b02b1ec94fc45cc8fa` |
| Código privado receptor / integración app | `homerepairjj30-oss/homerepairjj-app` — `respaldo-integracion-web-app-20261216` | `59872c79c01026d7d73b110645b76034989c40b2` |

## Respaldo adicional de cierre de la web pública — 16/12/2026

Con los accesos directos a presupuesto, WhatsApp, correo y teléfono ya publicados y las pruebas de despliegue y dominio correctas, se han fijado nuevos puntos de recuperación **sin alterar los originales**:

| Elemento | Rama de respaldo fijada | SHA inmutable |
| --- | --- | --- |
| Web pública, interfaz de contacto validada | `respaldo-web-publicada-contacto-20261216` | `143c799b43ea8451a6cf9d81ef784dbd012e5c4f` |
| Integración privada con eventos de aviso preparados | `respaldo-integracion-verificada-20261216` del repositorio `homerepairjj-app` | `c728c77413035300adedd68260711ec1670f415c` |

Verificaciones del commit público guardado (todas `success`):
- Asistente: https://github.com/homerepairjj30-oss/homerepairjj-web/actions/runs/49841462874
- Navegador móvil/escritorio: https://github.com/homerepairjj30-oss/homerepairjj-web/actions/runs/49841462949
- Publicación Pages: https://github.com/homerepairjj30-oss/homerepairjj-web/actions/runs/49841459343
- Auditoría del dominio `homerepairjj.es`: https://github.com/homerepairjj30-oss/homerepairjj-web/actions/runs/49841462944

La web posterior puede incorporar comprobaciones de integridad sin cambiar el respaldo fijado.
**Esta copia sigue residiendo en GitHub.** Para tener también una copia fuera de GitHub, descargar y custodiar un ZIP del repositorio desde el commit de respaldo.
El envío automático, las notificaciones FCM y las estadísticas no están activados ni probados en producción.

Las ramas de respaldo apuntan a commits **precisos**, distintos de las ramas de desarrollo que siguen avanzando. No modificarlas ni fusionar directamente en ellas. Los historiales Git y PR también conservan versiones anteriores. **No son una copia fuera de GitHub**; para una copia independiente, exportar un ZIP de la web y conservarlo fuera del proveedor.

## Pruebas que se han superado sobre la web guardada

- Unitarias/contrato del asistente: https://github.com/homerepairjj30-oss/homerepairjj-web/actions/runs/49807136490 — `success`.
- Navegación con Playwright en móvil simulado y escritorio: https://github.com/homerepairjj30-oss/homerepairjj-web/actions/runs/49807136403 — `success`.
- Publicación GitHub Pages: https://github.com/homerepairjj30-oss/homerepairjj-web/actions/runs/49807133576 — `success`.
- Contrato privado de integración app: https://github.com/homerepairjj30-oss/homerepairjj-app/actions/runs/49758057145 — `success`.

La publicación correcta en GitHub Pages no garantiza por sí sola el estado del dominio público detrás de Cloudflare.

## Qué hace la web actualmente

- Portada, servicios, enlace a JJ y página de contacto con entrada directa al asistente.
- Preparación de solicitudes de presupuesto orientativo, con tarifas aprobadas y advertencias del alcance.
- Apertura manual de WhatsApp o correo por el visitante; no implica que haya enviado el mensaje.
- Código de estadísticas consentidas (visitas a página, uso de JJ, categorías consultadas, valoraciones preparadas y contacto abierto) **desactivado** en `jj-web-analytics-config.mjs`: `enabled:false` y `endpoint:''`.
- Código de envío automático seguro **desactivado** en `jj-secure-delivery-config.mjs`: `enabled:false` y `endpoint:''`.

## Pendientes que impiden afirmar «100 %»

1. Confirmar el funcionamiento real del dominio `https://homerepairjj.es/` y las rutas del asistente a través de Cloudflare.
2. Comprobar si ya existe medición en Cloudflare/GA4 en configuración externa, para no duplicarla. Confirmar los plazos, el aviso y el consentimiento necesarios.
3. Probar receptor Cloudflare **real** con Turnstile, límites de abuso, credenciales Firebase separadas, reglas de acceso y recepción atómica, usando **solo datos ficticios**. Actualmente el receptor está cerrado al público.
4. Vincular la recepción al flujo privado y comprobar que el propietario recibe avisos sin duplicados. No activar el formulario público hasta verificar toda la cadena.
5. Validar informe semanal con eventos y solicitudes reales distinguidos, sin sumar clics a contactos confirmados.

## Cómo recuperar la web sin perder trabajo

- Localizar la rama `respaldo-web-estable-20261216` en GitHub. Revisar la diferencia frente a `main`; no sobrescribir la rama por error.
- Abrir una nueva rama desde el respaldo o revertir la PR defectuosa tras revisión. Ejecutar `Verificar asistente web` y `Verificar web en navegador` y comprobar el despliegue de Pages.
- Verificar manualmente el dominio, Contacto, JJ, enlaces de WhatsApp/correo y que las funciones desactivadas continúan cerradas.
- Para la parte privada, usar el respaldo separado de `homerepairjj-app`. Nunca exponer credenciales/UID privados ni datos personales en el repositorio público.
- Si no se sabe dónde se ha publicado una configuración ajena a GitHub (Cloudflare/Firebase), **no inferirla del repositorio**: esa configuración requiere una copia y revisión propia.

**No desplegar secretos, cambiar DNS, activar facturación o sustituir la app instalada al restaurar la web.**
