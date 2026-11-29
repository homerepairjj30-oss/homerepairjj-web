const clean=s=>String(s??'').replace(/[\u0000-\u001F\u007F]/g,' ').trim();
export function personalRequestLinks({summary,name,phone,email,consent,requestId}={}){
 name=clean(name);phone=clean(phone);email=clean(email);
 const fail=error=>({ok:false,error});
 if(consent!==true)return fail('Autoriza el contacto antes de continuar.');
 if(!name||name.length>100||(!email&&!phone))return fail('Indica tu nombre y al menos un teléfono o correo.');
 if(phone&&(phone.length>30||!/^[+0-9 ()-]+$/.test(phone)||phone.replace(/\D/g,'').length<7||phone.replace(/\D/g,'').length>15))return fail('Comprueba el teléfono.');
 if(email&&(email.length>150||! /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)))return fail('Comprueba el correo.');
 if(typeof summary!=='string'||!summary.trim()||summary.length>12000)return fail('Prepara de nuevo la solicitud.');
 if(requestId!==undefined && (typeof requestId!=='string'||! /^[a-zA-Z0-9_-]{22,80}$/.test(requestId)))return fail('Referencia de solicitud inválida.');
 const msg=(requestId?'Referencia JJ: '+requestId+'\n':'')+summary+'\n\nSOLICITUD PERSONALIZADA\nNombre: '+name+(phone?'\nTeléfono: '+phone:'')+(email?'\nCorreo: '+email:'')+'\nAutorizo el contacto para responder a esta solicitud.';
 return {ok:true,mail:'mailto:home.repair.jj30@gmail.com?subject='+encodeURIComponent('Solicitud personalizada Home Repair JJ')+'&body='+encodeURIComponent(msg),whatsapp:'https://wa.me/34614064358?text='+encodeURIComponent(msg)};
}
