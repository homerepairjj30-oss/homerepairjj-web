import {automaticDelivery as config} from './jj-auto-config.mjs';
import {createFormController,createTurnstileChallenge} from './form-controller.mjs';
let loader;
function loadApi(){
 if(globalThis.turnstile?.render)return Promise.resolve(globalThis.turnstile);
 if(!loader)loader=new Promise((resolve,reject)=>{
  const s=document.createElement('script');s.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';s.async=true;
  const timer=setTimeout(()=>{s.remove();reject(Error('timeout'));},15000);
  s.onload=()=>{clearTimeout(timer);if(globalThis.turnstile?.render)resolve(globalThis.turnstile);else reject(Error('unavailable'));};
  s.onerror=()=>{clearTimeout(timer);s.remove();reject(Error('unavailable'));};document.head.append(s);
 }).catch(e=>{loader=null;throw e;});
 return loader;
}
export function connectAutomaticDelivery({button,notice,container,status,getPayload}){
 if(!config.enabled||!config.endpoint||!config.sitekey)return;
 button.hidden=false;notice.hidden=false;
 let busy=false,adapter,controller;
 button.addEventListener('click',async()=>{
  if(busy)return;
  const payload=getPayload();if(!payload||payload.consent!==true){status.textContent='Revisa los datos y autoriza el contacto.';return;}
  busy=true;button.disabled=true;status.textContent='Comprobando y enviando solicitud…';
  try{
   if(!controller){
    adapter=createTurnstileChallenge({api:await loadApi(),container,sitekey:config.sitekey});
    controller=createFormController({endpoint:config.endpoint,challenge:adapter.run,resetChallenge:adapter.reset});
   }
   const result=await controller.submit(payload);
   status.textContent=result.ok?'Solicitud recibida. Referencia: '+result.id:result.error==='reference_conflict'?'La referencia '+payload.requestId+' ya existe. No se ha confirmado este envío; contacta por correo o WhatsApp indicando esa referencia.':result.error==='temporarily_unavailable'?'El envío directo está temporalmente ocupado. Referencia: '+payload.requestId+'. Puedes utilizar correo o WhatsApp.':'No se ha confirmado la recepción. Referencia: '+payload.requestId+'. Conserva la referencia y usa correo o WhatsApp si lo necesitas.';
  }catch{status.textContent='No se ha confirmado la recepción. Referencia: '+payload.requestId+'. Puedes utilizar correo o WhatsApp.';}
  finally{busy=false;button.disabled=false;}
 });
}
