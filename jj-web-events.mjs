// Transporte desactivado hasta disponer de receptor gratuito validado.
export function createWebEvents({endpoint=null,send=globalThis.fetch,uuid=()=>globalThis.crypto.randomUUID()}={}){
  let usageId=null,usageSent=false,usagePending=null;
  async function deliver(event){
    if(!endpoint)return {status:'disabled'};
    const url=new URL(endpoint);
    if(url.protocol!=='https:')throw new Error('Se requiere HTTPS');
    const response=await send(url.href,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(event),credentials:'omit',cache:'no-store'});
    if(!response.ok)throw new Error('No se ha confirmado la recepción');
    const receipt=await response.json();
    if(receipt.id!==event.id||receipt.accepted!==true)throw new Error('Confirmación inválida');
    return {status:'accepted',id:event.id};
  }
  function usage(){
    if(usageSent)return Promise.resolve({status:'already_sent'});
    if(usagePending)return usagePending;
    usageId??=uuid();
    usagePending=deliver({id:usageId,type:'jj_used',source:'web'}).then(r=>{usageSent=r.status==='accepted';return r;}).finally(()=>{usagePending=null;});
    return usagePending;
  }
  function newRequest({id,name,contact,summary,visitRequested=false}){
    if(!id||!name?.trim()||!contact?.trim()||!summary?.trim())throw new Error('Faltan datos de solicitud');
    return deliver({id,type:'personalized_request',source:'web',name:name.trim(),contact:contact.trim(),summary:summary.trim(),visitRequested:visitRequested===true});
  }
  return {usage,newRequest};
}
