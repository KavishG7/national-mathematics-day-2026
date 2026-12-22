// Shortcuts delegate to the existing UI. No game state, answer or unlock lives here.
(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const id = $('script[data-qed-entry]')?.dataset.qedEntry || '00';
  const game = window.QED_CATALOG?.find(g => g.id === id);
  const welcome = () => window.QEDWelcome?.visible;
  const ready = element => !!element && !element.matches(':disabled') &&
    !element.closest('[hidden],[inert],[aria-disabled="true"]') && element.getClientRects().length > 0;
  const board = $('#nim-plank,#fc-grid,#fc5-picker');
  const boardKeys = [['← ↑ ↓ →','Move on the board'],['Home End','First or last in the row'],['Enter Space','Use the highlighted item']];
  const help = {
    start: [['Enter Space','Enter the arcade'],['M','Toggle start sound']],
    '00': [['← →','Browse cartridges'],['1–9','Select a cartridge'],['Enter Space','Play the selection']],
    '01': [['0–9','Start typing four digits'],['Enter','Calculate from the input']],
    '02': [['0–9','Start typing your age'],['A T','A for age, T for minutes'],['Tab','Move from age to minutes'],['Enter','Launch from either field']],
    '03': [['A B C','Choose a row and preview one stone'],['1–7','Preview a quantity in that row'],...boardKeys,
           ['H L','New match. H starts with you, L with the laptop']],
    '04': [['0–9','Type the remaining digits'],['Enter','Reveal from the input'],['N','Try another number after a round']],
    '05': [...boardKeys,['D','Random pattern during setup'],['N','Continue the current step or start a new case'],['U','Undo before handoff']],
    '06': [...boardKeys,['D','Deal five random cards'],['G','Focus the optional guess, then Tab for suit'],['V','Reveal once the deal is ready'],['N','Deal again after the reveal']],
    '07': [['F J','Make one move per press'],['N','Finish at 100+ moves or replay after finishing'],['A','Open your pattern analysis when available']],
    '08': [['1 2 3','Choose a column'],['N','Deal again after the last round']],
    '09': [['1','Add 100 dots'],['3','Add 3,000 dots']]
  };
  const general = [['/','Search games, then ↑ ↓ and Enter'],['M Q','M for sound, Q for QR codes'],
    ['Tab','Next control. Shift + Tab goes back'],['Esc','Close a panel, leave a field or return to the rack']];
  const actions = {
    '04': {n:'#hd-again-btn'},
    '05': {d:'#fc-random-btn',u:'#fc-undo-btn',n:'#fc-next-btn,#fc-again-btn'},
    '06': {d:'#fc5-random-btn',v:'#fc5-reveal-btn',n:'#fc5-again-btn'},
    '07': {n:'#mr-finish,#mr-again-btn',a:'#mr-analyse'},
    '08': {'1':'[data-col="0"]','2':'[data-col="1"]','3':'[data-col="2"]',n:'#c21-again-btn'},
    '09': {'1':'#cg-100-btn','3':'#cg-3000-btn'}
  };
  const dialog = document.createElement('dialog');
  dialog.className = 'qed-keys-panel';
  dialog.id = 'qed-keys-panel';
  dialog.setAttribute('aria-labelledby','qed-keys-title');
  document.body.append(dialog);
  function show(content, title) {
    if ($('dialog[open]') || window.QEDMotion?.busy) return;
    dialog.innerHTML = content;
    if (title) dialog.querySelector('#qed-keys-title').textContent = title;
    dialog.showModal();
    dialog.scrollTop = 0;
  }
  // Only static, local labels are used in these templates.
  function list(rows) {
    return '<dl>' + rows.map(([keys,text]) =>
      '<div><dt>' + keys.split(' ').map(k => '<kbd>'+k+'</kbd>').join('') +
      '</dt><dd>'+text+'</dd></div>').join('') + '</dl>';
  }
  function showHelp() {
    const start = welcome();
    const shared = game ? [...general, ['Shift+R','Confirm a reset']] : general;
    show('<form method="dialog"><button autofocus class="close" aria-label="Close keyboard help">×</button></form>'+
      '<p class="keys-label">Keyboard controls</p><h2 id="qed-keys-title"></h2>'+
      list(help[start ? 'start' : id] || []) +
      (start ? '' : '<h3>Arcade</h3>'+list(shared))+
      (start ? '<p class="keys-note">Press Esc to close this guide.</p>' :
        '<p class="keys-note">Shortcuts pause while typing. Esc leaves a game field.</p>'),
      start ? 'Welcome' : (game?.title || 'Cartridge rack'));
  }
  const button = document.createElement('button');
  button.type = 'button';
  button.id = 'qed-keys';
  button.setAttribute('aria-label','Keyboard controls');
  button.setAttribute('aria-haspopup','dialog');
  button.setAttribute('aria-keyshortcuts','?');
  button.innerHTML = '<kbd>?</kbd> Keys';
  button.addEventListener('click',showHelp);
  $('.top nav')?.append(button);
  function confirmAction(target, question) {
    if (!ready(target)) return;
    show('<p class="keys-label">New round</p><h2 id="qed-keys-title">'+question+'</h2>'+
      '<p>Your current round will be lost.</p><form class="keys-actions" method="dialog">'+
      '<button autofocus class="key" type="submit">Cancel</button>'+
      '<button class="key primary" type="button">Start over</button></form>');
    dialog.querySelector('.primary').onclick = () => {
      dialog.close();
      if (ready(target)) target.click();
    };
  }
  // Maintain a single Tab stop across game redraws. No tile coordinates are stored.
  if (board) {
    const sync = () => {
      const items = [...board.querySelectorAll('button:enabled')];
      const current = items.find(b => b === document.activeElement) ||
        items.find(b => b.tabIndex === 0) || items[0];
      for (const b of items) b.tabIndex = b === current ? 0 : -1;
    };
    board.addEventListener('focusin',sync);
    new MutationObserver(sync).observe(board,{childList:true,subtree:true,attributes:true,attributeFilter:['disabled']});
    sync();
  }
  function move(key, active) {
    if (!ready(board) || !['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(key)) return false;
    const items = [...board.querySelectorAll('button:enabled')].filter(ready);
    if (!items.length) return false;
    if (!items.includes(active)) {
      if (!key.startsWith('Arrow')) return false;
      (items.find(b => b.tabIndex === 0) || items[0]).focus();
      return true;
    }
    // Read rendered rows on each move. The deck reflows and the evidence grid expands.
    const rows = [];
    for (const item of items) {
      const last = rows[rows.length-1];
      if (!last || (id === '03' ? last[0].parentElement !== item.parentElement :
          Math.abs(last[0].offsetTop - item.offsetTop) > 2)) rows.push([item]);
      else last.push(item);
    }
    const y = rows.findIndex(row => row.includes(active));
    const row = rows[y], x = row.indexOf(active);
    const adjacent = rows[y+(key === 'ArrowUp' ? -1 : 1)];
    const dest = {Home:row[0],End:row[row.length-1],ArrowLeft:row[x-1],ArrowRight:row[x+1]}[key];
    if (key === 'ArrowDown' || key === 'ArrowUp') {
      if (adjacent) adjacent[Math.min(x,adjacent.length-1)].focus();
    } else if (dest) dest.focus();
    return true;
  }
  let noticeTimer;
  function nim(key, active) {
    if (key === 'h' || key === 'l') {
      const human = key === 'h';
      confirmAction($(human ? '#start-human-btn' : '#start-laptop-btn'),
        human ? 'Start with your move?' : 'Let the laptop start?');
      return true;
    }
    if (!/^[abc1-7]$/.test(key)) return false;
    if (!board.querySelector('button:enabled')) return true;
    const row = 'abc'.indexOf(key);
    const group = row < 0 ? active.closest('#nim-plank .stones') : board.children[row];
    const stones = group?.querySelectorAll('button:enabled') || [];
    const count = row < 0 ? Number(key) : 1;
    let status = $('#qed-key-status');
    clearTimeout(noticeTimer);
    if (status) status.textContent = '';
    if (count <= stones.length) {
      stones[stones.length-count].focus();
    } else {
      // An invalid quantity must not leave a previous move armed for Enter.
      if (board.contains(active)) active.blur();
      if (!status) {
        status = document.createElement('div');
        status.id = 'qed-key-status';
        status.setAttribute('role','status');
        document.body.append(status);
      }
      status.textContent = !group ? 'Choose A, B or C first.' :
        !stones.length ? 'Empty row. Pick another.' : 'Choose this row again and take up to '+stones.length+'.';
      noticeTimer = setTimeout(() => {status.textContent = '';},2000);
    }
    return true;
  }
  function search(e) {
    const box = $('#panel[open] #search');
    if (!box || e.shiftKey) return;
    const links = [...document.querySelectorAll('#panel #results a')];
    const index = links.indexOf(e.target);
    if (index < 0 && e.target !== box) return;
    if (e.key === 'Enter' && e.target === box) {
      e.preventDefault();
      if (!e.repeat) links[0]?.click();
    } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const next = e.key === 'ArrowDown' ? Math.min(index+1,links.length-1) :
        (index < 0 ? links.length-1 : index-1);
      (links[next] || box).focus();
    }
  }
  function shortcut(key, active) {
    if (key === '?') {showHelp(); return true;}
    if (key === 'm') {
      const sound = $(welcome() ? '#startSound' : '#sound');
      if (ready(sound)) sound.click();
      return true;
    }
    if (welcome()) return false;
    if (key === '/' || key === 'q') {
      $(key === '/' ? '#all' : '#qr')?.click();
      return true;
    }
    if (!game) {
      if (key === ' ' && (active.id === 'launch' || !active.closest('button,a,summary'))) {
        $('#launch').click();
        return true;
      }
      return false;
    }
    if (key === 'Escape') {
      const back = $('#back');
      if (ready(back)) back.click();
      return true;
    }
    if (key === 'Shift+R') {
      confirmAction($('#reset'),'Reset this game?');
      return true;
    }
    // Only the first digit is routed. Subsequent typing and form submission stay native.
    const field = {'01':'#kap-input','02':'#it-age','04':'#hd-input'}[id];
    if (field && /^[0-9]$/.test(key) && ready($(field))) {
      const input = $(field);
      input.focus();
      input.value = key;
      input.dispatchEvent(new Event('input',{bubbles:true}));
      return true;
    }
    if (id === '02' && (key === 'a' || key === 't')) {
      const field = $(key === 'a' ? '#it-age' : '#it-minutes');
      field.focus();
      field.select();
      return true;
    }
    if (board && move(key,active)) return true;
    if (id === '03' && nim(key,active)) return true;
    if (id === '06' && key === 'g') {
      const rank = $('#fc5-guess-rank');
      if (ready(rank)) rank.focus();
      return true;
    }
    if (id === '06' && key === 'd' && !ready(board)) return true;
    const selector = actions[id]?.[key];
    if (!selector) return false;
    const control = [...document.querySelectorAll(selector)].find(ready);
    if (control) control.click();
    return true;
  }
  document.addEventListener('keydown',e => {
    if (e.defaultPrevented || e.ctrlKey || e.altKey || e.metaKey || e.isComposing ||
        e.keyCode === 229 || window.QEDMotion?.busy) return;
    if ($('dialog[open]')) {
      if (e.repeat && (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape')) {
        if (!e.target.matches('input,textarea') || e.key !== ' ') e.preventDefault();
        return;
      }
      search(e);
      return;
    }
    const active = e.target;
    if (active.isContentEditable || active.matches('input,textarea,select,[role="textbox"],[role="combobox"],[role="slider"]')) {
      if (e.key === 'Escape' && !e.repeat && active.matches('#kap-input,#hd-input,#it-age,#it-minutes,#fc5-guess-rank,#fc5-guess-suit')) {
        e.preventDefault();
        active.blur();
      }
      if (e.repeat && e.key === 'Enter' && active.matches('input')) e.preventDefault();
      return;
    }
    if (e.repeat && !e.key.startsWith('Arrow')) {
      if (['Escape','Enter',' '].includes(e.key) || e.key.length === 1) e.preventDefault();
      return;
    }
    let key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (e.shiftKey && key === 'r') key = 'Shift+R';
    else if (e.shiftKey && key !== '?' && key !== '/') return;
    if (shortcut(key,active)) e.preventDefault();
  },true);
})();
