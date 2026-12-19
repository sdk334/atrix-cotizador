'use strict';
const byId = id => document.getElementById(id);
const catalog = [
  ['Olivo','Ramas de olivo en verde salvia.','Dos solapas con una corona de hojas y tarjeta de 12 × 17 cm a doble cara.'],
  ['Umbral','Geometría en azul petróleo.','Dos solapas de inspiración art déco y tarjeta de 12 × 17 cm a doble cara.'],
  ['Luna','Luna y estrellas en tono vino.','Dos solapas con motivos celestes y tarjeta de 12 × 17 cm a doble cara.'],
  ['Dalia','Encaje floral con bolsillo interior.','Carpeta con invitación de 12 × 17 cm y tarjetas de información y confirmación.']
];
const gallery=byId('gallery');
let activeModel='';
function openQuote(name){location.href='./cotizar.html?modelo='+encodeURIComponent(name)}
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
 el.querySelector('.action').onclick=()=>openQuote(name);
 byId('products').append(el);

}
byId('pick').onclick=()=>{gallery.close();openQuote(activeModel)};
function menu(open){
 byId('menu').classList.toggle('visible',open);
 byId('toggle').setAttribute('aria-expanded',open);
}
byId('toggle').onclick=()=>menu(!byId('menu').classList.contains('visible'));
document.querySelectorAll('header a').forEach(a=>a.onclick=()=>menu(false));
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});
for(const d of [gallery]){
 d.querySelector('.close').onclick=()=>d.close();
 d.addEventListener('click',e=>{
  const r=d.getBoundingClientRect();
  if(e.target===d&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))d.close();
 });
}
