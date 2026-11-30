// ÚNICAS franjas comerciales autorizadas por el titular (actualizadas el 30/11/2026).
// Cifras en euros SIN IVA: no mezclarlas con guías de mercado de alcance diferente.
// No es presupuesto vinculante ni se cobra de forma automática.
export const approvedSimpleJobs = Object.freeze([
  Object.freeze({job:'Grifería',label:'Sustituir un grifo accesible',min:55,max:75,duration:'30–60 minutos',
    includes:'Una sustitución sencilla en tomas existentes y accesibles.',
    excludes:'Grifo, repuestos, cambios de tubería, picado, urgencias y desplazamientos extraordinarios.',
    qualification:'Confirmo que es cambiar UN grifo accesible, con tomas en buen estado, sin modificar tuberías.'}),
  Object.freeze({job:'Fugas',label:'Reparar una fuga visible y sencilla',min:75,max:110,duration:'1–2 horas',
    includes:'Una reparación accesible sin obra ni detección de fuga oculta.',
    excludes:'Materiales/repuestos, búsqueda de fuga oculta, rozas, alicatado y urgencias.',
    qualification:'Confirmo que es UNA fuga visible y accesible que no requiere abrir paredes ni suelos.'}),
  Object.freeze({job:'Enchufes',label:'Sustituir un enchufe existente con visita',min:35,max:45,duration:'15–30 minutos',
    includes:'Un mecanismo sobre caja y cableado existentes en buen estado, con desplazamiento habitual incluido.',
    excludes:'Mecanismo nuevo, líneas, cajas, rozas, averías de circuito, múltiples puntos, urgencias y desplazamientos extraordinarios.',
    qualification:'Confirmo que es UN enchufe existente con caja y cableado en buen estado, sin obra ni nueva instalación.'})
]);
const byJob=new Map(approvedSimpleJobs.map(t=>[t.job,t]));
const problematic=new Set(['Grietas o desconchados','Humedad o moho','Desniveles o irregularidades','No lo sé']);
export function approvedSimpleQuote(job,{surface=null,scopeConfirmed=false,localAreaConfirmed=false,extraWork=false}={}){
  const row=byJob.get(job);
  if(!row)return {status:'not_approved',price:null};
  if(problematic.has(surface)||extraWork)return {status:'requires_visit',price:null,
    reason:'Hay daños, trabajos adicionales o incertidumbre: hace falta valoración individual.'};
  if(surface!=='Buen estado aparente' && surface!=='No aplica')return {status:'requires_state',price:null,
    reason:'Selecciona el estado de la instalación.'};
  if(!localAreaConfirmed)return {status:'requires_location',price:null,
    reason:'Confirma que la obra está en Tarragona o su zona habitual de servicio (aproximadamente 30 km).'};
  if(!scopeConfirmed)return {status:'requires_scope',price:null,
    reason:'Confirma que el trabajo corresponde exactamente al servicio sencillo descrito.'};
  return {status:'orientative_range',price:{min:row.min,max:row.max,vatIncluded:false,
    vatStatus:'IVA aplicable pendiente de confirmar',materialsIncluded:false},
    job:row.job,label:row.label,includes:row.includes,excludes:row.excludes,duration:row.duration,
    disclaimer:'Precio orientativo sin IVA ni materiales, sujeto a comprobación del trabajo y desplazamiento.'};
}

// Simulación fiscal por intervención: no determina el tipo de IVA legal ni agrega visitas.
export function simulateApprovedVAT(price,vat){
 if(!price||price.vatIncluded!==false||![10,21].includes(vat)||!Number.isFinite(price.min)||!Number.isFinite(price.max)||price.min<0||price.max<price.min) return null;
 const calc=amount=>{const base=Math.round(amount*100);const tax=Math.round(base*vat/100);return {base,tax,total:base+tax};};
 return {vat,min:calc(price.min),max:calc(price.max)};
}
