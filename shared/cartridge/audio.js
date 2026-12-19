// Standalone Web Audio player. The embedded bank also works over file://.
(() => {
  'use strict';
  const bank=window.QED_BANK, samples=new Map(), voices=new Map();
  const AudioEngine=window.AudioContext||window.webkitAudioContext;
  let ctx, master, music, compressor, enabled=false, ambient=false, volume=0.64;
  const button=document.querySelector('#sound');
  try {
    const state=JSON.parse(sessionStorage.getItem('qed.audio.v2')||'{}');
    enabled=state.enabled===true;ambient=state.ambient===true;
    if(Number.isFinite(state.volume))volume=Math.min(1,Math.max(0,state.volume));
  }catch{}
  function update(){
    if(button){
      button.setAttribute('aria-pressed',String(enabled));
      button.title=enabled?'Mute sound':'Enable sound';
      button.querySelector('span').textContent=enabled?'Sound on':'Sound off';
    }
    try{sessionStorage.setItem('qed.audio.v2',JSON.stringify({enabled,volume,ambient}))}catch{}
    if(master)master.gain.setTargetAtTime(enabled?volume:0,ctx.currentTime,.012);
    if(!enabled)stop();
    background();
  }
  function sample(name){
    if(samples.has(name))return samples.get(name);
    const raw=atob(bank[name]),bytes=Uint8Array.from(raw,c=>c.charCodeAt(0));
    const pcm=new DataView(bytes.buffer),count=(raw.length-44)/2;
    const buffer=ctx.createBuffer(1,count,pcm.getUint32(24,true)),out=buffer.getChannelData(0);
    for(let i=0;i<count;i++)out[i]=pcm.getInt16(44+2*i,true)/32768;
    samples.set(name,buffer);return buffer;
  }
  function arm(){
    if(!enabled||!AudioEngine||!bank)return;
    if(!ctx){
      try{ctx=new AudioEngine()}catch{enabled=false;if(button)button.disabled=true;return}
      master=ctx.createGain();master.gain.value=volume;
      compressor=ctx.createDynamicsCompressor();compressor.threshold.value=-9;
      compressor.knee.value=5;compressor.ratio.value=10;
      master.connect(compressor).connect(ctx.destination);
    }
    if(ctx.state==='suspended'||ctx.state==='interrupted')ctx.resume().catch(()=>{});
    background();
  }
  function play(name,level=1,pitch=1){
    if(!enabled||!ctx||!bank[name]||document.hidden)return;
    if(ctx.state==='suspended'||ctx.state==='interrupted')ctx.resume().catch(()=>{});
    if(voices.size>=9){const oldest=voices.keys().next().value;oldest.stop();voices.delete(oldest)}
    const node=ctx.createBufferSource(),gain=ctx.createGain();
    node.buffer=sample(name);node.playbackRate.value=pitch;gain.gain.value=level;
    node.connect(gain).connect(master);voices.set(node,name);
    node.onended=()=>{voices.delete(node);node.disconnect();gain.disconnect()};
    node.start();
  }
  function stop(){
    for(const node of voices.keys())node.stop();
    voices.clear();
  }
  function background(){
    const wanted=enabled&&ctx&&ambient&&!document.hidden;
    if(!wanted&&music){music.stop();music.disconnect();music=null}
    if(wanted&&!music){
      music=ctx.createBufferSource();music.buffer=sample('ambience');
      const gain=ctx.createGain();gain.gain.value=.56;
      music.loop=true;music.connect(gain).connect(master);music.start();
    }
  }
  function set(value){
    enabled=!!value;
    if(enabled){if(volume===0)volume=.64;arm()}
    update();
    // Neutral click when enabling master sound so it never mimics the Learn the Secret unlock cue.
    if(enabled)play('key',.72);
  }
  function startArcade(withAudio){
    let prior;
    try{prior=sessionStorage.getItem('qed.start.music')}catch{}
    enabled=Boolean(withAudio&&AudioEngine&&bank);
    if(enabled){
      if(!volume)volume=.64;
      ambient=prior!=='off';
      arm();
    }
    update();
  }
  function settings(open){
    open('Sound studio',`<div class="studio">
    <label><input type="checkbox" id="audioEnabled" ${enabled?'checked':''}> Master sound</label>
    <label for="volume">Volume <output>${Math.round(volume*100)}%</output></label>
    <input type="range" id="volume" min="0" max="100" value="${Math.round(volume*100)}">
    <label><input type="checkbox" id="ambience" ${ambient?'checked':''}> Background music</label>
    <small>Preview an effect to turn sound on.</small><div class="samples">${Object.keys(bank).filter(k=>k!=='ambience').map(k=>`<button data-cue="${k}">${k.replace('-',' ')}</button>`).join('')}</div></div>`);
    const box=document.querySelector('.studio'), toggle=box.querySelector('#audioEnabled'),slider=box.querySelector('#volume');
    function show(){toggle.checked=enabled;slider.value=Math.round(volume*100);box.querySelector('output').value=slider.value+'%'}
    toggle.onchange=()=>{set(toggle.checked);show()};
    slider.oninput=()=>{volume=Number(slider.value)/100;update();show()};
    slider.onchange=()=>play('key');
    box.querySelector('#ambience').onchange=e=>{ambient=e.target.checked;try{sessionStorage.setItem('qed.start.music',ambient?'on':'off')}catch{}if(ambient&&!enabled)set(true);update();show()};
    box.querySelector('.samples').onclick=e=>{
      const k=e.target.dataset.cue;if(!k)return;
      if(!enabled||!volume)set(true);
      stop();show();play(k);
    };
  }
  if(button){
    button.disabled=!AudioEngine||!bank;
    button.onclick=()=>set(!enabled);
  }
  for(const ev of ['pointerdown','keydown','click'])addEventListener(ev,arm,{capture:true,passive:true});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();background()});
  addEventListener('pagehide',()=>{stop();if(music){music.stop();music=null}});
  window.QEDSound={play,stop,settings,set,arm,startArcade,get enabled(){return enabled}};
  update();
  // Best-effort resume on arrival when browser autoplay policy allows it.
  if(enabled)arm();
})();
