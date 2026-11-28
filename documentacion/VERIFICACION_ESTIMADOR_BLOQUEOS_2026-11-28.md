# Verificación del estimador web y corrección de bloqueo — 28/11/2026

## Problema corregido
En la maqueta se mostraba incondicionalmente `Referencia publicada: mínimo–máximo`, incluso cuando `referenceQuote()` devolvía `requires_visit`, `requires_quantity` o `scope_mismatch`. Esto podía inducir al cliente a creer que un trabajo con humedad, grietas, desniveles o datos incompletos ya tenía precio aplicable.

**Corrección guardada en `jj-preview.html`**: la etiqueta inicial ya no enseña cifras. Solo se presentan cifras en la descripción de resultado si `referenceQuote().status==='market_reference_only'`. Si existe daño o falta información, se muestra el motivo y se solicita valoración técnica. Las referencias conservan su alcance, exclusiones y fuente.

**Test de regresión guardado** en `jj-public-reference-quote.test.mjs` para comprobar que no reaparece el antiguo precio visible incondicionalmente.

## Prueba local realizada
Se ejecutaron **ocho casos Node 22** sobre una copia local del algoritmo de `jj-public-reference-quote.mjs`, con un subconjunto representativo de referencias de mercado:
- 12 m² reales de pared: 72–144 € como referencia de mercado (no presupuesto JJ).
- 20 m² reales de suelo: 160–280 € como referencia de mercado.
- Estado declarado con humedad, grietas, desniveles o desconocido: precio bloqueado.
- Medidas inválidas/incompletas: bloqueadas.
- Materiales de pintura aportados por el cliente: referencia incompatible.
- Varios servicios de fontanería: no multiplicar intervención indiscriminadamente.
- Trabajo inexistente: no inventar cifra.
- Decimal 12,34 m²: admitido.

**Resultado:** 8/8 casos locales superados. La prueba local se basó en la lógica consultada en GitHub, pero el catálogo usado era un subconjunto de trabajo reproducido para esa prueba; **no equivale a ejecutar toda la batería original desde el clon completo ni a probar el navegador**. Los cambios de GitHub se comprobaron también mediante relectura del archivo.

## Pendiente para producción
Ejecutar `node --test jj-*.test.mjs` sobre un clon completo de `jj-asistente-preview`; comprobar la web en navegador móvil; verificar enlace de contacto, privacidad y precios con fuentes de mercado; aprobar el catálogo comercial publicable, y SOLO después fusionar/desplegar.

La rama `main` de la web, los datos de clientes, el catálogo privado y la APK Android no se han modificado.
