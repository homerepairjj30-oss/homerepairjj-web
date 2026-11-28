// Calculadora de REFERENCIAS públicas, nunca presupuestos ni tarifa de Home Repair JJ.
// No agrega partidas dispares ni completa IVA, materiales, horas o desplazamientos
// desconocidos. Las cantidades en m² son superficies realmente medidas.
import {referencesFor} from './jj-market-references.mjs';

const quantities = Object.freeze({
  'Pintar paredes': {unit:'m² pintados',max:500},
  'Colocar suelo': {unit:'m² instalados',max:500}
});
const riskyStates = new Set(['Grietas o desconchados','Humedad o moho','Desniveles o irregularidades','No lo sé']);

export function referenceQuote(job,{quantity=null,surface=null,ownMaterials=false}={}) {
  const match = referencesFor([job])[0];
  if(!match) return {status:'no_reference',price:null};
  if(riskyStates.has(surface)) return {
    status:'requires_visit',job,price:null,sourceUrl:match.url,
    reason:'Hay desperfectos o incertidumbre: se requiere revisión técnica antes de valorar el alcance.'
  };
  if(surface !== 'Buen estado aparente' && surface !== 'No aplica') return {
    status:'requires_state',job,price:null,sourceUrl:match.url,
    reason:'Indica el estado de la instalación o superficie antes de calcular.'
  };
  if(ownMaterials && job === 'Pintar paredes') return {
    status:'scope_mismatch',job,price:null,sourceUrl:match.url,
    reason:'La referencia de pintura contempla materiales: no sería comparable al aportar tú la pintura.'
  };
  const policy=quantities[job];
  if(policy){
    if(typeof quantity!=='number' || !Number.isFinite(quantity) ||
       quantity<=0 || quantity>policy.max || Math.abs(Math.round(quantity*100)-quantity*100)>1e-7) {
      return {status:'requires_quantity',job,price:null,sourceUrl:match.url,
        reason:'Introduce los m² realmente medidos, positivos y con hasta dos decimales.'};
    }
  } else if(quantity!==null && quantity!==1) {
    return {status:'requires_visit',job,price:null,sourceUrl:match.url,
      reason:'La referencia es por intervención completa: varias unidades requieren valoración individual.'};
  }
  const factor=policy ? quantity : 1;
  const min=Math.round(match.min*factor*100)/100;
  const max=Math.round(match.max*factor*100)/100;
  if(!Number.isSafeInteger(Math.round(max*100))) throw new Error('Rango fuera de límites');
  return {
    status:'market_reference_only',job,price:{min,max,unit:match.unit,
      quantity:factor,quantityUnit:policy?.unit??'intervención'},
    sourceUrl:match.url,
    scope:match.scope,includes:match.includes,
    reason:'Referencia publicada de mercado, no oferta de Home Repair JJ. IVA y materiales según la fuente; falta valoración.'
  };
}
