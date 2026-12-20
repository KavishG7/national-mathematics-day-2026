(function () {
  'use strict';

  var Logic = window.HiddenDigitLogic;
  var Shell = window.QED_PAGE_SHELL;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  var form = document.getElementById('hd-form');
  var inputEl = document.getElementById('hd-input');
  var errorEl = document.getElementById('hd-error');
  var outEl = document.getElementById('hd-output');
  var statusEl = document.getElementById('hd-status');
  var exampleBtn = document.getElementById('hd-example-btn');
  var resetBtn = document.getElementById('reset');
  var bannerEl = document.getElementById('hd-banner');
  var bannerTitleEl = document.getElementById('hd-banner-title');
  var openSecretBtn = document.getElementById('hd-open-secret');

  var RULE_HTML =
    '<p><strong>Casting Out Nines:</strong> Because <code>10 ≡ 1 (mod 9)</code>, every number leaves the same remainder when divided by 9 as the sum of its digits.</p>' +
    '<p>Rearranging a number keeps its digit sum unchanged, so the original and shuffled numbers share the same remainder mod 9. Their difference is always a <strong>multiple of 9</strong>.</p>' +
    '<p><strong>Example:</strong> <code>9630 − 6039 = 3591</code>. Entering <code>351</code> gives <code>3 + 5 + 1 = 9</code>. Since zero cannot be hidden (0 and 9 have the same remainder mod 9), the hidden digit must be <strong>9</strong>.</p>' +
    '<p><strong>Real-World Connection:</strong> Mod-9/10/11 check digits protect ISBN book numbers, IBAN bank codes, Aadhaar numbers, and credit card Luhn checks against typos and digit swaps.</p>';

  var secret = Shell.createSecretController({
    gameId: '04',
    buttonId: 'hd-open-secret',
    bannerId: 'hd-banner',
    ruleHtml: RULE_HTML,
    onReset: function () { resetAll(); }
  });

  var timers = [];
  var ticket = 0;

  function cancelTimers() {
    ticket++;
    timers.forEach(clearTimeout);
    timers = [];
  }

  function later(fn, ms) {
    if (reduce.matches) { fn(); return; }
    timers.push(setTimeout(fn, ms));
  }

  function resetAll() {
    cancelTimers();
    inputEl.value = '';
    outEl.textContent = '?';
    outEl.classList.remove('magic-result');
    errorEl.hidden = true;
    errorEl.textContent = '';
    statusEl.textContent = '';
    bannerEl.hidden = true;
    secret.lock();
  }

  function reveal(e) {
    if (e) e.preventDefault();
    cancelTimers();
    secret.lock();
    errorEl.hidden = true;
    errorEl.textContent = '';
    outEl.classList.remove('magic-result');
    bannerEl.hidden = true;

    var res;
    try {
      res = Logic.findHiddenDigit(inputEl.value);
    } catch (err) {
      outEl.textContent = '?';
      statusEl.textContent = '';
      errorEl.textContent = err && err.message ? err.message : 'Enter at least one remaining digit (0–9 only).';
      errorEl.hidden = false;
      Shell.sound('retry');
      return;
    }

    var id = ticket;
    statusEl.textContent = 'Reading the digits…';
    Shell.sound('magic');

    if (!reduce.matches) {
      for (var i = 0; i < 8; i++) {
        (function (step) {
          later(function () {
            if (id === ticket) {
              outEl.textContent = String((step * 5 + 3) % 9 + 1);
            }
          }, 55 * step);
        })(i);
      }
    }

    later(function () {
      if (id !== ticket) return;
      outEl.textContent = String(res.hiddenDigit);
      outEl.classList.add('magic-result');
      statusEl.textContent = 'You circled ' + res.hiddenDigit + '!';
      bannerTitleEl.textContent = 'You circled ' + res.hiddenDigit + '!';
      bannerEl.hidden = false;
      secret.unlock();
      Shell.sound('flip', 0.68);
    }, 460);
  }

  inputEl.addEventListener('input', function () {
    cancelTimers();
    secret.lock();
    outEl.classList.remove('magic-result');
    outEl.textContent = '?';
    errorEl.hidden = true;
    statusEl.textContent = '';
    bannerEl.hidden = true;
  });

  form.addEventListener('submit', reveal);
  exampleBtn.addEventListener('click', function () {
    inputEl.value = '351';
    Shell.sound('key');
    reveal();
  });
  document.getElementById('hd-again-btn').addEventListener('click', function () {
    resetBtn.click();
    var target = inputEl;
    target.focus({ preventScroll: true });
    target.scrollIntoView({ block: 'nearest' });
  });

  resetBtn.addEventListener('click', function () {
    Shell.stopSound();
    Shell.sound('tile');
    resetAll();
  });
  window.addEventListener('pagehide', cancelTimers);
})();

// Digit Houdini marquee. The inner content determines the rail size, never the lamps.
(function () {
  'use strict';
  var theatre = document.querySelector('#surface .theatre');
  if (!theatre || theatre.querySelector('.hd-lights')) return;
  var rail = document.createElement('span');
  rail.className = 'hd-lights';
  rail.setAttribute('aria-hidden', 'true');
  theatre.appendChild(rail);

  var cols = 0, rows = 0;
  function fit() {
    var pitch = parseFloat(getComputedStyle(theatre).getPropertyValue('--pitch'));
    if (!pitch || !rail.clientWidth || !rail.clientHeight) return;
    var across = Math.max(1, Math.round(rail.clientWidth / pitch));
    var down = Math.max(1, Math.round(rail.clientHeight / pitch));
    if (across === cols && down === rows) return;
    cols = across;
    rows = down;
    var fragment = document.createDocumentFragment();
    var count = 2 * (cols + rows), index = 0;
    function lamp(x, y) {
      var el = document.createElement('i');
      el.className = 'hd-lamp';
      el.style.left = (100 * x / cols) + '%';
      el.style.top = (100 * y / rows) + '%';
      el.style.setProperty('--chase', Math.round(820 * index++ / count) + 'ms');
      fragment.appendChild(el);
    }
    // Walk clockwise. Each side owns only its starting corner.
    for (var k = 0; k < cols; k++) lamp(k, 0);
    for (k = 0; k < rows; k++) lamp(cols, k);
    for (k = cols; k > 0; k--) lamp(k, rows);
    for (k = rows; k > 0; k--) lamp(0, k);
    rail.replaceChildren(fragment);
  }
  fit();
  if (window.ResizeObserver) {
    new ResizeObserver(fit).observe(rail);
  } else {
    window.addEventListener('resize', fit);
    if (document.fonts) document.fonts.ready.then(fit);
    new MutationObserver(fit).observe(theatre.firstElementChild, {childList:true, subtree:true, attributes:true});
  }
})();
