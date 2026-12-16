# Home Repair JJ — cierre de la web pública (16/12/2026)

## Alcance del sitio que puede publicarse sin depender de la APK

- Portada con servicios, identidad original, enlaces a Instagram y acceso visible a «Pedir presupuesto con JJ».
- Asistente JJ para preparar valoraciones orientativas; solo muestra tarifas expresamente aprobadas, no emite una factura ni promete presupuesto definitivo.
- Contacto directo por teléfono, correo y WhatsApp en la portada y en Contacto.
- Los enlaces de WhatsApp y correo preparan/abren la aplicación correspondiente. La persona **debe confirmar Enviar**; nunca se presenta la apertura del enlace como solicitud recibida.
- Páginas de aviso legal, privacidad, cookies y accesibilidad.
- Estadísticas opcionales con consentimiento, pero **apagadas** mientras no exista receptor HTTPS verificado.
- Recepción automática opcional, pero **apagada** hasta comprobar la cadena Cloudflare → Firestore → bandeja privada → notificaciones Android.

## Verificaciones

1. Ejecutar `Verificar asistente web` sobre el commit publicado: cálculos, consentimiento, seguridad y configuración apagada.
2. Ejecutar `Verificar web en navegador`: portada y Contacto, WhatsApp, correo, llamada, JJ y controles de formulario en vista móvil y ordenador.
3. Confirmar `pages build and deployment` y la entrega del dominio `https://homerepairjj.es/` detrás de Cloudflare.
4. Si el dominio muestra una versión anterior, no dar el despliegue por terminado hasta comprobar caché/Cloudflare. No cambiar DNS o dominio por suposiciones.
5. Conservar la rama `respaldo-web-estable-20261216` como respaldo anterior (no se modifica).

## Funciones pendientes por dependencia externa

Estas funciones **no están activas** y no deben describirse como terminadas:

- Envío automático de los datos de clientes mediante el Worker público y Firebase. Requiere prueba real con identidad de recepción separada, Turnstile, límites de abuso, permisos y comprobación del registro, con datos ficticios.
- Notificaciones FCM al teléfono del titular: validar autorización, dispositivo, reintentos, baja y recepción efectiva.
- Métricas de visitas/uso y resumen semanal: verificar configuración externa Cloudflare/GA4, consentimiento cuando corresponda, receptor, retención y datos agregados antes de activar. Una apertura de WhatsApp no es una consulta enviada.
- Integración de la bandeja web con una APK final comprobada; actualmente es un trabajo independiente de la web pública.

**Criterio de aceptación:** la web de contacto manual puede estar lista para uso público si pasan las pruebas y el dominio sirve el commit esperado. No puede afirmarse que todo el proyecto web–app está al 100 % hasta completar las dependencias externas.
