# Estadísticas propias de Home Repair JJ

La configuración de la web solo permite el envío tras la elección explícita de «Permitir». El ajuste «Preferencias de estadísticas» está al pie de portada, asistente, contacto, privacidad y cookies. Las dos páginas legales no registran eventos. Para probar el sitio sin sumar actividad, elegir «Rechazar» en el navegador de pruebas antes de navegar. No se puede detectar automáticamente si una visita es del titular.

## Qué mide el informe

- Vistas en portada, asistente y contacto. Una carga o una recarga con permiso genera una vista.
- Sesiones diarias de pestaña, con renovación al cambiar de día en Madrid. Una sesión no equivale a una persona.
- Sesiones que abren el asistente, seleccionan una categoría del listado permitido, calculan o abren un medio de contacto. Son indicadores independientes, no ventas ni mensajes confirmados.
- Informe privado de totales los lunes, de lunes a domingo. La primera semana solo cubrirá los días posteriores a la activación. Los clics de Search Console se presentan por separado.

## Verificación y mantenimiento

La prueba de navegador intercepta las peticiones desde el sitio local. Comprueba en móvil y escritorio el rechazo, el permiso, el cambio de preferencia desde otra pestaña y los fallos de red. La comprobación de producción del receptor usa un espacio de ensayo distinto. La ruta pública de medición no admite leer recuentos. La revisión de disponibilidad comprueba la configuración de destino y permite el apagado de emergencia.

Para suspender el envío, publicar la configuración desactivada con endpoint vacío, ajustar las pruebas de estado y verificar que no se generan peticiones nuevas. Mantener el servicio de solicitudes, la protección de formularios y las tareas de limpieza. No ejecutar flujos de mantenimiento del receptor de solicitudes para detener estadísticas. Para reactivar, volver a validar el consentimiento, la documentación, el destino y los conteos de prueba.
