import {secureDeliveryConfig} from './jj-secure-delivery-config.mjs';
import {getTurnstileToken} from './jj-secure-delivery.mjs';
const endpoint='https://jj-receptor-pruebas.home-repair-jj30-cd4.workers.dev/__jj_turnstile_check';
export function createTemporaryKey(now=Date.now,random=globalThis.crypto){
 const bytes=random.getRandomValues(new Uint8Array(32));
 return (now()+300000)+'.'+Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('');
}
export async function checkTurnstile({key,container,api,fetcher=fetch,now=Date.now}={}){
 if(typeof key!=='string'||!/^\d{13}\.[a-f0-9]{64}$/.test(key))return {ok:false,reason:'invalid_key'};
 const expires=Number(key.split('.')[0]);if(expires<=now()||expires>now()+300000)return {ok:false,reason:'expired'};
 try{
  const token=await getTurnstileToken({siteKey:secureDeliveryConfig.turnstileSiteKey,container,api,timeoutMs:120000});
  if(expires<=now())return {ok:false,reason:'expired'};
  const res=await fetcher(endpoint,{method:'POST',headers:{Authorization:'Bearer '+key,'Content-Type':'text/plain'},body:token,credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(15000)});
  if(!res.ok)return {ok:false,reason:'not_verified'};
  const data=await res.json();return data?.verified===true?{ok:true}:{ok:false,reason:'not_verified'};
 }catch{return {ok:false,reason:'not_verified'};}
}
if(typeof document!=='undefined'){
 const button=document.getElementById('start'),keyInput=document.getElementById('key'),status=document.getElementById('status');
 const generate=document.getElementById('generate'),copy=document.getElementById('copy');
 if(location.origin!=='https://homerepairjj.es'){button.disabled=true;generate.disabled=true;copy.disabled=true;status.textContent='Esta prueba requiere el dominio oficial.';}
 else {
 generate.addEventListener('click',()=>{if(button.disabled)return;keyInput.value=createTemporaryKey();status.textContent='Clave generada. Configúrala en el Worker de pruebas y comprueba antes de que caduque.';});
 copy.addEventListener('click',async()=>{if(button.disabled||!keyInput.value)return;try{await navigator.clipboard.writeText(keyInput.value);status.textContent='Clave temporal copiada.';}catch{keyInput.focus();keyInput.select();status.textContent='Selecciona y copia la clave temporal manualmente.';}});
 button.addEventListener('click',async()=>{
  if(button.disabled)return;
  button.disabled=true;keyInput.disabled=true;
  const key=keyInput.value.trim();keyInput.value='';
  status.textContent='Comprobando la protección; completa el desafío si se solicita.';
  try{
   const r=await checkTurnstile({key,container:document.getElementById('challenge'),api:window.turnstile});
   status.textContent=r.ok?'Protección Turnstile confirmada. No se ha registrado ninguna solicitud.':r.reason==='invalid_key'||r.reason==='expired'?'Clave temporal inválida o caducada.':'No se ha podido confirmar la protección. No se ha registrado ninguna solicitud.';
  }finally{button.disabled=false;keyInput.disabled=false;}
 });
 }
}
