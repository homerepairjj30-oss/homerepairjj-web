// Puente opcional hacia el receptor privado; no envía datos sin una acción expresa.
// La ruta automática permanece deshabilitada hasta configurar y comprobar el Worker.
const clean=(value,max)=>{
 if(typeof value!=='string'||value.length>max||/[\u0000-\u001f\u007f]/.test(value))throw Error('invalid_fields');
 return value.trim();
};
export function prepareSecureRequest(input){
 if(!input||input.consent!==true||input.remoteConsent!==true)throw Error('consent_required');
 const requestId=clean(input.requestId,80);
 if(!/^[a-zA-Z0-9_-]{22,80}$/.test(requestId))throw Error('invalid_reference');
 const name=clean(input.name,100),phone=clean(input.phone??'',30),email=clean(input.email??'',180);
 if(!name||(!phone&&!email))throw Error('contact_required');
 if(phone&&(!/^[+0-9 ().-]+$/.test(phone)||phone.replace(/\D/g,'').length<7||phone.replace(/\D/g,'').length>15))throw Error('invalid_phone');
 if(email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))throw Error('invalid_email');
 // El área de texto admite saltos de línea, el receptor usa texto en una sola línea.
 const town=clean(input.town,100);
 const notes=clean(typeof input.notes==='string'?input.notes.replace(/\r\n?|\n/g,' '):input.notes,1800);
 if(!town||!notes)throw Error('missing_job_details');
 if(!Array.isArray(input.jobs)||!input.jobs.length||input.jobs.length>29)throw Error('invalid_jobs');
 const jobs=input.jobs.map(item=>{
  if(!item||!Array.isArray(item.answers)||item.answers.length>12)throw Error('invalid_jobs');
  const job=clean(item.job,100);
  if(!job)throw Error('invalid_jobs');
  return {job,answers:item.answers.map(a=>({question:clean(a.question,180),answer:clean(a.answer,300)}))};
 });
 if(new Set(jobs.map(j=>j.job)).size!==jobs.length)throw Error('duplicate_jobs');
 const result={requestId,name,phone,email,town,notes,jobs,consent:true};
 for(const field of ['condition','materials','waste'])result[field]=clean(input[field]??'',100);
 return result;
}
export function isSecureDeliveryConfigured(config){
 if(!config||config.enabled!==true||typeof config.turnstileSiteKey!=='string'||!config.turnstileSiteKey.trim())return false;
 try{
  const u=new URL(config.endpoint);
  return u.protocol==='https:'&&!u.username&&!u.password&&!u.search&&!u.hash&&u.pathname==='/v1/requests';
 }catch{return false;}
}
export async function sendSecureRequest({config,payload,token,fetcher=fetch}={}){
 if(!isSecureDeliveryConfigured(config))return {ok:false,error:'configuration'};
 if(!payload||payload.consent!==true||typeof token!=='string'||!token||token.length>2048)return {ok:false,error:'validation'};
 try{
  const response=await fetcher(config.endpoint,{
   method:'POST',headers:{'Content-Type':'application/json'},
   body:JSON.stringify({...payload,token}),credentials:'omit',cache:'no-store',redirect:'error',
   signal:AbortSignal.timeout(20000)
  });
  if(response.status===409)return {ok:false,error:'reference_conflict'};
  if(response.status===429)return {ok:false,error:'temporarily_unavailable'};
  if(!response.ok)return {ok:false,error:'not_confirmed'};
  const data=await response.json();
  return data.received===true&&data.id===payload.requestId
   ?{ok:true,id:data.id}:{ok:false,error:'not_confirmed'};
 }catch{return {ok:false,error:'not_confirmed'};}
}
export async function getTurnstileToken({siteKey,container,api,timeoutMs=120000,onState=()=>{},signal}={}){
 if(!siteKey||!container||!api?.render||!api?.execute||!api?.remove)throw Error('verification_unavailable');
 let widget=null,settled=false,timer,recovering=false;
 return await new Promise((resolve,reject)=>{
  const remove=()=>{if(widget!=null){try{api.remove(widget);}catch{}widget=null;}};
  const cancel=()=>finish(null,'verification_cancelled');
  const finish=(value,reason='verification_unavailable',code='')=>{
   if(settled)return;
   settled=true;clearTimeout(timer);
   signal?.removeEventListener('abort',cancel);
   remove();
   value?resolve(value):reject(Object.assign(Error(reason),{code}));
  };
  const timeout=()=>finish(null,'verification_timeout');
  if(signal?.aborted){cancel();return;}
  signal?.addEventListener('abort',cancel,{once:true});
  timer=setTimeout(timeout,timeoutMs);
  try{
   widget=api.render(container,{
    sitekey:siteKey,action:'jj_request',execution:'execute',appearance:'execute',
    language:'es',size:container.clientWidth<300?'compact':'flexible',
    'response-field':false,
    'before-interactive-callback':()=>{if(!settled)onState('interactive');},
    'after-interactive-callback':()=>{if(!settled)onState('checking');},
    callback:t=>finish(typeof t==='string'&&t?t:null),
    'error-callback':err=>{
     if(settled)return true;
     const code=/^[0-9]{6}$/.test(String(err))?String(err):'';
     // Dejar que Turnstile recupere una carga interrumpida del marco una vez.
     if(code==='200500'&&!recovering){recovering=true;onState('loading');return false;}
     if(code==='110600'||code==='110620')timeout();
     else finish(null,'verification_failed',code);
     return true;
    },
    'expired-callback':timeout,'timeout-callback':timeout
   });
   if(settled){remove();return;}
   if(widget==null){finish(null);return;}
   api.execute(widget);
  }catch{finish(null);}
 });
}

// Carga bajo demanda tras el consentimiento. Un fallo de red no bloquea el reintento.
let pendingWidget=null;
export function loadTurnstile({page=globalThis.document,host=globalThis,timeoutMs=15000}={}){
 if(host.turnstile?.render)return Promise.resolve(host.turnstile);
 if(pendingWidget)return pendingWidget;
 pendingWidget=new Promise((resolve,reject)=>{
  const script=page.createElement('script');
  let ended=false;
  const finish=ok=>{
   if(ended)return;
   ended=true;
   clearTimeout(timer);
   script.onload=script.onerror=null;
   if(ok&&host.turnstile?.render)resolve(host.turnstile);
   else{script.remove();reject(Error('verification_unavailable'));}
  };
  const timer=setTimeout(()=>finish(false),timeoutMs);
  script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
  script.async=true;
  script.onload=()=>finish(true);
  script.onerror=()=>finish(false);
  try{page.head.append(script);}catch{finish(false);}
 }).finally(()=>{pendingWidget=null;});
 return pendingWidget;
}
