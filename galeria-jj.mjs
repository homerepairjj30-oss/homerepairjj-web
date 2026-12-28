import {trabajos} from './trabajos-jj.mjs';

const servicios = new Map([
 ['fontanero','Fontanería'], ['electricista','Electricidad'], ['reformas-banos','Baños'],
 ['pintura-pladur','Pintura y pladur'], ['parquet-suelos','Parquet y suelos'],
 ['aire-acondicionado','Aire acondicionado'], ['puertas-muebles','Puertas y muebles'],
 ['ventanas-persianas','Ventanas y persianas']
]);
const foto = path => typeof path==='string' && /^trabajos\/[a-z0-9-]+\.(webp|avif|jpe?g)$/.test(path);
const texto = value => typeof value==='string' && value.trim().length>0;
export function valida(t){
 return Boolean(t && servicios.has(t.servicio) && texto(t.titulo) && texto(t.descripcion) &&
  foto(t.despues) && texto(t.altDespues) &&
  (!t.antes || (foto(t.antes) && texto(t.altAntes) && t.antes!==t.despues)));
}
function montar(ancla, obras){
 const root=document.createElement('section');
 root.className='jj-galeria wrap';
 root.setAttribute('aria-label','Trabajos realizados');
 root.innerHTML=`
  <div class="section-head"><div><div class="eyebrow">Trabajos realizados</div><h2>Antes y después</h2></div>
  <div class="jg-filtros" role="group" aria-label="Filtrar por servicio"></div></div>
  <div class="jg-visor">
   <div class="jg-marco">
    <img class="jg-fin" alt=""><img class="jg-inicio" alt="">
    <span class="jg-etiqueta">Antes</span><span class="jg-etiqueta jg-derecha">Después</span>
    <div class="jg-linea" aria-hidden="true"></div>
    <input type="range" min="0" max="100" value="50" aria-label="Porcentaje visible del antes">
   </div>
   <div class="jg-barra">
    <div class="jg-modos" role="group" aria-label="Vista del trabajo">
     <button type="button" data-vista="antes">Antes</button>
     <button type="button" data-vista="ambas">Comparar</button>
     <button type="button" data-vista="despues">Después</button>
    </div>
    <button type="button" class="jg-ampliar">Ampliar</button>
   </div>
  </div>
  <div class="jg-pie">
   <div aria-live="polite" aria-atomic="true"><small></small><h3></h3><p></p></div>
   <div class="jg-pasos"><button type="button" aria-label="Trabajo anterior">←</button>
   <button type="button" aria-label="Trabajo siguiente">→</button></div>
   <a class="button">Quiero un presupuesto similar</a>
  </div>
  <dialog aria-label="Trabajo ampliado"></dialog>`;
 const find=selector=>root.querySelector(selector);
 const visor=find('.jg-visor'), marco=find('.jg-marco'), rango=find('input');
 const antes=find('.jg-inicio'), despues=find('.jg-fin'), dialog=find('dialog');
 const ampliar=find('.jg-ampliar'), filtros=find('.jg-filtros'), pasos=find('.jg-pasos');
 let lista=obras, indice=0;
 function mover(){
  marco.style.setProperty('--pos',rango.value+'%');
  rango.setAttribute('aria-valuetext',rango.value+' % del antes');
 }
 function vista(tipo){
  marco.dataset.vista=tipo;
  for(const b of find('.jg-modos').children)b.setAttribute('aria-pressed',String(tipo===b.dataset.vista));
  if(tipo==='ambas'){rango.value=50;mover()}
 }
 rango.oninput=mover;
 for(const b of find('.jg-modos').children)b.onclick=()=>vista(b.dataset.vista);
 function mostrar(i){
  indice=(i+lista.length)%lista.length;
  const t=lista[indice];
  find('small').textContent=servicios.get(t.servicio)+' · '+(indice+1)+' de '+lista.length;
  find('h3').textContent=t.titulo;
  find('p').textContent=t.descripcion;
  find('a').href='asistente.html#'+t.servicio;
  pasos.hidden=lista.length<2;
  for(const [img,src,alt] of [[despues,t.despues,t.altDespues],[antes,t.antes,t.altAntes]]){
   img.alt=alt||'';
   img.loading='lazy';
   if(src)img.src=src;else img.removeAttribute('src');
  }
  find('.jg-modos').hidden=!t.antes;
  vista(t.antes?'ambas':'despues');
  root.querySelector('.jg-derecha').textContent=t.antes?'Después':'Resultado';
  ampliar.hidden=typeof dialog.showModal!=='function';
 }
 antes.onerror=()=>{
  if(!antes.hasAttribute('src'))return;
  find('.jg-modos').hidden=true;
  vista('despues');
 };
 despues.onerror=()=>{
  if(dialog.open)dialog.close();
  const perdida=lista[indice];
  obras=obras.filter(t=>t!==perdida);
  if(!obras.length){root.remove();return}
  filtrar('');
 };
 pasos.firstElementChild.onclick=()=>mostrar(indice-1);
 pasos.lastElementChild.onclick=()=>mostrar(indice+1);
 function filtrar(servicio){
  lista=obras.filter(t=>!servicio||t.servicio===servicio);
  for(const b of filtros.children){
   b.hidden=!!b.value&&!obras.some(t=>t.servicio===b.value);
   b.setAttribute('aria-pressed',String(b.value===servicio));
  }
  mostrar(0);
 }
 const tipos=new Set(obras.map(t=>t.servicio));
 if(tipos.size>1){
  for(const id of ['',...tipos]){
   const b=document.createElement('button');
   b.type='button'; b.value=id;b.textContent=servicios.get(id)||'Todos';
   b.onclick=()=>filtrar(id);filtros.append(b);
  }
 }else filtros.hidden=true;
 ampliar.onclick=()=>{
  if(dialog.open){dialog.close();return}
  dialog.append(visor);ampliar.textContent='Cerrar';dialog.showModal();ampliar.focus();
 };
 dialog.onclose=()=>{
  find('.jg-pie').before(visor);ampliar.textContent='Ampliar';ampliar.focus({preventScroll:true});
 };
 filtrar('');
 ancla.before(root);
}
const publicadas=trabajos.filter(valida);
if(publicadas.length && typeof document!=='undefined'){
 const ancla=document.getElementById('trabajos');
 if(ancla){
  const estilo=document.createElement('link');
  estilo.rel='stylesheet';estilo.href='galeria-jj.css';
  estilo.onload=()=>montar(ancla,publicadas);
  document.head.append(estilo);
 }
}
