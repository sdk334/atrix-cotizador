'use strict';
const byId = id => document.getElementById(id);
const catalog = [
  ['Olivo','Ramas de olivo en verde salvia.','Dos solapas con una corona de hojas y tarjeta de 12 × 17 cm a doble cara.'],
  ['Umbral','Geometría en azul petróleo.','Dos solapas de inspiración art déco y tarjeta de 12 × 17 cm a doble cara.'],
  ['Luna','Luna y estrellas en tono vino.','Dos solapas con motivos celestes y tarjeta de 12 × 17 cm a doble cara.'],
  ['Dalia','Encaje floral con bolsillo interior.','Carpeta con invitación de 12 × 17 cm y tarjetas de información y confirmación.']
];
const form=byId('request'), fields=form.elements, quote=byId('quote'), gallery=byId('gallery');
let kind='', activeModel='', readVersion=0;
const imgSrc=name=>'./media/'+name.toLowerCase()+'.webp';
for(const [name,short,detail] of catalog){
 const el=document.createElement('article');
 el.className='product';
 el.innerHTML='<button class="zoom" aria-label="Ampliar '+name+'"><img class="'+name.toLowerCase()+'" src="'+imgSrc(name)+'" alt="Invitación '+name+'" loading="lazy"><svg><use href="#expand"/></svg></button><h3>'+name+'</h3><p>'+short+'</p><button class="action">Cotizar '+name+' <svg><use href="#arrow"/></svg></button>';
 el.querySelector('.zoom').onclick=()=>{
  activeModel=name;
  byId('galleryName').textContent=name;
  byId('galleryDescription').textContent=detail;
  byId('picture').src=imgSrc(name);byId('picture').alt='Vista abierta y cerrada de '+name;
  gallery.showModal();
 };
 el.querySelector('.action').onclick=()=>start('boda',name);
 byId('products').append(el);
 fields.model.add(new Option(name,name));
}
byId('pick').onclick=()=>{gallery.close();start('boda',activeModel)};
function menu(open){
 byId('menu').classList.toggle('visible',open);
 byId('toggle').setAttribute('aria-expanded',open);
}
byId('toggle').onclick=()=>menu(!byId('menu').classList.contains('visible'));
document.querySelectorAll('header a').forEach(a=>a.onclick=()=>menu(false));
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});
for(const d of [gallery,quote]){
 d.querySelector('.close').onclick=()=>d.close();
 d.addEventListener('click',e=>{
  const r=d.getBoundingClientRect();
  if(e.target===d&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))d.close();
 });
}
const formats=()=>{
 const wedding=kind==='boda', cut=!wedding&&fields.task.selectedIndex===3;
 const digital=!wedding&&!cut;
 byId('material').hidden=!cut;
 byId('deliveryWrap').hidden=byId('qtyWrap').hidden=digital;
 fields.qty.disabled=fields.delivery.disabled=digital;
 byId('qtyWrap').parentNode.classList.toggle('single',digital);
 byId('describe').textContent=wedding?'Color y detalles adicionales (opcional)':cut?'¿Qué quieres cortar o grabar?':'Describe tu idea';
 fields.notes.placeholder=wedding?'Ej. Cartulina vino y detalles dorados.':cut?'Ej. Adornos con el nombre de cada invitado.':'Ej. Quiero convertir un dibujo de flores en un SVG para corte láser.';
 fields.notes.required=!wedding;
 const selected=catalog.find(item=>item[0]===fields.model.value);
 byId('sample').hidden=!selected;
 if(selected){
  byId('sample').querySelector('img').src=imgSrc(selected[0]);
  byId('sample').querySelector('img').alt='Modelo '+selected[0];
  byId('sample').querySelector('p').textContent=selected[2];
 }
};
fields.task.onchange=fields.model.onchange=formats;
const fileDefault=byId('fileHint').textContent;
function edit(){
 byId('step').textContent='Solicitud de cotización';
 byId('quoteTitle').textContent=kind==='boda'?'Invitaciones de boda':'Diseño SVG';
 byId('review').hidden=true;form.hidden=false;
 quote.scrollTop=0;
}
function start(next,model){
 if(kind!==next){
  form.reset();readVersion++;byId('fileHint').textContent=fileDefault;
  fields.size.dataset.auto='';fields.notes.setCustomValidity('');
  kind=next;
  fields.qty.value=kind==='boda'?'':'1';
  fields.qty.placeholder='Ej. 50';
 }
 if(model)fields.model.value=model;
 const today=new Date();
 fields.when.min=new Date(today.getTime()-today.getTimezoneOffset()*60000).toISOString().slice(0,10);
 byId('svgFields').disabled=byId('svgFields').hidden=kind!=='svg';
 byId('weddingFields').disabled=byId('weddingFields').hidden=kind!=='boda';
 edit();formats();quote.showModal();quote.scrollTop=0;
}
document.querySelectorAll('[data-start]').forEach(b=>b.onclick=()=>start(b.dataset.start));
function mm(value){
 const u=/^\s*(\d+(?:\.\d+)?)\s*(mm|cm|in|pt|pc|px)?\s*$/i.exec(value||'');
 if(!u)return null;
 const n=Number(u[1])*({mm:1,cm:10,in:25.4,pt:25.4/72,pc:25.4/6,px:25.4/96})[(u[2]||'px').toLowerCase()];
 return n>=.01&&Number.isFinite(n)?+n.toFixed(2):null;
}
byId('file').onchange=async e=>{
 const rev=++readVersion,file=e.target.files[0],hint=byId('fileHint');
 if(fields.size.value===fields.size.dataset.auto)fields.size.value='';
 fields.size.dataset.auto='';hint.textContent=fileDefault;
 if(!file)return;
 try{
  if(file.size>5*1024*1024||!file.name.toLowerCase().endsWith('.svg'))throw Error();
  const src=await file.text();
  if(rev!==readVersion)return;
  if(/<!DOCTYPE|<!ENTITY/i.test(src))throw Error();
  const doc=new DOMParser().parseFromString(src,'image/svg+xml'),root=doc.documentElement;
  if(root.localName!=='svg'||doc.querySelector('parsererror'))throw Error();
  const w=mm(root.getAttribute('width')),h=mm(root.getAttribute('height'));
  if(!w||!h)throw Error();
  const size=w+' × '+h+' mm';
  if(!fields.size.value){fields.size.value=size;fields.size.dataset.auto=size}
  hint.textContent='Lienzo de '+size+'. Verifica la medida final de la pieza y adjunta el SVG en Messenger.';
 }catch{
  if(rev===readVersion)hint.textContent='No pudimos leer el tamaño del lienzo. Escribe las medidas si las conoces y adjunta el SVG en Messenger.';
 }
};
fields.notes.oninput=()=>fields.notes.setCustomValidity('');
form.onsubmit=e=>{
 e.preventDefault();
 const v=name=>fields[name].value.trim();
 const wedding=kind==='boda';
 if(!wedding&&!v('notes')){
  fields.notes.setCustomValidity('Cuéntanos brevemente qué necesitas.');fields.notes.reportValidity();return;
 }
 const msg=['¡Hola, atrix! Me gustaría cotizar '+(wedding?'invitaciones de boda.':'un proyecto de diseño SVG.')];
 const line=(title,val)=>{if(val)msg.push(title+' · '+val)};
 if(wedding){
  line('Modelo',v('model')||'Quiero asesoría');line('Presentación',v('finish'));
 }else{
  line('Servicio',v('task'));line('Medidas',v('size'));
  if(!byId('material').hidden)line('Material',v('material'));
  if(byId('file').files.length)line('Archivo de referencia',byId('file').files[0].name);
 }
 if(!fields.qty.disabled){line('Cantidad',v('qty'));line('Entrega',v('delivery'))}
 if(v('when'))line('Fecha deseada',v('when').split('-').reverse().join('/'));
 line('Detalles',v('notes'));msg.push('¿Me pueden confirmar el precio en pesos y el tiempo de entrega?');
 byId('summary').value=msg.join('\n');byId('feedback').textContent='';
 byId('step').textContent='Último paso';byId('quoteTitle').textContent='Tu solicitud';
 form.hidden=true;byId('review').hidden=false;quote.scrollTop=0;byId('copy').focus({preventScroll:true});
};
byId('copy').onclick=async()=>{
 const t=byId('summary');
 let copied=false;
 try{await navigator.clipboard.writeText(t.value);copied=true}
 catch{t.focus();t.select();try{copied=document.execCommand('copy')}catch{}}
 byId('feedback').textContent=copied?'Texto copiado. Abre Messenger, pégalo y envíalo.':'Selecciona y copia el texto de arriba para pegarlo en Messenger.';
};
byId('edit').onclick=()=>{edit();(kind==='boda'?fields.model:fields.task).focus()};

