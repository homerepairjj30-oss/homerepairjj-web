// Browser-side candidate, kept private until endpoint, site key and privacy review are ready.
export async function submitWebRequest({endpoint,payload,token,fetcher=fetch}={}){
 let url;
 try{url=new URL(endpoint);if(url.protocol!=='https:'||url.username||url.password||url.search||url.hash||url.pathname!=='/v1/requests')throw Error();}catch{return {ok:false,error:'configuration'};}
 if(!payload||payload.consent!==true||typeof payload.requestId!=='string'||!/^[a-zA-Z0-9_-]{22,80}$/.test(payload.requestId)||typeof token!=='string'||!token||token.length>2048)return {ok:false,error:'validation'};
 const body=Object.fromEntries(['requestId','name','phone','email','town','notes','jobs','condition','materials','waste','consent'].map(k=>[k,payload[k]]));body.token=token;
 try{
  const res=await fetcher(url.href,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),credentials:'omit',redirect:'error',cache:'no-store',signal:AbortSignal.timeout(20000)});
  if(res.status===409)return {ok:false,error:'reference_conflict'};
  if(res.status===429)return {ok:false,error:'temporarily_unavailable'};
  if(!res.ok)return {ok:false,error:'not_confirmed'};
  const data=await res.json();
  return data.received===true&&data.id===payload.requestId?{ok:true,id:data.id}:{ok:false,error:'not_confirmed'};
 }catch{return {ok:false,error:'not_confirmed'};}
}
