// Lectura pública, sin credenciales ni formularios, para comprobar qué web se
// entrega realmente por Cloudflare y que el destino autorizado está disponible.
export const siteOrigin='https://homerepairjj.es';
export const workerUrl='https://jj-receptor-pruebas.home-repair-jj30-cd4.workers.dev/v1/requests';

async function readOnly(fetcher,url){
 try{
  const response=await fetcher(url,{
   method:'GET',redirect:'error',cache:'no-store',credentials:'omit',
   referrerPolicy:'no-referrer',signal:AbortSignal.timeout(12000)
  });
  return {status:response.status,text:(await response.text()).slice(0,250000)};
 }catch{
  return {status:0,text:''};
 }
}

export async function inspectPublicReadiness({fetcher=fetch}={}){
 if(typeof fetcher!=='function')throw Error('fetcher_required');
 const checks=[];
 const check=(name,ok)=>checks.push({name,ok:ok===true});
 const [home,assistant,contact,secure,analytics,worker]=await Promise.all([
  readOnly(fetcher,siteOrigin+'/'),
  readOnly(fetcher,siteOrigin+'/asistente.html'),
  readOnly(fetcher,siteOrigin+'/contacto.html'),
  readOnly(fetcher,siteOrigin+'/jj-secure-delivery-config.mjs'),
  readOnly(fetcher,siteOrigin+'/jj-web-analytics-config.mjs'),
  readOnly(fetcher,workerUrl)
 ]);
 check('web_principal_accesible',home.status===200&&/Home Repair JJ/.test(home.text));
 check('version_actual_de_la_portada',home.status===200&&/jj-web-analytics-ui\.mjs/.test(home.text));
 check('portada_con_presupuesto_visible',home.status===200&&/Pedir presupuesto con JJ/.test(home.text)&&/data-jj-track-contact/.test(home.text));
 check('asistente_jj_accesible',assistant.status===200&&/id="contactForm"/.test(assistant.text)&&/jj-secure-delivery-config\.mjs/.test(assistant.text));
 // Detecta una versión antigua en la caché incluso si el botón ya estaba activo.
 const summary=assistant.text.match(/prepareSecureRequest\(\s*\{[\s\S]*?\bmaterials\s*:([\s\S]*?),\s*waste\s*:/)?.[1]??'';
 check('asistente_con_prevision_de_suministro',assistant.status===200&&
  /de suministro sin IVA/i.test(summary)&&/euro\(\s*mats\.amount\s*\)/.test(summary));
 check('contacto_con_acceso_a_jj',contact.status===200&&/Preparar una valoración con JJ/.test(contact.text));
 check('contacto_directo_telefono_y_whatsapp',contact.status===200&&/href="tel:\+34614064358"/.test(contact.text)&&/Escribir por WhatsApp/.test(contact.text)&&/data-jj-track-contact/.test(contact.text));
 check('envio_directo_con_destino_jj',secure.status===200&&/enabled\s*:\s*true\b/.test(secure.text)&&
  secure.text.includes("endpoint:'"+workerUrl+"'")&&assistant.text.includes('id="remoteConsent"')&&assistant.text.includes('id="sendSecure"'));
 const measurement=workerUrl.replace('/requests','/analytics');
 const disabled=/enabled\s*:\s*false\b/.test(analytics.text)&&/endpoint\s*:\s*''/.test(analytics.text);
 const consent=/enabled\s*:\s*true\b/.test(analytics.text)&&analytics.text.includes("endpoint:'"+measurement+"'")&&/consentVersion\s*:\s*1\b/.test(analytics.text);
 check('estadisticas_solo_destino_propio_o_apagadas',analytics.status===200&&(disabled||consent));
 let workerEnabled=false;
 if(worker.status===200){
  try{workerEnabled=JSON.parse(worker.text)?.receptorActivo===true;}catch{}
 }
 check('receptor_clientes_disponible',workerEnabled);
 return {ok:checks.every(x=>x.ok),checks,
  note:'La comprobación es solo de lectura. NO valida Turnstile, escritura Firebase, avisos móviles ni estadísticas reales.'};
}

const cli=process.argv[1]&&import.meta.url.endsWith('/'+process.argv[1].split(/[\\/]/).pop());
if(cli){
 const report=await inspectPublicReadiness();
 for(const row of report.checks)console.log((row.ok?'OK  ':'FAIL')+' '+row.name);
 console.log(report.note);
 if(!report.ok)process.exitCode=1;
}
