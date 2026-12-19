(() => {
  const rail=document.getElementById('menu');
  const toggle=document.getElementById('toggle');
  const expand=document.getElementById('expandRail');
  const close=document.getElementById('hideMenu');
  const shade=document.getElementById('shade');
  const small=matchMedia('(max-width: 1050px)');
  const links=rail.querySelectorAll('nav a');
  const main=document.querySelector('main');
  const sections=['inicio','cotizar','invitaciones','proceso'].map(id=>document.getElementById(id)).filter(Boolean);
  function highlight(){
    let active='cotizar';
    if(!main.classList.contains('workspace')){
      active='inicio';
      for(const section of sections){
        if(section.getBoundingClientRect().top<=innerHeight*.32)active=section.id;
      }
      if(window.scrollY+innerHeight>=document.documentElement.scrollHeight-2)active='proceso';
    }
    links.forEach(link=>{
      if(link.dataset.section===active)link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    });
  }
  function change(open,restore=false){
    const mobile=small.matches;
    const modal=mobile&&open;
    document.body.classList.toggle('menu-open',modal);
    rail.classList.toggle('visible',open);
    toggle.setAttribute('aria-expanded',String(modal));
    expand.setAttribute('aria-expanded',String(open&&!mobile));
    const label=open?'Colapsar menú':'Expandir menú';
    expand.setAttribute('aria-label',label);
    expand.title=label;
    expand.querySelector('path').setAttribute('d',open?'M20 12H4m7-7-7 7 7 7':'M3 5h18M3 12h18M3 19h18');
    shade.hidden=!modal;
    rail.inert=mobile&&!open;
    document.querySelectorAll('main,footer,.compact').forEach(el=>{el.inert=modal});
    if(modal)close.focus({preventScroll:true});
    else if(restore)(mobile?toggle:expand).focus({preventScroll:true});
  }
  expand.addEventListener('click',()=>change(!rail.classList.contains('visible')));
  document.addEventListener('click',e=>{
    if(!small.matches&&rail.classList.contains('visible')&&!rail.contains(e.target))change(false);
  });
  window.addEventListener('pagehide',()=>change(false));
  toggle.addEventListener('click',()=>change(true));
  close.addEventListener('click',()=>change(false,true));
  shade.addEventListener('click',()=>change(false,true));
  rail.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>change(false)));
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&rail.classList.contains('visible'))change(false,true);
  });
  small.addEventListener('change',()=>change(false));
  window.addEventListener('pageshow',()=>{change(false);highlight()});
  window.addEventListener('scroll',highlight,{passive:true});
  window.addEventListener('resize',highlight);
  change(false);highlight();
})();
