import {submitWebRequest} from './browser-submit.mjs';
import {validateRequest} from './jj-web-request-core.mjs';
// Private browser controller candidate. No network activity until explicit submit.
export function createFormController({endpoint,challenge,resetChallenge,fetcher=fetch}={}){
 if(typeof challenge!=='function'||typeof resetChallenge!=='function')throw Error('missing_challenge');
 let busy=false,confirmed=null;
 return {async submit(input){
  if(busy)return {ok:false,error:'busy'};
  let payload;
  try{
   payload=validateRequest(input);
   for(const k of ['condition','materials','waste']){
    const v=input[k]??'';if(typeof v!=='string'||v.length>100||/[\u0000-\u001f\u007f]/.test(v))throw Error('invalid_field');
    payload[k]=v.trim();
   }
   if(!payload.notes)throw Error('missing_notes');
  }catch{return {ok:false,error:'validation'};}
  const snapshot=JSON.stringify(payload);
  if(confirmed&&confirmed.id===payload.requestId)return confirmed.snapshot===snapshot?{ok:true,id:confirmed.id}:{ok:false,error:'reference_conflict'};
  busy=true;
  try{
   const token=await challenge();
   const result=await submitWebRequest({endpoint,payload,token,fetcher});
   if(result.ok)confirmed={id:result.id,snapshot};
   return result;
  }catch{return {ok:false,error:'not_confirmed'};}
  finally{try{await resetChallenge();}catch{}busy=false;}
 }};
}
// Explicit Turnstile widget adapter. Site key is public; secret stays on Worker.
// Invoke only after the customer chooses automatic delivery and accepts notice.
export function createTurnstileChallenge({api,container,sitekey,timeoutMs=120000}={}){
 if(!api||typeof api.render!=='function'||typeof api.execute!=='function'||typeof api.remove!=='function'||!container||typeof sitekey!=='string'||!sitekey.trim())throw Error('invalid_widget_config');
 let widget=null,pending=null;
 function reset(){
  if(pending){pending.reject(Error('cancelled'));clearTimeout(pending.timer);pending=null;}
  if(widget!==null){const id=widget;widget=null;api.remove(id);}
 }
 function run(){
  if(pending)return Promise.reject(Error('busy'));
  reset();
  return new Promise((resolve,reject)=>{
   const state={reject,timer:null};pending=state;
   function finish(ok,value){
    if(pending!==state)return;
    clearTimeout(state.timer);pending=null;ok?resolve(value):reject(Error('challenge_failed'));
   }
   state.timer=setTimeout(()=>finish(false),timeoutMs);
   try{
    widget=api.render(container,{sitekey,action:'jj_request',execution:'execute',appearance:'interaction-only',callback:t=>finish(typeof t==='string'&&!!t,t),'error-callback':()=>{finish(false);return true;},'expired-callback':()=>finish(false),'timeout-callback':()=>finish(false)});
    api.execute(widget);
   }catch{finish(false);}
  });
 }
 return {run,reset};
}
