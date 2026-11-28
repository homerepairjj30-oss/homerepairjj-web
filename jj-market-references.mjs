// Referencias públicas de mercado. NO son tarifas de Home Repair JJ.
// No se suman entre sí ni se aplican IVA automáticamente cuando las fuentes no lo especifican.
// Cada rango describe un alcance concreto; no inferir cantidades ni presupuestos cerrados.
export const marketReferences = Object.freeze([
  {
    job:'Grifería', label:'Sustitución sencilla de grifo',
    min:47,max:140,unit:'servicio',
    scope:'Cambio sencillo de grifo; el modelo, los materiales y la dificultad pueden variar.',
    includes:'Cobertura de material e IVA no especificada de forma homogénea en la referencia: confirmar.',
    sourceName:'Costeya · Fontanero en Tarragona',date:'2026 (página indica actualización 01/05/2025)',
    url:'https://costeya.com/cuanto-cuesta-fontanero-en-tarragona'
  },
  {
    job:'Fugas',label:'Reparación doméstica habitual de fontanería',
    min:80,max:180,unit:'intervención',
    scope:'Fuga visible, grifo o cisterna en una reparación habitual; no incluye detección compleja, rozas o urgencias.',
    includes:'La fuente no desglosa de manera uniforme material e IVA.',
    sourceName:'ReparaYa · Precios de reparaciones Tarragona 2026',date:'2026',
    url:'https://www.reparaya.pro/guias/precios/tarragona'
  },
  {
    job:'Enchufes',label:'Sustituir un enchufe existente',
    min:30,max:60,unit:'punto',
    scope:'Sustitución en un punto ya preparado; no equivale a abrir nuevas canalizaciones ni cambiar la instalación.',
    includes:'Guía general; IVA y materiales pueden variar según la oferta y el mecanismo.',
    sourceName:'habitissimo · Cambiar enchufes',date:'10/06/2026',
    url:'https://www.habitissimo.es/presupuestos/cambiar-enchufes'
  },
  {
    job:'Pintar paredes',label:'Pintura interior en superficie efectivamente pintada',
    min:6,max:12,unit:'m² pintado',
    scope:'Referencia Tarragona para superficies en buen estado y pintura corriente; medir m² de pared, no m² de vivienda.',
    includes:'La referencia menciona manos y materiales de calidad media-alta; IVA no verificado.',
    sourceName:'Pinturas Monfor · Precios pintura Tarragona',date:'guía 2025 consultada en 2026',
    url:'https://pinturasmonfor.com/blog/cuanto-cuesta-pintar-un-piso-tarragona'
  },
  {
    job:'Colocar suelo',label:'Instalación de laminado en base preparada',
    min:8,max:14,unit:'m² instalado',
    scope:'Solo mano de obra en condiciones sencillas, sobre terrazo; no incluye el suministro del laminado ni nivelado.',
    includes:'La guía de referencia señala IVA del 21 % incluido.',
    sourceName:'Helpdone · Suelo laminado Tarragona',date:'guía consultada en 2026',
    url:'https://www.helpdone.com/es-es/servicios/suelo-laminado/tarragona'
  },
  {
    job:'Reforma completa',label:'Reforma integral de baño con acabado estándar',
    min:3500,max:6800,unit:'baño',
    scope:'Referencia general de obra de baño terminada; no equivale a sustituir un sanitario o cambiar solo el plato.',
    includes:'Referencia con acabados estándar; confirmar desglose de materiales e IVA antes de comparar.',
    sourceName:'Reformería · Reformas Tarragona 2026',date:'2026',
    url:'https://reformeria.com/reformas/tarragona'
  }
]);

export function referencesFor(jobs) {
  if(!Array.isArray(jobs)) return [];
  const selected=new Set(jobs);
  return marketReferences.filter(r=>selected.has(r.job));
}
