import {webAnalyticsConfig} from './jj-web-analytics-config.mjs?v=20261223';
import {createWebAnalytics} from './jj-web-analytics.mjs?v=20261223';
const safeStorage=k=>{try{return globalThis[k]}catch{return null}};
const client=createWebAnalytics({
 config:webAnalyticsConfig,fetcher:(...args)=>fetch(...args),
 local:safeStorage('localStorage'),session:safeStorage('sessionStorage'),
 uuid:()=>globalThis.crypto?.randomUUID?.()
});
export function trackWebActivity(kind,options){
 return client.record(kind,options).catch(()=>false);
}
function init(){
 if(!client.isConfigured())return;
 const legal=/\/(privacidad|cookies)\.html$/.test(location.pathname);
 let counted=false;
 function initial(){
  if(legal||counted||client.getChoice()!=='accepted')return;
  counted=true;
  void trackWebActivity('page_view');
  if(location.pathname.endsWith('/asistente.html'))void trackWebActivity('jj_open');
 }
 if(!legal)document.addEventListener('click',e=>{
  if(e.target?.closest?.('a[data-jj-track-contact]'))void trackWebActivity('contact_open');
 });
 const style=document.createElement('style');
 style.textContent=`
 #jjAnalyticsPanel{box-sizing:border-box;position:fixed;left:14px;bottom:max(14px,env(safe-area-inset-bottom));z-index:10001;width:min(398px,calc(100vw - 28px));max-height:62dvh;overflow:auto;padding:17px 19px;background:#fffdf7;color:#273620;border:1px solid #d6d9ce;border-radius:17px;box-shadow:0 10px 32px #26312633;font:15px/1.4 system-ui,sans-serif}
 #jjAnalyticsPanel[hidden]{display:none}#jjAnalyticsPanel strong{font-size:17px}
 #jjAnalyticsPanel p{color:inherit;margin:5px 0 12px;font:inherit}
 #jjAnalyticsPanel a{color:inherit;text-decoration:underline}
 #jjAnalyticsPanel div{display:flex;gap:10px}
 #jjAnalyticsPanel button{flex:1;margin:0;padding:10px 6px;border-radius:10px;background:#405b36;color:white;border:0;cursor:pointer;font:inherit;font-weight:600;min-height:44px}
 #jjAnalyticsSettings{display:inline-block;width:auto;margin:0;padding:4px;background:none;border:0;text-decoration:underline;cursor:pointer;color:inherit;font:inherit}
 #jjAnalyticsPanel button:focus-visible,#jjAnalyticsSettings:focus-visible{outline:3px solid #b7a274;outline-offset:3px}
 @media(max-width:795px){body:has(#jjAnalyticsPanel:not([hidden])) #jj-widget{visibility:hidden}}
 `;
 document.head.append(style);
 const panel=document.createElement('aside');
 panel.id='jjAnalyticsPanel';
 panel.setAttribute('aria-label','Preferencias de estadísticas');
 panel.hidden=legal||client.getChoice()!=='unknown';
 panel.innerHTML='<strong>¿Permites estadísticas de uso?</strong><p>Home Repair JJ usa almacenamiento del navegador y Cloudflare para contar visitas, servicios consultados y clics, sin incluir tus datos de contacto. Puedes cambiarlo al pie de página. <a href="cookies.html#estadisticas">Más información</a></p><div><button type="button">Permitir</button><button type="button">Rechazar</button></div>';
 const [yes,no]=panel.querySelectorAll('button');
 const settings=document.createElement('button');
 settings.id='jjAnalyticsSettings';settings.type='button';
 settings.textContent='Preferencias de estadísticas';
 settings.addEventListener('click',()=>{panel.hidden=false;yes.focus()});
 const footer=document.querySelector('footer .legal-links,footer .footer-links')||document.querySelector('footer');
 (footer||document.body).append(settings);
 document.body.append(panel);
 function choose(value){
  client.setChoice(value);
  panel.hidden=true;
  if(value==='accepted')initial();
 }
 yes.onclick=()=>choose('accepted');
 no.onclick=()=>choose('denied');
 panel.addEventListener('keydown',e=>{if(e.key==='Escape'){choose('denied');settings.focus({preventScroll:true})}});
 window.addEventListener('storage',e=>{
  if(e.key!==null&&e.key!=='jj_analytics_consent_v1')return;
  client.changed();
  panel.hidden=legal||client.getChoice()!=='unknown';
 });
 window.addEventListener('pageshow',e=>{if(e.persisted){client.changed();panel.hidden=legal||client.getChoice()!=='unknown'}});
 initial();
}
if(typeof document!=='undefined'){
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});
 else init();
}
