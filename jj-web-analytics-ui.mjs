import {webAnalyticsConfig} from './jj-web-analytics-config.mjs';
import {createWebAnalytics} from './jj-web-analytics.mjs';

// Solo monta la interfaz cuando hay una ruta de analítica verificada.
// En el despliegue actual el módulo permanece apagado: ni cookies ni peticiones.
const safeStorage=key=>{try{return globalThis[key]??null;}catch{return null;}};
const client=createWebAnalytics({
 config:webAnalyticsConfig,
 fetcher:(...args)=>fetch(...args),
 local:safeStorage('localStorage'),
 session:safeStorage('sessionStorage'),
 uuid:()=>globalThis.crypto?.randomUUID?.()
});

export function trackWebActivity(kind,options){
 // No incluir aquí nunca nombres, teléfonos, texto libre ni referencias comerciales.
 return client.record(kind,options);
}

function collectInitialEvents(){
 void client.record('page_view');
 if(location.pathname.endsWith('/asistente.html'))void client.record('jj_open');
}

function initializeConsentUI(){
 if(!client.isConfigured()||typeof document==='undefined'||!document.body)return;
 // El clic abre un canal externo; NO equivale a una consulta enviada.
 // Sin receptor configurado o sin consentimiento, record() no transmite nada.
 document.addEventListener('click',event=>{
  if(event.target?.closest?.('a[data-jj-track-contact]'))void client.record('contact_open');
 });
 const styles=document.createElement('style');
 styles.textContent=`#jjAnalyticsPanel{position:fixed;left:16px;bottom:16px;z-index:9800;width:min(380px,calc(100vw - 32px));padding:16px;background:#fff;color:#243126;border:1px solid #d6d9ce;border-radius:16px;box-shadow:0 12px 32px #26312635;font:15px/1.45 system-ui,sans-serif}
 #jjAnalyticsPanel[hidden]{display:none}#jjAnalyticsPanel p{margin:0 0 12px}#jjAnalyticsPanel button{display:inline-block;margin:4px 8px 0 0;padding:10px 12px;border-radius:10px;background:#495c40;color:#fff;border:0;cursor:pointer;font:inherit}
 #jjAnalyticsPanel button.secondary{background:#e8ebdf;color:#253126}#jjAnalyticsPanel button:focus-visible,#jjAnalyticsSettings:focus-visible{outline:3px solid #b7a274;outline-offset:3px}
 #jjAnalyticsSettings{background:none;color:inherit;border:0;text-decoration:underline;font:inherit;cursor:pointer;padding:4px 0}`;
 document.head.append(styles);
 const panel=document.createElement('aside');
 panel.id='jjAnalyticsPanel';
 panel.setAttribute('role','region');
 panel.setAttribute('aria-label','Preferencias de estadísticas');
 panel.hidden=client.getChoice()!=='unknown';
 const heading=document.createElement('p');
 const bold=document.createElement('strong');bold.textContent='¿Permites estadísticas anónimas?';
 heading.append(bold);
 const explanation=document.createElement('p');
 explanation.textContent='Nos ayudan a conocer visitas y uso de JJ. No recogemos datos de contacto ni textos de solicitudes para estas métricas. Puedes cambiar tu elección.';
 const yes=document.createElement('button');yes.type='button';yes.textContent='Permitir';
 const no=document.createElement('button');no.type='button';no.className='secondary';no.textContent='Rechazar';
 yes.addEventListener('click',()=>{if(client.setChoice('accepted'))collectInitialEvents();panel.hidden=true;});
 no.addEventListener('click',()=>{client.setChoice('denied');panel.hidden=true;});
 panel.append(heading,explanation,yes,no);
 document.body.append(panel);
 const settings=document.createElement('button');
 settings.id='jjAnalyticsSettings';
 settings.type='button';
 settings.textContent='Preferencias de estadísticas';
 settings.addEventListener('click',()=>{panel.hidden=false;yes.focus();});
 const footer=document.querySelector('footer');
 if(footer)footer.append(document.createTextNode(' · '),settings);
 else document.body.append(settings);
 if(client.getChoice()==='accepted')collectInitialEvents();
}

if(typeof document!=='undefined'){
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',initializeConsentUI,{once:true});
 else initializeConsentUI();
}
