# Recuperación: apartados legales de la web, 28/11/2026

Prioridad del titular: conservar todos los cambios para retomarlos mañana.

## Respaldos verificados
- backup-main-antes-asistente-2026-11-28: commit 8efbafb57a482d4afc446a7f6beffaa9b549fad9
- backup-asistente-aprobado-2026-11-28: commit 0cf180e93a4c8964db847a19a92923f57bd406dd
- backup-main-antes-legales-2026-11-28: commit 9132278da3788d1f019b6f674b8095925d146d8e

## Cambios a main
- Restaurados cookies.html, accesibilidad.html y contacto.html desde el respaldo del asistente.
- Unificados los pies de aviso-legal.html y privacidad.html con cinco enlaces.
- En index.html, sustituidos enlaces legales data:text/html;base64 por rutas locales a cinco páginas. Enlaces al asistente intactos.
- En asistente.html, añadido el pie con Aviso legal, Privacidad, Cookies, Accesibilidad y Contacto.
- Actualizado sitemap.xml con siete rutas, incluido el asistente.
- Commit web final: 04087ee3eb50ae11eb3241941cd7b3a8ffde0e2d.

## Verificación
Se releyeron desde GitHub las siete páginas HTML de main. Las cinco páginas legales existen y muestran pie de navegación.
No hay enlaces relativos a destinos de archivos inexistentes entre esas siete páginas.
El workflow de GitHub Pages del último cambio es https://github.com/homerepairjj30-oss/homerepairjj-web/actions/runs/46196888537
No se pudo verificar con acceso independiente que el dominio homerepairjj.es sirva correctamente las nuevas páginas.

## Pendientes
- Confirmar éxito del despliegue y abrir las páginas desde un móvil real.
- Validar el contenido legal con asesoría, sobre todo la información del titular y los datos de contacto exigibles.
- Auditar si hay cookies de terceros: no declarar cumplimiento técnico de cookies sin esa revisión.
- Si falla la web, recuperar index.html desde backup-main-antes-legales-2026-11-28.
- No tocar el repositorio separado de la aplicación Android.