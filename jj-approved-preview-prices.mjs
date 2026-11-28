// Rangos de MANO DE OBRA orientativos autorizados por el propietario para la MAQUETA.
// Euros sin IVA, materiales y trabajos imprevistos aparte. NO son precios cerrados.
// No exponer costes internos de Home Repair JJ ni sumar intervenciones complejas.
export const approvedSimpleJobs = Object.freeze({
  'Grifería': {label:'Sustituir un grifo accesible',min:55,max:75,
    scope:'Una sustitución sobre tomas existentes y accesibles, sin modificaciones.',
    excluded:'Grifo, consumibles, cambios de tubería, picado, urgencias y desplazamientos especiales.'},
  'Fugas': {label:'Reparar una fuga visible y sencilla',min:75,max:110,
    scope:'Una fuga pequeña visible y accesible, sin abrir paredes ni suelos.',
    excluded:'Materiales, detección de fugas ocultas, rozas, alicatado y urgencias.'},
  'Enchufes': {label:'Sustituir un enchufe existente',min:50,max:65,
    scope:'Un mecanismo en caja y cableado preexistentes en buen estado, con visita local corta.',
    excluded:'Mecanismo, cableado nuevo, rozas, reparaciones de circuito, trabajos adicionales y urgencias.'}
});
const needsReview=new Set(['Humedad o moho','Grietas o desconchados','Desniveles o irregularidades','No lo sé']);
export function approvedPreviewQuote({jobs,condition,town,waste=false}={}) {
  if(!Array.isArray(jobs)||jobs.length!==1) return {status:'requires_review',reason:'Para varios trabajos necesitamos revisar conjuntamente desplazamiento, tiempo y materiales.'};
  const job=approvedSimpleJobs[jobs[0]];
  if(!job)return {status:'requires_review',reason:'Este tipo de trabajo necesita medición o valoración técnica.'};
  if(needsReview.has(condition))return {status:'requires_review',reason:'El estado declarado necesita una visita y puede exigir reparaciones previas.'};
  if(condition!=='Buen estado aparente')return {status:'requires_review',reason:'Confirma que la instalación está en buen estado antes de aplicar este rango.'};
  if(waste)return {status:'requires_review',reason:'La retirada de residuos puede modificar el presupuesto y requiere valoración.'};
  // Solo en Tarragona ciudad: trabajos en otras poblaciones podrían requerir desplazamiento.
  if(typeof town!=='string'||!/^tarragona$/i.test(town.trim()))return {status:'requires_review',reason:'El desplazamiento desde Tarragona puede alterar el importe. Te confirmaremos el precio personalmente.'};
  return {status:'approved_preview_range',job:jobs[0],label:job.label,min:job.min,max:job.max,
    scope:job.scope,excluded:job.excluded,currency:'EUR',
    note:'Precio orientativo de mano de obra sin IVA. Materiales aparte. No constituye presupuesto cerrado.'};
}
