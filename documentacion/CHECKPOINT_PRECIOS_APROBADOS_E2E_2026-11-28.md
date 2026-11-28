# Asistente JJ — tres rangos aprobados y E2E móvil (28/11/2026)

## Estado comprobado
**Rama `jj-asistente-preview`, sin desplegar en `main`.** El titular dio el visto bueno a estos tres precios orientativos de mano de obra, en euros **sin IVA y sin materiales**:
- Cambiar un grifo accesible: **55–75 €**.
- Reparar una fuga visible sencilla: **75–110 €**.
- Sustituir un enchufe existente: **50–65 €**.

La integración activa es `jj-approved-simple-prices.mjs` + `jj-preview.html`; exige que el usuario confirme alcance sencillo y zona habitual de trabajo, que el estado sea compatible y que no existan daños o complejidades. Si no se cumplen requisitos, el cálculo se bloquea y se solicita valoración. El cliente puede elegir varios trabajos, pero **no se suman los importes** por posible visita compartida. Correo y WhatsApp abren una solicitud preparada, no la envían.

**Comprobaciones GitHub reales, confirmadas con conclusión `success`:**
- Tests de lógica: https://github.com/homerepairjj30-oss/homerepairjj-web/actions/runs/46196151490
- E2E móvil Chromium: https://github.com/homerepairjj30-oss/homerepairjj-web/actions/runs/46196151487
- E2E móvil más reciente: https://github.com/homerepairjj30-oss/homerepairjj-web/actions/runs/46196168163

## Lo que falta para publicar con seguridad
1. Revisar visualmente el contenido y la presentación en un móvil físico si se desea. El E2E prueba comportamiento, no todos los detalles de diseño.
2. Verificar que privacidad, textos comerciales, datos de contacto, precios, IVA y materiales son correctos para la oferta real; mantener el aviso de no presupuesto vinculante.
3. Decidir si se va a integrar `jj-preview.html` en `index.html` de la web principal (con navegación visible, despliegue, rollback), no solo conservar la página separada.
4. **Solicitar autorización expresa antes de fusionar en `main` y activar el sitio público**. No prometer precio fijo.
5. Revalidar dominio y página publicada después de desplegar.

## Precaución técnica
Existe también `jj-approved-preview-prices.mjs`, un borrador paralelo **no integrado**. El flujo principal que está pasando CI usa `jj-approved-simple-prices.mjs`. Evitar importar ambos al mismo tiempo, duplicar reglas o alterar sin revisar.
