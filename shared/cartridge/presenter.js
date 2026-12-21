// Q.E.D Crew • Change true to false and publish this file after the fair.
(() => {
  'use strict';
  const EXHIBITION_MODE = true;
  const MINUTES = 10;
  const salt = '913e996c56a7c6c9f802ee4627fc5925';
  const check = '2aafb2a87d6651fc537305e99f450e5574919f204f1530932beb6cf9c8c95d39';
  const key = 'qed.fair.2026.' + salt + '.until';
  const lifetime = MINUTES * 60000;
  const root = document.documentElement;
  const emit = () => window.dispatchEvent(new Event('qed:access'));

  // A local spoiler barrier. Public client-side code cannot provide strong access control.
  if (!EXHIBITION_MODE) {
    try { localStorage.removeItem(key); } catch {}
    window.QEDPresenter = Object.freeze({ allowed: () => true, exhibition:false });
    root.classList.add('qed-open');
    return;
  }

  let fallback = 0, usingStorage = true, current = false;
  let ticket = 0, strikes = 0, retryAfter = 0, timer, displayTimer;
  const bar = document.createElement('div');
  bar.id = 'qed-presenting';
  bar.hidden = true;
  bar.innerHTML = '<div><strong>Presenter</strong><span id="qed-expiry"></span></div><button type="button" id="qed-lock">Lock now</button>';
  document.body.prepend(bar);
  const clock = bar.querySelector('#qed-expiry');
  const panel = document.createElement('dialog');
  panel.id = 'qed-pin-panel';
  panel.setAttribute('aria-labelledby','qed-pin-title');
  panel.innerHTML = `
    <form id="qed-pin-form" autocomplete="off" novalidate>
      <div class="qed-ticket"><i aria-hidden="true"></i> Q.E.D CREW <span>EXHIBITION</span></div>
      <h2 id="qed-pin-title">Presenter access</h2>
      <p id="qed-pin-help">Unlock full reveals in this browser for ${MINUTES} minutes. Your game stays in place.</p>
      <label for="qed-pin">Six-digit PIN</label>
      <input id="qed-pin" type="password" inputmode="numeric" maxlength="6" autocomplete="off" spellcheck="false" autofocus aria-describedby="qed-pin-help qed-pin-status">
      <div id="qed-pin-status" role="status"></div>
      <div class="qed-pin-actions">
        <button type="button" id="qed-cancel" class="key">Cancel</button>
        <button type="submit" id="qed-unlock" class="key primary">Unlock</button>
      </div>
    </form>`;
  document.body.append(panel);
  const field = panel.querySelector('input');
  const status = panel.querySelector('[role=status]');
  const submit = panel.querySelector('#qed-unlock');

  function read() {
    if (usingStorage) {
      try { return Number(localStorage.getItem(key)) || 0; }
      catch { usingStorage = false; }
    }
    return fallback;
  }
  function write(until) {
    if (usingStorage) {
      try {
        if (until) localStorage.setItem(key,String(until));
        else localStorage.removeItem(key);
        fallback = 0;
        return;
      } catch { usingStorage = false; }
    }
    fallback = until;
  }
  function left() {
    const delta = read() - Date.now();
    return delta>0 && delta<=lifetime ? delta : 0;
  }
  function closePin() {
    ticket++;
    field.value = '';
    field.disabled = submit.disabled = false;
    status.textContent = '';
    if (panel.open) panel.close();
  }
  function sync() {
    clearTimeout(displayTimer);
    const remaining = left();
    const open = remaining>0;
    if (open) {
      if (panel.open) closePin();
      const seconds = Math.ceil(remaining/1000);
      clock.textContent = (usingStorage?'':'This page · ') + Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
      displayTimer = setTimeout(sync,Math.min(remaining,1000));
    }
    bar.hidden = !open;
    root.classList.toggle('qed-open',open);
    if (open!==current) { current=open; emit(); }
  }
  function lock() {
    closePin();
    write(0);
    sync();
  }
  window.QEDPresenter = Object.freeze({allowed:()=>left()>0, lock, exhibition:true});
  bar.querySelector('button').onclick = lock;
  window.addEventListener('storage',e=>{
    if (!e.key || e.key===key) { closePin(); sync(); }
  });
  window.addEventListener('pageshow',sync);
  window.addEventListener('focus',sync);
  document.addEventListener('visibilitychange',sync);

  async function matches(value) {
    const enc=new TextEncoder();
    const material=await crypto.subtle.importKey('raw',enc.encode(value),'PBKDF2',false,['deriveBits']);
    const raw=await crypto.subtle.deriveBits({name:'PBKDF2',salt:enc.encode(salt),iterations:600000,hash:'SHA-256'},material,256);
    return Array.from(new Uint8Array(raw),n=>n.toString(16).padStart(2,'0')).join('')===check;
  }
  panel.querySelector('#qed-cancel').onclick=closePin;
  panel.addEventListener('cancel',e=>{e.preventDefault();closePin();});
  field.addEventListener('input',()=>{field.value=field.value.replace(/\D/g,'');});
  panel.querySelector('form').addEventListener('submit',async e=>{
    e.preventDefault();
    if (!panel.open || submit.disabled) return;
    if (Date.now()<retryAfter) {
      field.value='';
      status.textContent='Please wait '+Math.ceil((retryAfter-Date.now())/1000)+' seconds.';
      return;
    }
    if (!/^[0-9]{6}$/.test(field.value)) {
      status.textContent='Enter all six digits.';
      field.focus();
      return;
    }
    const mine=++ticket;
    const code=field.value;
    field.value='';
    submit.disabled=field.disabled=true;
    status.textContent='Checking…';
    try {
      const ok=await matches(code);
      if (mine!==ticket || !panel.open) return;
      if (ok) {
        strikes=retryAfter=0;
        closePin();
        write(Date.now()+lifetime);
        sync();
        return;
      }
      status.textContent='Incorrect PIN. Try again.';
      if (++strikes>=5) {
        strikes=0;
        retryAfter=Date.now()+30000;
        status.textContent='Please wait 30 seconds before retrying.';
      }
    } catch {
      if (mine===ticket) status.textContent='Open this site over HTTPS or localhost.';
    } finally {
      if (mine===ticket && panel.open) {
        submit.disabled=field.disabled=false;
        field.focus();
      }
    }
  });
  function toggle() {
    if (left()) return lock();
    if (panel.open || document.querySelector('dialog[open]') || window.QEDMotion?.busy) return;
    panel.showModal();
    field.focus();
  }
  // Handle rapid clicks before the brand's existing navigation listener.
  // A single pointer click is forwarded once after a short wait. Keep modified links native.
  let taps=0, target=null, forwarding=false;
  function cancelTap() {
    clearTimeout(timer);
    taps=0; target=null;
  }
  window.addEventListener('click',e=>{
    if (forwarding || panel.open) return;
    const brand=e.target.closest?.('.brand,.splash-mark');
    if (!brand || e.detail===0 || e.button!==0 || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) {
      cancelTap();
      return;
    }
    e.preventDefault();
    e.stopImmediatePropagation();
    if (target!==brand) cancelTap();
    target=brand;
    clearTimeout(timer);
    if (++taps===5) {
      cancelTap();
      toggle();
      return;
    }
    timer=setTimeout(()=>{
      const single=taps===1;
      cancelTap();
      if (single && brand.matches('a') && brand.isConnected && !document.querySelector('dialog[open]')) {
        forwarding=true;
        try {brand.click();} finally {forwarding=false;}
      }
    },taps===1?420:650);
  },true);
  // Keep PIN keystrokes out of welcome shortcuts and game controls.
  window.addEventListener('keydown',e=>{
    if (panel.open) {e.stopImmediatePropagation();return;}
    if (e.altKey && e.shiftKey && e.code==='KeyP' && !e.repeat) {
      e.preventDefault();e.stopImmediatePropagation();cancelTap();toggle();
    } else cancelTap();
  },true);
  window.addEventListener('pagehide',()=>{cancelTap();closePin();clearTimeout(displayTimer);});
  sync();
})();
