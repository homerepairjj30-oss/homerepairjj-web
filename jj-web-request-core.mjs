// Prototipo privado de validación de solicitudes. No servidor ni persistencia.
const clean=(s,max)=>{if(typeof s!=='string'||s.length>max||/[\u0000-\u001f\u007f]/.test(s))throw Error('invalid_text');return s.trim()};
export function validateRequest(input){
 if(!input||input.consent!==true)throw Error('consent_required');
 const id=clean(input.requestId,80);if(!/^[a-zA-Z0-9_-]{22,80}$/.test(id))throw Error('invalid_id');
 const name=clean(input.name,100),phone=clean(input.phone??'',30),email=clean(input.email??'',180);
 if(!name||(!phone&&!email))throw Error('contact_required');
 if(phone&&(!/^[+0-9 ().-]+$/.test(phone)||phone.replace(/\D/g,'').length<7||phone.replace(/\D/g,'').length>15))throw Error('invalid_phone');
 if(email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))throw Error('invalid_email');
 if(!Array.isArray(input.jobs)||input.jobs.length<1||input.jobs.length>29)throw Error('invalid_jobs');
 const jobs=input.jobs.map(j=>{const job=clean(j.job,100);if(!job||!Array.isArray(j.answers)||j.answers.length>12)throw Error('invalid_job');return {job,answers:j.answers.map(a=>({question:clean(a.question,180),answer:clean(a.answer,300)}))}});
 if(new Set(jobs.map(j=>j.job)).size!==jobs.length)throw Error('duplicate_job');
 const town=clean(input.town??'',100);if(!town)throw Error('town_required');
 const notes=clean(input.notes??'',1800);
 return {requestId:id,name,phone,email,jobs,town,notes,consent:true,consentVersion:'personalized-v1',status:'received',pricingStatus:'requires_review'};
}
// Solo demostración en memoria. En producción: transacción de base de datos,
// clave única, autenticación del titular, rate limit, outbox y envío push separado.
export function createPrototypeStore(){
 const records=new Map();
 return {submit(input){
  const record=validateRequest(input);
  const old=records.get(record.requestId);
  if(old){if(JSON.stringify(old)!==JSON.stringify(record))throw Error('idempotency_conflict');return {requestId:record.requestId,duplicate:true,notify:false}}
  records.set(record.requestId,record);
  return {requestId:record.requestId,duplicate:false,notify:true};
 },count(){return records.size}};
}
