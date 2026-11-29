// Adaptador al receptor existente. Desactivado hasta disponer de HTTPS y consentimiento.
export function createWebEvents({endpoint=null,send=globalThis.fetch,uuid=()=>globalThis.crypto.randomUUID()}={}){
 let sessionId=null,eventId=null,usageSent=false,pending=null;
 async function deliver(path,event,verify){
  if(!endpoint)return {status:'disabled'};
  const url=new URL(path,endpoint);
  if(url.protocol!=='https:')throw new Error('Se requiere HTTPS');
  const response=await send(url.href,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(event),credentials:'omit',cache:'no-store'});
  if(!response.ok)throw new Error('Recepción no confirmada');
  const receipt=await response.json();
  if(!verify(receipt))throw new Error('Confirmación inválida');
  return {status:'accepted'};
 }
 function usage({consent=false}={}){
  if(!consent)return Promise.resolve({status:'no_consent'});
  if(usageSent)return Promise.resolve({status:'already_sent'});
  if(pending)return pending;
  if(!endpoint)return Promise.resolve({status:'disabled'});
  sessionId??=uuid();eventId??=uuid();
  pending=deliver('/v1/analytics',{eventId,sessionId,kind:'jj_open',consent:true},r=>r.eventId===eventId&&r.received===true).then(r=>{usageSent=r.status==='accepted';return r;}).finally(()=>{pending=null;});
  return pending;
 }
 function newRequest({requestId,name,phone='',email='',town,jobs,notes='',consent=false}){
  if(consent!==true||!requestId||!name?.trim()||(!phone.trim()&&!email.trim())||!town?.trim()||!Array.isArray(jobs)||!jobs.length)throw new Error('Faltan datos o consentimiento');
  return deliver('/v1/requests',{requestId,name:name.trim(),phone:phone.trim(),email:email.trim(),town:town.trim(),jobs,notes,consent:true},r=>r.id===requestId&&r.received===true);
 }
 return {usage,newRequest};
}
