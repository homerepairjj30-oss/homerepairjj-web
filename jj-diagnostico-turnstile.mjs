import {secureDeliveryConfig} from './jj-secure-delivery-config.mjs';
import {getTurnstileToken} from './jj-secure-delivery.mjs';
const deliveryEndpoint='https://jj-receptor-pruebas.home-repair-jj30-cd4.workers.dev/__jj_delivery_check';
const endpoint='https://jj-receptor-pruebas.home-repair-jj30-cd4.workers.dev/__jj_turnstile_check';
export function createTemporaryKey(now=Date.now,random=globalThis.crypto){
 const bytes=random.getRandomValues(new Uint8Array(32));
 return (now()+300000)+'.'+Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('');
}
export async function checkTurnstile({key,container,api,delivery=false,fetcher=fetch,now=Date.now}={}){
 if(typeof key!=='string'||!/^\d{13}\.[a-f0-9]{64}$/.test(key))return {ok:false,reason:'invalid_key'};
 const expires=Number(key.split('.')[0]);if(expires<=now()||expires>now()+300000)return {ok:false,reason:'expired'};
 try{
  const token=await getTurnstileToken({siteKey:secureDeliveryConfig.turnstileSiteKey,container,api,timeoutMs:120000});
  if(expires<=now())return {ok:false,reason:'expired'};
  const res=await fetcher(delivery?deliveryEndpoint:endpoint,{method:'POST',headers:{Authorization:'Bearer '+key,'Content-Type':'text/plain'},body:token,credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(delivery?25000:15000)});
  if(delivery&&res.status===409)return {ok:false,reason:'duplicate'};
  if(!res.ok)return {ok:false,reason:'not_verified'};
  const data=await res.json();
  if(delivery){
   const id='jj_private_probe_'+(await publicCode(key)).slice(14,46);
   return res.status===201&&data?.received===true&&data.id===id?{ok:true,id}:{ok:false,reason:'not_verified'};
  }
  return data?.verified===true?{ok:true}:{ok:false,reason:'not_verified'};
 }catch{return {ok:false,reason:'not_verified'};}
}
export async function publicCode(key){
 const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(key));
 return key.slice(0,14)+Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('');
}
function loadWidget(){
 if(window.turnstile?.render)return Promise.resolve(window.turnstile);
 return new Promise((resolve,reject)=>{
  const script=document.createElement('script');
  const timer=setTimeout(()=>{script.remove();reject(Error('timeout'));},15000);
  script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
  script.onload=()=>{clearTimeout(timer);resolve(window.turnstile);};
  script.onerror=()=>{clearTimeout(timer);script.remove();reject(Error('load'));};
  document.head.appendChild(script);
 });
}
if(typeof document!=='undefined'){
 const byId=id=>document.getElementById(id);
 const deliveryBox=byId('delivery');
 const start=byId('start'),code=byId('code'),status=byId('status'),generate=byId('generate'),copy=byId('copy');
 let key='',timer;
 function reset(message){
  clearTimeout(timer);
  key='';code.value='';start.disabled=copy.disabled=true;
  status.textContent=message;
 }
 if(location.origin!=='https://homerepairjj.es'||window.top!==window.self){
  generate.disabled=true;
  reset('Abre la página directamente en el dominio oficial.');
 }else{
  window.addEventListener('pagehide',()=>reset('Genera un nuevo código de prueba.'));
  generate.addEventListener('click',async()=>{
   generate.disabled=true;
   reset('');
   try{
    key=createTemporaryKey();
    code.value=await publicCode(key);
    const expires=Number(key.split('.')[0]);
    timer=setTimeout(()=>reset('El código ha caducado. Genera otro para repetir la prueba.'),expires-Date.now());
    start.disabled=copy.disabled=false;
    status.textContent='Código válido hasta las '+new Date(expires).toLocaleTimeString('es-ES')+'.';
   }catch{reset('No se pudo generar el código en este navegador.');}
   finally{generate.disabled=false;}
  });
  copy.addEventListener('click',async()=>{
   try{await navigator.clipboard.writeText(code.value);status.textContent='Código público copiado. Pégalo en GitHub Actions.';}
   catch{code.focus();code.select();status.textContent='Copia el código público seleccionado.';}
  });
  start.addEventListener('click',async()=>{
   if(!key||start.disabled)return;
   const delivery=deliveryBox.checked;
   deliveryBox.disabled=start.disabled=generate.disabled=copy.disabled=true;
   status.textContent='Comprobando la protección. Completa el desafío si se solicita.';
   try{
    const api=await loadWidget();
    const r=await checkTurnstile({key,delivery,container:byId('challenge'),api});
    if(r.ok&&delivery)reset('Turnstile y Firebase confirmados. Solicitud ficticia y evento registrados. Referencia '+r.id+'.');
    else if(r.reason==='duplicate')reset('Referencia ya registrada. No se ha creado una segunda solicitud.');
    else if(r.ok)reset('Protección Turnstile confirmada. No se ha registrado ninguna solicitud.');
    else if(!key||r.reason==='expired')reset('Código caducado. Genera uno nuevo.');
    else status.textContent='Sin confirmar. Comprueba en GitHub que la prueba está lista y vuelve a intentarlo antes de que caduque el código.';
   }catch{if(key)status.textContent='No se ha podido cargar Cloudflare Turnstile. Comprueba la conexión.';}
   finally{deliveryBox.disabled=generate.disabled=false;start.disabled=copy.disabled=!key;}
  });
 }
}
