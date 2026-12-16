# Estadísticas de la web Home Repair JJ — preparación segura

**Estado: NO ACTIVADAS.** La configuración `jj-web-analytics-config.mjs` conserva `enabled:false` y `endpoint:''`. El sitio no manda eventos de medición ni necesita un aviso de cookies analíticas en este estado.

## Qué está implementado

- Interfaz de consentimiento **solo cuando se habilite un receptor auténtico**. Opciones permitir, rechazar y cambiar preferencias. Se almacena únicamente la preferencia y, si hay permiso, un identificador aleatorio de la sesión en ese navegador.
- Eventos acotados, sin nombre, teléfono, correo, dirección, descripción ni importes:
  - `page_view`: carga de página.
  - `jj_open`: entrada al asistente JJ.
  - `category_interest`: pulsación de una categoría de trabajos permitida.
  - `quote_preview`: valoración preparada para revisión.
  - `contact_open`: pulsación para preparar correo o WhatsApp. **No** supone que el mensaje se haya enviado.
- El servidor debe contestar con `{received:true,eventId:<mismo identificador>}` para considerar aceptado el evento; una respuesta 200 por sí sola no acredita recepción.
- Contrato alineado con el prototipo **privado** de `homerepairjj-app/herramientas/jj-web-analytics.mjs`. No se considera evidencia de que ese prototipo esté en producción.

## Pasos obligatorios antes de activar

1. Confirmar con el propietario si ya hay estadísticas de Cloudflare/GA4 en configuración externa, para evitar duplicados.
2. Desplegar y revisar un receptor real con HTTPS, CORS limitado a `https://homerepairjj.es`, límite de peticiones, protección antispam, deduplicación, control de retención y datos agregados; nunca registrar los ID de sesiones junto con formularios identificativos. No exponer claves ni credenciales al navegador.
3. Revisar la política de privacidad/cookies con el proveedor concreto, el plazo real de conservación y la forma de retirar consentimiento; verificar el cumplimiento normativo aplicable antes de cualquier rastreo.
4. Probar desde móvil y ordenador con consentimientos **rechazado**, **aceptado** y **revocado**, y con red sin conexión. Confirmar que no hay peticiones antes de aceptar ni después de revocar.
5. Verificar los conteos de visitas y eventos en el receptor. No confundir sesiones, clics de Google, solicitudes verdaderamente registradas ni mensajes preparados.
6. Solo entonces indicar `enabled:true` y configurar un `endpoint` verificado que termine exactamente en `/v1/analytics`. Probar la publicación real en homerepairjj.es y preparar un procedimiento de reversión.

## Datos que NO entrega el sistema actual

La web estática no puede, por sí sola, saber cuántas personas únicas visitan el sitio, cuántos clientes reales hacen un encargo ni si el usuario ha enviado el correo/WhatsApp que abrió. El seguimiento de solicitudes requiere el receptor privado, pruebas con datos ficticios y confirmación de persistencia. Los avisos automáticos al propietario dependen, por separado, de Firebase/Cloudflare y del dispositivo registrado.

**No activar recepción automática de solicitudes ni estadísticas sin terminar la validación real y la información de privacidad.**
