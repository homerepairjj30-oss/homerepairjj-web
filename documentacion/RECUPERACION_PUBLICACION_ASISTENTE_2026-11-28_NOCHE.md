# RECUPERACIÓN TRAS PUBLICAR ASISTENTE JJ — 28/11/2026, noche

**Prioridad del propietario:** no perder el trabajo al dormir o al interrumpirse el chat. Este documento deja el punto exacto para continuar mañana. **No borrar las ramas de respaldo.**

## Copias inmutables anteriores a incorporación en la portada
Se crearon y verificaron antes de publicar los archivos:
- `backup-main-antes-asistente-2026-11-28` ⇒ commit `8efbafb57a482d4afc446a7f6beffaa9b549fad9`. Es **la web principal original** que José tenía antes del asistente.
- `backup-asistente-aprobado-2026-11-28` ⇒ commit `0cf180e93a4c8964db847a19a92923f57bd406dd`. Es **el asistente de desarrollo probado**, con precios aprobados, scripts, pruebas y documentación.
- `jj-asistente-preview` continúa como rama de desarrollo; no sustituirla ni borrarla.

## Publicación a la rama main, tras los respaldos
Los siguientes archivos fueron incorporados a `main` uno por uno:
- `jj-estimate.mjs`
- `jj-market-references.mjs`
- `jj-public-reference-quote.mjs`
- `jj-approved-simple-prices.mjs` (**solo tres rangos aprobados**: cambiar grifo 55–75 €, fuga visible 75–110 €, cambiar enchufe 50–65 €, en todos los casos sin IVA y materiales aparte)
- `privacidad.html`
- `aviso-legal.html`
- `asistente.html` (copia adaptada de `jj-preview.html`, con título final y enlace de vuelta a inicio).
- `index.html` conservando toda la página original y añadiendo **solo dos enlaces** a `asistente.html`: navegación principal y sección de contacto. Modificación guardada en commit `9132278da3788d1f019b6f674b8095925d146d8e`, blob final `ba3d4ba88637a1401d5c0fb416ed3537512b2ef8`.

## Qué se verificó
- Antes de publicar se confirmó que ambas ramas backup apuntaban a los SHA correctos.
- Se releyó GitHub tras incorporar los archivos: `main` apuntaba al commit `9132278...`; `index.html` incluía exactamente dos enlaces a `asistente.html`; los scripts de precios y la página del asistente existían en `main`.
- El recorrido móvil de desarrollo, antes de esta incorporación, ya había superado GitHub Actions: https://github.com/homerepairjj30-oss/homerepairjj-web/actions/runs/46196168163
- La rama `main` inició el workflow `pages build and deployment` para el commit `9132278...`: https://github.com/homerepairjj30-oss/homerepairjj-web/actions/runs/46196534544
- **Aún por confirmar el resultado final del despliegue y el dominio real**. La prueba directa de `https://homerepairjj.es/asistente.html` no pudo hacerse: herramienta web sin acceso y DNS no resolvió desde el contenedor. No confundir guardar en GitHub con comprobar el sitio visible a clientes.

## Próximas tareas y protocolo de incidencia
1. Comprobar conclusión `success` del workflow Pages 46196534544; si existe fallo, abrir logs y corregir sin borrar backups.
2. Abrir en móvil real `https://homerepairjj.es/` y `https://homerepairjj.es/asistente.html`. Verificar carga de JS, privacidad, textos, selección de categorías, tarifas condicionadas, correo y WhatsApp.
3. Si el dominio no resuelve o la web no refleja el cambio, diagnosticar DNS, dominio, GitHub Pages y caché por separado. **No atribuir automáticamente a un error del código**.
4. Si es necesario revertir la portada, restaurar el archivo `index.html` de `backup-main-antes-asistente-2026-11-28` sobre `main`. Las copias backup deben permanecer para recuperaciones adicionales.
5. Si faltan los scripts del asistente, copiarlos desde `backup-asistente-aprobado-2026-11-28`; nunca reconstruir precios o código desde la memoria del chat.
6. No tocar el repositorio separado `homerepairjj30-oss/homerepairjj-app`, ni el APK Android, al reparar la web.

**Importante:** La web muestra rango de precio solo bajo condiciones declaradas y confirmadas; no genera presupuestos definitivos, no se envía ningún correo automáticamente, los materiales y el IVA son aparte. Mantener siempre los precios internos y los costes privados fuera del repositorio público.
