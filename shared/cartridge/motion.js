// Works with the demo router and with ordinary same-tab page links.
// A real game route can call QEDMotion.arrive(game) on page load.
(() => {
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const play=(...args)=>window.QEDSound?.play(...args);
  const root=document.createElement('div');
  root.className='transport';root.hidden=true;
  root.innerHTML='<div class="blades" aria-hidden="true">'+Array.from({length:24},()=>'<i></i>').join('')+'</div><div class="boot"></div>';
  document.body.append(root);
  const boot=root.querySelector('.boot');
  let jobs=[],active=false,skippable=false,leaving=false;
  function after(ms,fn){jobs.push(setTimeout(fn,ms))}
  function clear(){
    jobs.forEach(clearTimeout);jobs=[];
    root.hidden=true;root.className='transport';boot.replaceChildren();
    document.querySelector('#home')?.classList.remove('loading','ejecting','fanning');
    active=leaving=skippable=false;
  }
  function close(){
    root.hidden=false;void root.offsetWidth;
    root.classList.add('closed');play('shutter',.77);
  }
  function welcome(screen,draw){
    clear();play('key',.97,.86);
    if(reduce.matches){draw();play('boot',.78);return}
    active=leaving=true;screen.classList.add('power-up');
    after(95,()=>play('switch',.62,.82));
    after(310,close);
    after(630,()=>{
      draw();
      document.querySelector('#home')?.classList.add('fanning');
      root.classList.remove('closed');play('boot',.82);
      skippable=true;leaving=false;
    });
    after(1300,clear);
  }
  function load(game,go){
    if(leaving)return;
    clear();
    if(reduce.matches){play('key');go();return}
    active=leaving=true;
    document.querySelector('#home')?.classList.add('loading');
    play('insert');
    after(485,close);
    after(785,()=>{go();after(1700,clear)});
  }
  function arrive(game){
    clear();
    if(reduce.matches)return;
    active=skippable=true;
    root.hidden=false;root.classList.add('locked','closed');
    void root.offsetWidth;
    root.classList.remove('locked');
    const text=['NUMBER THEORY','TIME DILATION','NIM','DIVISIBILITY','PARITY','PERMUTATIONS','PREDICTION','CARD TRICK','FRACTALS'];
    boot.innerHTML='<div class="boot-art"><img alt=""><div><small></small><strong></strong><div class="boot-line"></div></div></div><button type="button" class="skip">Skip intro →</button>';
    boot.querySelector('img').src=game.cover;
    boot.querySelector('small').textContent='Q.E.D CREW   /   '+game.id+'   ·   '+text[Number(game.id)-1];
    boot.querySelector('strong').textContent=game.title;
    boot.querySelector('button').onclick=clear;
    root.classList.add('started');play('boot',.86,1+(Number(game.id)-5)*.022);
    after(850,()=>{root.classList.remove('started','closed');play('shutter',.4)});
    after(1180,clear);
  }
  function home(draw){
    clear();
    if(reduce.matches){draw();return}
    active=leaving=true;close();
    after(285,()=>{
      draw(); const h=document.querySelector('#home');
      h?.classList.add('ejecting');
      root.classList.remove('closed');play('eject');
      skippable=true;leaving=false;
    });
    after(1080,clear);
  }
  function eject(){
    clear();if(reduce.matches)return;
    document.querySelector('#home')?.classList.add('ejecting');
    active=skippable=true;play('eject');after(780,clear);
  }
  function skip(){if(skippable)clear()}
  addEventListener('keydown',e=>{
    if(!active)return;
    if(skippable){clear();if(e.key==='Escape'||e.key==='Enter'||e.key===' '){e.preventDefault();e.stopImmediatePropagation()}}
    else if(leaving&&e.key!=='Escape'){e.preventDefault();e.stopImmediatePropagation()}
  },true);
  addEventListener('pointerdown',e=>{if(skippable&&!root.contains(e.target))skip()},true);
  function remember(key,id){try{sessionStorage.setItem('qed.motion.'+key,id)}catch{}}
  function consume(key){
    try{const item=sessionStorage.getItem('qed.motion.'+key);sessionStorage.removeItem('qed.motion.'+key);return item}catch{return null}
  }
  // Optional adapter for a back link on a separate production game page.
  function backLink(link,id){
    link.addEventListener('click',e=>{
      if(e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button!==0||link.target==='_blank')return;
      e.preventDefault();remember('out',id);
      try{sessionStorage.qedLast=id}catch{}
      if(reduce.matches){location.assign(link.href);return}
      clear();active=leaving=true;close();
      after(290,()=>location.assign(link.href));after(1800,clear);
    });
  }
  window.QEDMotion={welcome,load,arrive,home,eject,clear,skip,remember,consume,backLink,get busy(){return leaving}};
})();
