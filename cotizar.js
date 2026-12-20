'use strict';
const byId = id => document.getElementById(id);
const catalog = [
  ['Olivo','Ramas de olivo en verde salvia.','Dos solapas con una corona de hojas y tarjeta de 12 × 17 cm a doble cara.'],
  ['Umbral','Geometría en azul petróleo.','Dos solapas de inspiración art déco y tarjeta de 12 × 17 cm a doble cara.'],
  ['Luna','Luna y estrellas en tono vino.','Dos solapas con motivos celestes y tarjeta de 12 × 17 cm a doble cara.'],
  ['Dalia','Encaje floral con bolsillo interior.','Carpeta con invitación de 12 × 17 cm y tarjetas de información y confirmación.'],
  ['Palma','Hojas de palma caladas en madera.','Invitación plana de 12 × 17 cm en madera o MDF de 3 mm con follaje calado y texto grabado a láser.']
];
const form=byId('request'),fields=form.elements,params=new URLSearchParams(location.search);
const wedding=params.get('tipo')!=='svg',book=byId('book'),desk=document.querySelector('.desk');
const prefersStill=matchMedia('(prefers-reduced-motion: reduce)');
const v=key=>fields[key].value.trim();
const colors=[['Vino','#751734'],['Azul petróleo','#173c4b'],['Verde salvia','#68785f'],['Rosa antiguo','#b76f72'],['Terracota','#a45138'],['Grafito','#383a44'],['MDF natural','#d8b07a'],['Nogal claro','#a87549']];
const defaults={Dalia:0,Luna:0,Umbral:1,Olivo:2,Palma:6};
const initial=catalog.find(([name])=>name.toLowerCase()===(params.get('modelo')||'').toLowerCase());
fields.model.value=initial?initial[0]:'Dalia';
byId(wedding?'weddingLink':'svgLink').setAttribute('aria-current','page');
document.title=(wedding?'Cotiza tus invitaciones':'Cotiza tu diseño SVG')+' · atrix';
byId('svgFields').hidden=byId('svgFields').disabled=wedding;
byId('svgName').hidden=byId('svgName').querySelector('input').disabled=wedding;
byId('finish').hidden=!wedding;
desk.hidden=!wedding;
document.querySelector('.modes').hidden=!wedding;
document.querySelector('.blueprint').hidden=wedding;
byId('studio').classList.toggle('dark',!wedding);
if(wedding){fields.qty.value='';fields.qty.placeholder='Ej. 50'}
const today=new Date();
fields.when.min=new Date(today.getTime()-today.getTimezoneOffset()*60000).toISOString().slice(0,10);
let page=wedding?0:1,readVersion=0,timer,mode='closed',colorNumber=0;
const preview=byId('preview');
function fit(node,text,limit,original){
 node.textContent=text;
 node.setAttribute('font-size',original);
 const width=node.getComputedTextLength();
 if(width>limit)node.setAttribute('font-size',original*limit/width);
}
function personalize(){
 if(!wedding){
  if(!byId('fileView').hidden)return;
  const word=v('engrave')||'Valentina';
  byId('engraving').removeAttribute('textLength');
  fit(byId('engraving'),word,143,42);
  fit(byId('measure'),v('size')||'10 × 10 cm',350,14);
  return;
 }
 const model=v('model')||'Dalia',isPalma=model==='Palma',long=model==='Dalia'||isPalma||mode==='detail';
 const size=isPalma?12.8:['Luna','Dalia'].includes(model)?17:14;
 const firstRaw=v('first')||'Elena',secondRaw=v('second')||'Mateo';
 fit(byId('firstText'),isPalma?firstRaw.toUpperCase():firstRaw,isPalma?74:long?92:47,size);
 fit(byId('lastText'),isPalma?secondRaw.toUpperCase():secondRaw,isPalma?74:long?92:47,size);
 fit(byId('venueText'),v('venue')||'Jardín Magnolia',isPalma?72:76,isPalma?5.9:6.7);
 const date=new Date((v('event')||'2027-10-16')+'T12:00:00');
 byId('weekday').textContent=date.toLocaleDateString('es-MX',{weekday:'long'}).toUpperCase();
 fit(byId('eventText'),date.toLocaleDateString('es-MX',{day:'numeric',month:'long',year:'numeric'}),isPalma?82:95,isPalma?6.4:7.6);
}
function view(next){
 clearTimeout(timer);mode=next;desk.dataset.mode=mode;
 document.querySelectorAll('.modes button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===next));
 personalize();
}
document.querySelectorAll('.modes button').forEach(b=>b.onclick=()=>view(b.dataset.mode));
function unfold(){
 if(prefersStill.matches){view('open');return}
 const wasOpen=desk.dataset.mode!=='closed'&&desk.dataset.mode;
 view('closed');
 timer=setTimeout(()=>view('open'),wasOpen?1380:600);
}
byId('replay').onclick=()=>{
 if(wedding)unfold();
 else{
  const trace=byId('trace');
  trace.classList.remove('draw');void trace.getBoundingClientRect();trace.classList.add('draw');
 }
};
function paint(index){
 colorNumber=index;
 book.style.setProperty('--stock',colors[index][1]);
 byId('colorName').textContent=colors[index][0];
 document.querySelectorAll('[data-color]').forEach((b,i)=>b.setAttribute('aria-pressed',i===index));
}
colors.forEach(([name,color],i)=>{
 const b=document.createElement('button');b.type='button';b.dataset.color=i;
 b.style.backgroundColor=color;b.title=name;b.setAttribute('aria-label',name);
 b.onclick=()=>{paint(i);if(mode==='detail')view('open')};byId('swatches').append(b);
});
function chooseModel(){
 const key=v('model')||'Dalia',k=key.toLowerCase(),isPalma=key==='Palma';
 book.dataset.style=k;desk.classList.toggle('dalia',key==='Dalia');desk.classList.toggle('palma',isPalma);
 if(isPalma){
  book.style.setProperty('--palma-mask','url("./media/palma-mask.webp")');
  book.style.setProperty('--art','none');
 }else{
  for(const side of ['l','r'])book.style.setProperty('--'+side,'url("./media/'+k+'-'+(side==='r'&&k==='dalia'?'l':side)+'.webp")');
  book.style.setProperty('--art','url("./media/'+(k==='dalia'?'rosa0':k+'-arte')+'.webp")');
 }
 const labels=isPalma?['Mesa','Ángulo','Detalle']:['Cerrada','Abierta','Tarjeta'];
 document.querySelectorAll('.modes button').forEach((b,i)=>{b.textContent=labels[i]});
 if(byId('colorLabel'))byId('colorLabel').textContent=isPalma?'Tono de madera / material':'Color de la cubierta';
 byId('previewName').textContent=v('model')||'Ejemplo · Dalia';
 byId('info').textContent=catalog.find(([name])=>name===key)[2];
 paint(defaults[key]);unfold();
}
fields.model.onchange=chooseModel;
function illustrate(){
 if(wedding&&mode!=='detail')view('detail');
 else personalize();
}
for(const name of ['first','second','event','venue'])fields[name].oninput=illustrate;
const fileInput=byId('file'),fileImage=byId('fileImage'),detailView=byId('detailView');
function showExample(){
 byId('fileView').hidden=true;
 document.querySelector('.blueprint').hidden=byId('replay').hidden=false;
 fileImage.removeAttribute('src');
 byId('contrast').setAttribute('aria-pressed','false');
 byId('liveText').textContent='Ejemplo animado';
 byId('previewName').textContent='Diseño SVG';
 byId('info').textContent='Prueba un texto y una medida en el ejemplo o selecciona tu SVG para verlo aquí.';
 byId('trace').classList.add('draw');personalize();
}
if(wedding)chooseModel();
else{
 fields.engrave.oninput=fields.size.oninput=personalize;
 showExample();
}
byId('contrast').onclick=e=>{
 const button=e.currentTarget;
 button.setAttribute('aria-pressed',button.getAttribute('aria-pressed')!=='true');
};
byId('expandFile').onclick=()=>{
 detailView.querySelector('img').src=fileImage.src;
 detailView.showModal();
};
byId('zoomFile').onclick=e=>{
 const canvas=byId('detailCanvas'),button=e.currentTarget;
 button.setAttribute('aria-pressed',button.getAttribute('aria-pressed')!=='true');
 canvas.scrollLeft=(canvas.scrollWidth-canvas.clientWidth)/2;
 canvas.scrollTop=(canvas.scrollHeight-canvas.clientHeight)/2;
};
detailView.onclose=()=>{
 byId('zoomFile').setAttribute('aria-pressed','false');
 detailView.querySelector('img').removeAttribute('src');
};
document.fonts.ready.then(personalize);
window.addEventListener('pageshow',e=>{if(e.persisted)personalize()});
function formats(){
 const cut=!wedding&&fields.task.selectedIndex===3,digital=!wedding&&!cut;
 byId('material').hidden=!cut;
 byId('deliveryWrap').hidden=byId('qtyWrap').hidden=digital;
 fields.qty.disabled=fields.delivery.disabled=digital;
 byId('qtyWrap').parentNode.classList.toggle('single',digital);
 byId('describe').textContent=wedding?'Detalles adicionales (opcional)':cut?'¿Qué quieres cortar o grabar?':'Describe tu idea';
 fields.notes.placeholder=wedding?'Ej. Me gustaría agregar un broche de perlas.':cut?'Ej. Adornos con el nombre de cada invitado.':'Ej. Quiero convertir un dibujo de flores en un SVG para corte láser.';
 fields.notes.required=!wedding;
}
fields.task.onchange=formats;
const fileDefault=byId('fileHint').textContent;
function mm(value){
 const u=/^\s*(\d+(?:\.\d+)?)\s*(mm|cm|in|pt|pc|px)?\s*$/i.exec(value||'');
 if(!u)return null;
 const n=Number(u[1])*({mm:1,cm:10,in:25.4,pt:25.4/72,pc:25.4/6,px:25.4/96})[(u[2]||'px').toLowerCase()];
 return n>=.01&&Number.isFinite(n)?+n.toFixed(2):null;
}
byId('removeFile').onclick=()=>{
 fileInput.value='';
 readFile();
 fileInput.focus();
};
fileInput.onchange=readFile;
async function readFile(){
 const rev=++readVersion,file=fileInput.files[0],hint=byId('fileHint');
 if(fields.size.value===fields.size.dataset.auto)fields.size.value='';
 fields.size.dataset.auto='';hint.textContent=fileDefault;
 byId('removeFile').hidden=!file;
 showExample();
 if(!file)return;
 hint.textContent='Preparando la vista previa…';
 try{
  if(file.size>5*1024*1024||!file.name.toLowerCase().endsWith('.svg'))throw Error();
  const src=await file.text();
  if(rev!==readVersion)return;
  if(/<!DOCTYPE|<!ENTITY/i.test(src))throw Error();
  const doc=new DOMParser().parseFromString(src,'image/svg+xml'),root=doc.documentElement;
  if(root.localName!=='svg'||root.namespaceURI!=='http://www.w3.org/2000/svg'||doc.querySelector('parsererror'))throw Error();
  // Renderizar como imagen aislada, sin insertar el marcado del cliente en la página.
  fileImage.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(root));
  await fileImage.decode();
  if(rev!==readVersion)return;
  const w=mm(root.getAttribute('width')),h=mm(root.getAttribute('height'));
  const size=w&&h?w+' × '+h+' mm':'';
  if(size&&!v('size')){fields.size.value=size;fields.size.dataset.auto=size}
  document.querySelector('.blueprint').hidden=byId('replay').hidden=true;
  byId('liveText').textContent='Tu diseño';
  byId('fileName').textContent=file.name;
  byId('canvasSize').textContent=size;
  byId('fileView').hidden=false;
  byId('info').textContent='El texto y las medidas que indiques se incluirán en tu solicitud. Tu archivo se conserva tal como está.';
  hint.textContent=(size?'Lienzo de '+size+'. Verifica la medida final de la pieza.':'Indica las medidas si las conoces.')+' Adjunta el SVG en Messenger.';
 }catch{
  if(rev!==readVersion)return;
  fileInput.value='';
  byId('removeFile').hidden=true;
  fileImage.removeAttribute('src');
  hint.textContent=file.size>5*1024*1024?'El archivo supera los 5 MB. Elige un SVG más pequeño.':'No pudimos mostrar el archivo. Elige un SVG válido o indica las medidas y adjúntalo en Messenger.';
 }
}
function show(step,scroll=true){
 page=step;
 const isReview=page===2;
 byId('designFields').hidden=byId('designFields').disabled=page!==0;
 byId('order').hidden=byId('order').disabled=page!==1;
 byId('review').hidden=!isReview;form.hidden=isReview;
 byId('back').hidden=!wedding||page===0;
 byId('next').textContent=page===0?'Continuar':'Revisar solicitud';
 byId('quoteTitle').textContent=['Invitaciones de boda',wedding?'Detalles del pedido':'Diseño SVG','Tu solicitud'][page];
 byId('step').textContent='Paso '+(wedding?page+1:page)+' de '+(wedding?3:2)+'  ·  '+['Personaliza',wedding?'Tu pedido':'Tu proyecto','Revisa'][page];
 Array.from(byId('progress').children).forEach((bar,i)=>{bar.hidden=!wedding&&i===0;bar.classList.toggle('on',i<=page)});
 if(scroll){
  byId('quoteTitle').focus({preventScroll:true});
  if(matchMedia('(max-width: 800px)').matches && (page===2 || (page===1 && wedding)))byId('config').scrollIntoView({block:'start',behavior:'instant'});
  else window.scrollTo({top:0,behavior:'instant'});
 }
}
const dateMX=value=>value.split('-').reverse().join('/');
fields.notes.oninput=()=>fields.notes.setCustomValidity('');
form.onsubmit=e=>{
 e.preventDefault();
 if(page===0){view('open');show(1);return}
 if(!wedding&&!v('notes')){
  fields.notes.setCustomValidity('Cuéntanos brevemente qué necesitas.');fields.notes.reportValidity();return;
 }
 const msg=['¡Hola, atrix! Me gustaría cotizar '+(wedding?'invitaciones de boda.':'un proyecto de diseño SVG.')];
 const line=(key,val)=>{if(val)msg.push(key+' · '+val)};
 if(wedding){
  const isPalma=v('model')==='Palma';
  line('Modelo',v('model')||'Quiero asesoría');line(isPalma?'Acabado':'Color de cubierta',colors[colorNumber][0]);
  line('Nombres',[v('first'),v('second')].filter(Boolean).join(' y '));
  line('Fecha de la boda',dateMX(v('event')));line('Lugar',v('venue'));line('Presentación',v('finish'));
 }else{
  line('Servicio',v('task'));line('Texto',v('engrave'));line('Medidas',v('size'));
  if(!byId('material').hidden)line('Material',v('material'));
  if(byId('file').files.length)line('Archivo de referencia',byId('file').files[0].name);
 }
 if(!fields.qty.disabled){line('Cantidad',v('qty'));line('Entrega',v('delivery'))}
 line('Fecha de entrega deseada',dateMX(v('when')));line('Detalles',v('notes'));
 msg.push('¿Me pueden confirmar el precio en pesos y el tiempo de entrega?');
 byId('summary').value=msg.join('\n');byId('feedback').textContent='';show(2);
};
byId('copy').onclick=async()=>{
 const t=byId('summary');
 let copied=false;
 try{await navigator.clipboard.writeText(t.value);copied=true}
 catch{t.focus();t.select();try{copied=document.execCommand('copy')}catch{}}
 byId('feedback').textContent=copied?'Texto copiado. Abre Messenger, pégalo y envíalo.':'Selecciona y copia el texto de arriba para pegarlo en Messenger.';
};

byId('back').onclick=()=>show(0);
byId('edit').onclick=()=>show(wedding?0:1);
formats();show(page,false);
