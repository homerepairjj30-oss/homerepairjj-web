// Disabled until an approved HTTPS API exists. Never store contact data in browser storage.
export function createRequestSender(endpoint,{transport=globalThis.fetch,idFactory=()=>crypto.randomUUID()}={}){
 const enabled=typeof endpoint==='string'&&endpoint.startsWith('https://');
 let lastKey=null,lastId=null;
 return {enabled,async send(payload){
  if(!enabled)throw Error('api_disabled');
  if(payload?.consent!==true)throw Error('consent_required');
  const key=JSON.stringify(payload);
  if(key!==lastKey){lastId=idFactory();lastKey=key}
  const id=lastId;
  const res=await transport(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...payload,requestId:id}),credentials:'omit',cache:'no-store',redirect:'error'});
  if(!res.ok)throw Error('not_confirmed');
  const result=await res.json();
  if(result.received!==true||result.id!==id)throw Error('not_confirmed');
  return result;
 }};
}
