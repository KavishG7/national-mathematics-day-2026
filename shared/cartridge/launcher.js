// Production Cartridge V3 launcher for index.html.
// Preserves real game routes, MathsDayQr generation & canonical GitHub Pages URLs.
(() => {
  'use strict';
  const hostRoutes = true;
  const games = window.QED_CATALOG;
  const splash = window.QEDWelcome;
  const $ = s => document.querySelector(s);
  const rack = $('#rack'), panel = $('#panel'), stage = $('#stage');
  const media = matchMedia('(max-width:680px)');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const url = item => hostRoutes ? item.route : '#' + item.id;
  let index = 0, busy = false, controller;
  try {
    const saved = sessionStorage.qedLast;
    const found = games.findIndex(g => g.id === saved);
    if (found >= 0) index = found;
  } catch {}
  const fx = window.QEDSound, motion = window.QEDMotion;
  const sound = (...args) => fx?.play(...args);
  const esc = str => String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const getBaseUrl = () => (window.MathsDayQr && window.MathsDayQr.detectCurrentBaseUrl()) || window.QED_GITHUB_PAGES_URL || 'https://kavishg7.github.io/national-mathematics-day-2026/';

  if ($('#mixer')) $('#mixer').onclick = () => fx?.settings(open);

  rack.innerHTML = games.map((g, i) =>
    `<button type="button" class="cart" data-index="${i}" tabindex="-1" aria-label="${esc(g.title)}"><img src="${g.cover}" alt="" draggable="false" width="504" height="476"></button>`
  ).join('');
  $('.numbers').innerHTML = games.map((g, i) =>
    `<button type="button" data-index="${i}" aria-label="${g.id} ${esc(g.title)}"><span>${g.id}</span></button>`
  ).join('');

  function select(i, quiet = false) {
    if (busy || (!quiet && motion.busy)) return;
    index = (i + games.length) % games.length;
    const g = games[index];
    if (!quiet) sound('switch', 0.85);
    try { sessionStorage.qedLast = g.id; } catch {}
    $('#num').textContent = g.id;
    $('.current strong').textContent = g.title;
    $('.current small').textContent = g.topic;
    $('#launch').href = url(g);
    $('#launch').setAttribute('aria-label', 'Insert and play ' + g.title);
    [...rack.children].forEach((card, j) => {
      const d = (j - index + 13) % 9 - 4;
      const k = Math.abs(d), side = Math.sign(d), small = media.matches;
      const z = small ? [1, 0.77, 0.55, 0.45, 0.38][k] : [1, 0.81, 0.64, 0.52, 0.4][k];
      const offset = small ? [0, 82, 154, 209, 250][k] : [0, 93, 143, 188, 237][k];
      card.dataset.distance = k;
      card.style.setProperty('--s', z);
      card.style.setProperty('--x', side * offset + '%');
      card.style.setProperty('--r', -side * (small ? 49 : 43) + 'deg');
      card.style.setProperty('--tilt', side * 2.7 + 'deg');
      card.style.setProperty('--left', side < 0 ? '0' : '-9%');
      card.style.setProperty('--right', side > 0 ? '0' : '-9%');
      card.style.zIndex = String(6 - k);
      const outside = k > (small ? 1 : 2);
      card.style.opacity = outside ? '0' : '1';
      card.style.pointerEvents = outside ? 'none' : 'auto';
      card.setAttribute('aria-hidden', String(outside));
      $('.numbers').children[j].setAttribute('aria-pressed', String(k === 0));
    });
  }

  media.addEventListener('change', () => select(index, true));

  function launch(i) {
    if (busy || motion.busy) return;
    busy = true;
    motion.load(games[i], () => {
      busy = false;
      motion.remember('in', games[i].id);
      location.href = url(games[i]);
    });
  }

  function cancel() {
    busy = false;
    motion.clear();
  }

  $('#launch').onclick = e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    launch(index);
  };

  let start, ignoreClick = false;
  stage.addEventListener('pointerdown', e => {
    if (e.isPrimary) { ignoreClick = false; start = [e.clientX, e.clientY]; }
  });
  stage.addEventListener('pointercancel', () => { start = null; });
  stage.addEventListener('pointerup', e => {
    if (!start || !e.isPrimary) return;
    const dx = e.clientX - start[0], dy = e.clientY - start[1];
    start = null;
    if (Math.abs(dx) > 35 && Math.abs(dx) > 1.3 * Math.abs(dy)) {
      ignoreClick = true;
      select(index - Math.sign(dx));
    }
  });

  $('#home').addEventListener('click', e => {
    const el = e.target.closest('button');
    if (!el) return;
    if (el.dataset.move) {
      sound('key', 0.72);
      return select(index + Number(el.dataset.move));
    }
    if (el.classList.contains('cart') && ignoreClick) {
      ignoreClick = false;
      return;
    }
    if (el.dataset.index == null) return;
    const i = Number(el.dataset.index);
    if (el.classList.contains('cart') && i === index) launch(i);
    else select(i);
  });

  function open(title, html) {
    if (busy) cancel();
    $('#panelTitle').textContent = title;
    $('#panelBody').innerHTML = html;
    if (!panel.open) panel.showModal();
  }

  $('#event').onclick = () => open(
    'National Mathematics Day',
    '<p><b>22 December 2026 · Q.E.D Crew</b></p>' +
    '<p>Celebrate Srinivasa Ramanujan’s birth anniversary (22 December 1887) with nine interactive games about numbers, logic, patterns and chance.</p>' +
    '<p>Swipe a cartridge or use the arrow keys. Select a number and press <b>Insert &amp; play</b>. Complete a challenge to see your result and try again.</p>' +
    '<div class="secret-actions"><a class="key primary" href="shared/national-mathematics-day.html">About Ramanujan &amp; 1729 →</a></div>'
  );

  $('#qr').onclick = () => {
    const baseUrl = getBaseUrl();
    open(
      'Scan to play',
      `<label for="pickQR" style="margin-bottom:6px">Choose a game</label>` +
      `<select id="pickQR" aria-label="Choose a game">${games.map((x, i) => `<option value="${i}" ${i === index ? 'selected' : ''}>${x.id} · ${esc(x.title)}</option>`).join('')}</select>` +
      `<div id="qrResult"></div>`
    );
    const picker = $('#pickQR');
    const render = () => {
      const g = games[Number(picker.value)];
      const gameUrl = baseUrl + (g.canonicalPath || ('games/' + g.slug + '/'));
      const publishedUrl = (window.QED_GITHUB_PAGES_URL || baseUrl) + (g.canonicalPath || ('games/' + g.slug + '/'));
      const svg = window.MathsDayQr ? window.MathsDayQr.buildQrSvgString(gameUrl) : '';
      $('#qrResult').innerHTML =
        `<div class="qr-box">${svg}</div>` +
        `<div class="qr-url">${esc(gameUrl)}</div>` +
        `<div class="qr-actions">` +
          `<button type="button" class="key primary" id="qrDlPng">Download PNG</button>` +
          `<button type="button" class="key" id="qrDlSvg">Download SVG</button>` +
          `<a class="key" target="_blank" rel="noopener" href="${esc(publishedUrl)}">Open live ↗</a>` +
        `</div>` +
        `<a class="qr-dir-link" href="qr-codes.html">View all 9 printable QR codes →</a>`;
      $('#qrDlPng').onclick = () => window.MathsDayQr?.downloadQrPng(gameUrl, g.id + '-' + g.slug + '-qr.png', 700);
      $('#qrDlSvg').onclick = () => window.MathsDayQr?.downloadQrSvg(gameUrl, g.id + '-' + g.slug + '-qr.svg');
    };
    picker.onchange = render;
    render();
  };

  $('#all').onclick = () => {
    open(
      'All games',
      '<input type="search" id="search" class="search-input" aria-label="Search games" placeholder="Game, topic or number">' +
      '<div id="results" class="search-results"></div>'
    );
    const box = $('#search');
    const render = () => {
      const q = box.value.trim().toLowerCase();
      const filtered = games.filter(g => (g.title + ' ' + g.topic + ' ' + (window.QEDPresenter?.exhibition === false ? g.fullTopic : '') + ' ' + g.id + ' ' + g.slug).toLowerCase().includes(q));
      $('#results').innerHTML = filtered.map(g =>
        `<a data-game="${g.id}" href="${url(g)}"><img src="${g.cover}" alt=""><span>${g.id} · ${esc(g.title)}<small>${esc((window.QEDPresenter?.exhibition === false ? g.fullTopic : '') || g.topic)}</small></span></a>`
      ).join('') || '<p>No matching games.</p>';
    };
    box.oninput = render;
    $('#results').onclick = e => {
      const link = e.target.closest('a[data-game]');
      if (!link || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      e.preventDefault();
      panel.close();
      cancel();
      const i = Number(link.dataset.game) - 1;
      select(i);
      $('#launch').focus();
    };
    render();
    box.focus();
  };

  $('.brand').addEventListener('click', e => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    if (!busy && !motion.busy) splash.replay();
  });

  panel.addEventListener('close', () => {
    if (panel.open) return;
    $('#panelBody').replaceChildren();
  });

  function init() {
    cancel();
    controller?.abort();
    controller = new AbortController();
    const returning = motion.consume('out');
    if (returning) {
      const rIdx = games.findIndex(g => g.id === returning);
      if (rIdx >= 0) index = rIdx;
    }
    if (splash.initial(false, returning)) {
      $('.brand').title = 'Replay welcome';
      $('.brand').setAttribute('aria-label', 'Q.E.D Crew · Replay welcome');
      select(index, true);
      return;
    }
    splash.hide();
    $('.brand').title = 'Replay welcome';
    $('.brand').setAttribute('aria-label', 'Q.E.D Crew · Replay welcome');
    $('#home').hidden = false;
    select(index, true);
    document.title = 'Q.E.D Crew · National Mathematics Day 2026';
    if (returning) motion.eject();
    window.scrollTo(0, 0);
  }

  addEventListener('pageshow', e => {
    if (e.persisted) {
      cancel();
      if (splash.visible) { splash.replay(); return; }
      const returning = motion.consume('out');
      if (returning) {
        const rIdx = games.findIndex(g => g.id === returning);
        if (rIdx >= 0) index = rIdx;
      }
      select(index, true);
      motion.eject();
    }
  });

  addEventListener('keydown', e => {
    if (e.defaultPrevented || e.isComposing || splash.visible || e.target.isContentEditable ||
        (e.repeat && !e.key.startsWith('Arrow')) || document.querySelector('dialog[open]') || e.ctrlKey || e.altKey || e.metaKey || e.target.matches('input,select,textarea')) return;
    if (e.key === 'Escape') {
      cancel();
      fx?.stop();
      return;
    }
    if (motion.busy) return;
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      select(index + (e.key === 'ArrowRight' ? 1 : -1));
      $('#launch').focus({preventScroll:true});
    } else if (/^[1-9]$/.test(e.key)) {
      sound('key', 0.72);
      select(+e.key - 1);
      $('#launch').focus({preventScroll:true});
    } else if (e.key === 'Enter' && !e.target.closest('button,a')) {
      launch(index);
    }
  });

  init();
})();
