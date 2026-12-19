(function () {
  'use strict';

  var Logic = window.KaprekarLogic;
  var Shell = window.QED_PAGE_SHELL;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  var form = document.getElementById('kap-form');
  var inputEl = document.getElementById('kap-input');
  var subEl = document.getElementById('kap-sub');
  var receiptEl = document.getElementById('kap-receipt');
  var randomBtn = document.getElementById('kap-random-btn');
  var exampleBtn = document.getElementById('kap-example-btn');
  var resetBtn = document.getElementById('reset');
  var bannerEl = document.getElementById('kap-banner');
  var openSecretBtn = document.getElementById('kap-open-secret');

  var RULE_HTML =
    '<p><strong>Kaprekar’s Constant:</strong> Indian mathematician <strong>D. R. Kaprekar</strong> discovered in 1949 that all 9,990 valid 4-digit numbers (with at least two different digits) reach <strong>6174</strong> within <strong>7 steps</strong>.</p>' +
    '<p>Each step keeps all four positions including leading zeros (e.g. <code>0378</code>), sorts the digits descending and ascending, and subtracts. Once you reach <strong>6174</strong>, the next step is <code>7641 − 1467 = 6174</code> — a fixed point.</p>' +
    '<p><strong>The Algebra:</strong> Writing descending digits <code>d ≥ c ≥ b ≥ a</code>, the difference is <code>999(d − a) + 90(c − b)</code>, which depends only on the two gaps <code>x = d − a</code> and <code>y = c − b</code>. Since <code>1 ≤ x ≤ 9</code> and <code>0 ≤ y ≤ x</code> (excluding <code>(0, 0)</code> for four identical digits), there are exactly <code>2 + 3 + … + 10 = 54</code> valid gap pairs — and every one collapses quickly onto 6174.</p>' +
    '<p><strong>Real-World Connection:</strong> Kaprekar’s routine is a finite discrete dynamical system with a single global attractor — the same idea behind fixed points and convergence in iterative algorithms.</p>';

  var secret = Shell.createSecretController({
    gameId: '01',
    buttonId: 'kap-open-secret',
    bannerId: 'kap-banner',
    ruleHtml: RULE_HTML,
    onReset: function () { resetAll(); }
  });

  var timers = [];
  var runToken = 0;
  var finished = false;

  function cancelRun() {
    runToken++;
    timers.forEach(clearTimeout);
    timers = [];
  }

  function later(fn, ms) {
    if (reduce.matches) { fn(); return; }
    timers.push(setTimeout(fn, ms));
  }

  function clearReceipt(message) {
    cancelRun();
    finished = false;
    secret.lock();
    receiptEl.classList.remove('stamped');
    inputEl.classList.remove('lcd-error');
    bannerEl.hidden = true;
    receiptEl.innerHTML = '<div class="receipt-empty">' + (message || 'Enter four digits. Press = to print the steps.') + '</div>';
    subEl.textContent = 'Leading zeros welcome (e.g. 0019)';
  }

  function resetAll() {
    inputEl.value = '';
    clearReceipt();
  }

  function solve() {
    cancelRun();
    secret.lock();
    receiptEl.classList.remove('stamped');
    inputEl.classList.remove('lcd-error');
    bannerEl.hidden = true;

    var res;
    try {
      res = Logic.kaprekarRoutine(inputEl.value);
    } catch (err) {
      finished = false;
      Shell.sound('retry');
      inputEl.classList.add('lcd-error');
      var msg = err && err.message ? err.message : 'Use four digits with at least two different values.';
      receiptEl.innerHTML = '<div class="receipt-msg">' + window.QEDShell.escapeHtml(msg) + '</div>';
      subEl.textContent = msg;
      return;
    }

    var token = runToken;
    finished = true;
    receiptEl.innerHTML = '<b>DESCENDING − ASCENDING</b>';
    subEl.textContent = 'Printing ' + res.stepCount + (res.stepCount === 1 ? ' step' : ' steps') + '…';

    res.steps.forEach(function (step, i) {
      later(function () {
        if (token !== runToken) return;
        var isFinal = step.result === Logic.KAPREKAR_TARGET;
        var row = document.createElement('div');
        row.className = 'receipt-step' + (isFinal ? ' receipt-final' : '');
        row.innerHTML =
          '<span class="step-idx">#' + step.stepNumber + '</span> ' +
          '<span>' + step.desc + ' − ' + step.asc + ' = <b>' + step.result + '</b></span>';
        receiptEl.appendChild(row);
        if (!reduce.matches || i === 0) {
          Shell.sound('printer', 0.88, 1 + i * 0.035);
        }
        if (isFinal) {
          receiptEl.classList.remove('stamped');
          void receiptEl.offsetWidth;
          receiptEl.classList.add('stamped');
          subEl.textContent = 'Reached 6174 in ' + res.stepCount + (res.stepCount === 1 ? ' step' : ' steps') + '!';
          secret.unlock();
          bannerEl.hidden = false;
          Shell.sound('success', 0.83);
        }
      }, i * 300);
    });
  }

  function pickRandom() {
    var s = '';
    do {
      s = String(Math.floor(Math.random() * 10000)).padStart(4, '0');
    } while (new Set(s.split('')).size < 2);
    inputEl.value = s;
    Shell.sound('key');
    solve();
  }

  inputEl.addEventListener('input', function () {
    inputEl.value = inputEl.value.replace(/\D/g, '').slice(0, 4);
    clearReceipt();
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    Shell.sound('key');
    solve();
  });

  document.querySelector('.pad').addEventListener('click', function (e) {
    var btn = e.target.closest('button[data-act]');
    if (!btn) return;
    var act = btn.getAttribute('data-act');
    if (act === '=') return; // handled by form submit
    Shell.sound('key');
    if (finished || act === 'C') {
      inputEl.value = '';
    }
    clearReceipt();
    if (act !== 'C' && inputEl.value.length < 4) {
      inputEl.value += act;
    }
  });

  randomBtn.addEventListener('click', pickRandom);
  exampleBtn.addEventListener('click', function () {
    inputEl.value = '3524';
    Shell.sound('key');
    solve();
  });
  resetBtn.addEventListener('click', function () {
    Shell.stopSound();
    Shell.sound('tile');
    resetAll();
  });
  window.addEventListener('pagehide', cancelRun);
})();
