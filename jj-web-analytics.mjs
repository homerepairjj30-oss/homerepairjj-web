// Estadísticas opcionales de primera parte. Nunca recopilan datos de contacto,
// texto libre, localidad, precio, IP, ni identificadores de clientes.
const kinds=new Set(['page_view','jj_open','quote_preview','contact_open','category_interest']);
const categories=new Set(['Baño','Cocina','Fontanería','Electricidad','Pintura y pladur','Parquet y suelos','Climatización','Puertas y muebles','Ventanas y persianas','Otros trabajos']);
const opaque=id=>typeof id==='string'&&/^[a-zA-Z0-9_-]{22,80}$/.test(id);
const CONSENT_KEY='jj_analytics_consent_v1',SESSION_KEY='jj_analytics_session_v1';

export function isWebAnalyticsConfigured(config){
 if(!config||config.enabled!==true||config.consentVersion!==1)return false;
 try{
  const url=new URL(config.endpoint);
  return url.protocol==='https:'&&url.pathname==='/v1/analytics'&&
   !!url.hostname&&!url.username&&!url.password&&!url.search&&!url.hash;
 }catch{return false;}
}

// Las dependencias se inyectan para poder probar consentimiento y red sin navegador.
export function createWebAnalytics({config,fetcher,local,session,uuid}={}){
 const active=isWebAnalyticsConfigured(config);
 let fallback=null,temporarySession=null;
 const read=(store,key)=>{try{return store?.getItem(key)??null}catch{return null}};
 const save=(store,key,value)=>{
  try{store?.setItem(key,value);return store?.getItem(key)===value}catch{return false}
 };
 const remove=(store,key)=>{try{store?.removeItem(key)}catch{}};
 const forget=()=>{temporarySession=null;remove(session,SESSION_KEY)};
 function getChoice(){
  if(!active)return 'unavailable';
  try{
   const choice=JSON.parse(fallback??read(local,CONSENT_KEY));
   if(['accepted','denied'].includes(choice?.value)&&Number.isSafeInteger(choice.until)&&choice.until>Date.now())return choice.value;
  }catch{}
  return 'unknown';
 }
 function setChoice(value){
  if(!active||!['accepted','denied'].includes(value))return false;
  const entry=JSON.stringify({value,until:Date.now()+180*86400000});
  if(!save(local,CONSENT_KEY,entry)){remove(local,CONSENT_KEY);fallback=entry}
  else fallback=null;
  if(value==='denied')forget();
  return true;
 }
 function changed(){fallback=null;if(getChoice()!=='accepted')forget()}
 const getSession=()=>{
  const day=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Madrid',dateStyle:'short'}).format(Date.now());
  let record=temporarySession;
  if(!record)try{record=JSON.parse(read(session,SESSION_KEY))}catch{}
  if(!opaque(record?.id)||record.day!==day){
   const id=uuid?.();
   if(!opaque(id))return null;
   record={day,id};
   save(session,SESSION_KEY,JSON.stringify(record));
  }
  temporarySession=record;
  return record.id;
 };
 const record=async(kind,{category}={})=>{
  if(getChoice()!=='accepted'||!kinds.has(kind)||
    (kind==='category_interest'&&!categories.has(category))||
    (kind!=='category_interest'&&category!==undefined)||
    typeof fetcher!=='function')return false;
  const sessionId=getSession(),eventId=uuid?.();
  if(!opaque(sessionId)||!opaque(eventId))return false;
  const data={eventId,sessionId,kind,consent:true};
  if(kind==='category_interest')data.category=category;
  try{
   const response=await fetcher(config.endpoint,{
    method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify(data),credentials:'omit',cache:'no-store',
    redirect:'error',referrerPolicy:'no-referrer',keepalive:true,
    signal:AbortSignal.timeout(10000)
   });
   if(!response?.ok)return false;
   const receipt=await response.json();
   return receipt?.received===true&&receipt.eventId===eventId;
  }catch{return false;}
 };
 return Object.freeze({getChoice,setChoice,changed,record,isConfigured:()=>active});
}
