// Mount only on the arena landing route. No changes to URL, history or QR assets.
(() => {
  'use strict';
  const $=s=>document.querySelector(s), welcome=$('#welcome'), start=$('#start');
  const music=$('#startSound'), audio=window.QEDSound, transition=window.QEDMotion;
  const top=$('.top'),main=$('main'),key='qed.welcome.v3';
  const alreadySeen=()=>{try{return sessionStorage.getItem(key)==='1'}catch{return false}};
  function remember(){try{sessionStorage.setItem(key,'1')}catch{}}
  let pending=false,withAudio=true;
  const available=!$('#sound').disabled;
  const art=$('.sky-carts');
  function build(){
    if(art.children.length)return;
    for(const index of [0,1,5,8]){
      const item=document.createElement('div'),inner=document.createElement('div');
      const cover=new Image();
      cover.src=window.QED_CATALOG[index].cover;cover.alt='';cover.draggable=false;
      item.className='drift';inner.append(cover);item.append(inner);art.append(item);
    }
  }
  function setChoice(enabled){
    withAudio=available&&enabled;
    music.disabled=!available;
    music.setAttribute('aria-pressed',String(withAudio));
    music.querySelector('span').textContent=withAudio?'Sound on':'Sound off';
    music.title=withAudio?'Start muted':'Start with sound effects and music';
  }
  function show(replay=false){
    if(pending)hide();
    transition.clear();
    build();
    setChoice(replay?audio.enabled:true);
    welcome.hidden=false;main.hidden=true;top.hidden=true;
    document.title='Q.E.D Crew · National Mathematics Day 2026';
    window.scrollTo(0,0);
    if(replay)start.focus({preventScroll:true});
  }
  function hide(){
    pending=false;welcome.hidden=true;
    welcome.classList.remove('power-up');
    main.hidden=false;top.hidden=false;
  }
  function enter(){
    if(pending||welcome.hidden)return;
    pending=true;remember();
    audio.startArcade(withAudio);
    transition.welcome(welcome,()=>{
      hide();
      window.scrollTo(0,0);
      $('#home h1').focus({preventScroll:true});
    });
  }
  start.addEventListener('click',enter);
  music.addEventListener('click',()=>{
    if(!pending){
      setChoice(!withAudio);
      if(!withAudio&&audio.enabled)audio.set(false);
    }
  });
  addEventListener('keydown',e=>{
    if(welcome.hidden||e.defaultPrevented||e.isComposing||e.altKey||e.ctrlKey||e.metaKey||
       document.querySelector('dialog[open]'))return;
    if(e.repeat){e.preventDefault();return}
    if((e.key==='Enter'||e.key===' ')&&e.target!==music&&e.target!==start){
      e.preventDefault();enter();
    }
  });
  window.QEDWelcome={
    get visible(){return !welcome.hidden},
    initial(isGame,returning){
      if(isGame||returning||location.hash==='#home'){remember();return false}
      if(alreadySeen())return false;
      show();return true;
    },
    hide,remember,replay(){show(true)}
  };
})();
