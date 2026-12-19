(() => {
  const rail=document.getElementById('menu');
  const toggle=document.getElementById('toggle');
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
    open=small.matches&&open;
    document.body.classList.toggle('menu-open',open);
    rail.classList.toggle('visible',open);
    toggle.setAttribute('aria-expanded',String(open));
    shade.hidden=!open;
    rail.inert=small.matches&&!open;
    document.querySelectorAll('main,footer,.compact').forEach(el=>{el.inert=open});
    if(open)close.focus({preventScroll:true});
    else if(restore)toggle.focus({preventScroll:true});
  }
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
