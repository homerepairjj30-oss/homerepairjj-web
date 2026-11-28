# Referencias de precios orientativos de mercado — Tarragona/Cataluña (28/11/2026)

**Estado: incorporadas a la maqueta `jj-preview.html` en la rama `jj-asistente-preview`, no publicadas en `main`.**

El propietario solicitó utilizar referencias **reales publicadas en el mercado**. Se han seleccionado seis ejemplos basados en guías públicas de precios. Estas cifras son **referencias externas**, no precios aprobados por Home Repair JJ. Algunas guías nacionales no son específicas de Tarragona y algunas tarifas no tienen IVA/materiales homogéneos. Por ello **no se suman, no se trasladan automáticamente a presupuestos y no se muestran como tarifa comercial de JJ**.

| Trabajo | Referencia publicada | Alcance y limitaciones | Fuente |
|---|---|---|---|
| Sustitución grifo | 47–140 € por servicio | Referencia Tarragona; detalles de materiales/IVA a verificar. La página se identifica como de 2026, pero también indica actualización en mayo 2025. | https://costeya.com/cuanto-cuesta-fontanero-en-tarragona |
| Reparación fontanería habitual | 80–180 € por intervención | Fuga visible/grifo/cisterna; complejidad y urgencias aparte | https://www.reparaya.pro/guias/precios/tarragona |
| Sustituir enchufe | 30–60 € por punto | Sustitución sencilla de existente; no roza/cableado nuevos | https://www.habitissimo.es/presupuestos/cambiar-enchufes |
| Pintura interior Tarragona | 6–12 €/m² pintado | **m² de pared/techo pintados**, no m² de vivienda; comprobar material, IVA, preparación | https://pinturasmonfor.com/blog/cuanto-cuesta-pintar-un-piso-tarragona |
| Poner laminado (mano de obra) | 8–14 €/m² | Solo instalación en base preparada/terrazo; la guía indica IVA 21% incluido, **no incluye laminado** | https://www.helpdone.com/es-es/servicios/suelo-laminado/tarragona |
| Baño integral estándar Tarragona | 3.500–6.800 € | Baño completo acabado estándar; comprobar materiales, IVA y estado | https://reformeria.com/reformas/tarragona |

**Método de incorporación:** cada entrada `jj-market-references.mjs` contiene rango mínimo/máximo, unidad, definición de obra, exclusiones, fecha indicada y enlace a fuente. El usuario puede elegir categorías, describir el estado y consultar estas referencias separadas de su solicitud; las referencias se presentan sin cálculo de precio final, descuento ni IVA no documentado.

**Pendientes antes de producción:** comprobar las páginas de fuente más antiguas o sin fecha exacta; contrastar rangos con presupuestos de proveedores locales actuales; confirmar qué ejemplos y textos quiere mostrar el titular; revisar experiencia móvil; decidir reglas publicables para cantidades, mano de obra/materiales, mínimos de salida, desplazamiento e IVA cuando se implementen presupuestos calculados. Sin esos pasos, la herramienta **solo prepara la solicitud** y enseña ejemplos de mercado, no cotiza automáticamente.

No se han expuesto en público los costes internos, tarifas personalizadas, datos de clientes ni el catálogo de la app Android.
