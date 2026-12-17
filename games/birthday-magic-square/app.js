(function () {
  'use strict';

  var Logic = window.BirthdaySquareLogic;
  var Animate = window.MathsDayAnimate;

  var dateInput = document.getElementById('bms-date');
  var goBtn = document.getElementById('bms-go-btn');
  var ramanujanBtn = document.getElementById('bms-ramanujan-btn');
  var resetBtn = document.getElementById('bms-reset-btn');
  var gridEl = document.getElementById('bms-grid');
  var resultEl = document.getElementById('bms-result');
  var errorEl = document.getElementById('bms-error');

  window.MathsDayShell.mountShell({ rootPath: '../..' });

  var stepper = window.MathsDayStepper.create({
    counterId: 'bms-step-counter',
    visualId: 'bms-step-visual',
    textId: 'bms-step-text',
    prevId: 'bms-step-prev',
    nextId: 'bms-step-next',
    autoId: 'bms-step-auto',
    steps: [
      {
        visual: '<div class="bms-formula-grid"><span class="bms-formula-cell bms-formula-cell--top">a</span><span class="bms-formula-cell bms-formula-cell--top">b</span><span class="bms-formula-cell bms-formula-cell--top">c</span><span class="bms-formula-cell bms-formula-cell--top">d</span></div>',
        text: '<strong>1. Place Your Date on the Top Row:</strong> Split DD-MM-CCYY into four numbers <span class="mono">(a, b, c, d)</span>. The target magic total is <span class="mono">a + b + c + d</span>.'
      },
      {
        visual: '<div class="bms-formula-grid"><span class="bms-formula-cell bms-formula-cell--top">a</span><span class="bms-formula-cell bms-formula-cell--top">b</span><span class="bms-formula-cell bms-formula-cell--top">c</span><span class="bms-formula-cell bms-formula-cell--top">d</span><span class="bms-formula-cell">d+1</span><span class="bms-formula-cell">c−1</span><span class="bms-formula-cell">b−3</span><span class="bms-formula-cell">a+3</span></div>',
        text: '<strong>2. Offset Row 2 by (+1, −1, −3, +3):</strong> Notice <span class="mono">+1 − 1 − 3 + 3 = 0</span>, so Row 2 still adds to <span class="mono">a + b + c + d</span> while pairing each letter into a different column!'
      },
      {
        visual: '<div class="bms-formula-grid"><span class="bms-formula-cell bms-formula-cell--top">a</span><span class="bms-formula-cell bms-formula-cell--top">b</span><span class="bms-formula-cell bms-formula-cell--top">c</span><span class="bms-formula-cell bms-formula-cell--top">d</span><span class="bms-formula-cell">d+1</span><span class="bms-formula-cell">c−1</span><span class="bms-formula-cell">b−3</span><span class="bms-formula-cell">a+3</span><span class="bms-formula-cell">b−2</span><span class="bms-formula-cell">a+2</span><span class="bms-formula-cell">d+2</span><span class="bms-formula-cell">c−2</span><span class="bms-formula-cell">c+1</span><span class="bms-formula-cell">d−1</span><span class="bms-formula-cell">a+1</span><span class="bms-formula-cell">b−1</span></div>',
        text: '<strong>3. Complete Rows 3 &amp; 4:</strong> Every row, column, and diagonal contains <span class="mono">a, b, c, d</span> once each, and every offset cancels to <span class="mono">0</span>!'
      }
    ]
  });

  var gate = window.MathsDaySecretGate.init({
    onReset: function () {
      stepper.reset();
      resetPlay();
    },
    onUnlock: function () {
      stepper.reset();
    }
  });

  document.getElementById('hero-play-btn').addEventListener('click', function () {
    gate.switchTab('play');
    document.getElementById('panel-play').scrollIntoView({
      behavior: Animate.prefersReducedMotion() ? 'auto' : 'smooth',
      block: 'start'
    });
    dateInput.focus();
  });

  function renderSquare(isoDate) {
    errorEl.textContent = '';
    try {
      var sq = Logic.buildMagicSquare(isoDate);
      gridEl.innerHTML = '';
      gridEl.hidden = false;

      sq.cells.forEach(function (num, idx) {
        var cell = document.createElement('div');
        cell.className = 'bms-cell' + (idx < 4 ? ' bms-cell--top' : '');
        cell.setAttribute('role', 'gridcell');
        cell.textContent = String(num);
        gridEl.appendChild(cell);

        Animate.animateElement(
          cell,
          [{ opacity: 0, transform: 'scale(0.86)' }, { opacity: 1, transform: 'scale(1)' }],
          { duration: 220, delay: idx * 22 }
        );
      });

      resultEl.className = 'result-box result-box--success';
      resultEl.innerHTML =
        '<div><div class="muted" style="font-size: var(--text-xs);">Every row, column &amp; diagonal totals</div>' +
        '<div class="big-display">' + sq.magicSum + '</div></div>' +
        '<span class="badge badge--success">Magic Square</span>';
      resultEl.hidden = false;
    } catch (err) {
      gridEl.hidden = true;
      resultEl.hidden = true;
      errorEl.textContent = err && err.message ? err.message : 'Choose a valid date.';
    }
  }

  function resetPlay() {
    dateInput.value = '';
    gridEl.innerHTML = '';
    gridEl.hidden = true;
    resultEl.hidden = true;
    errorEl.textContent = '';
  }

  goBtn.addEventListener('click', function () {
    renderSquare(dateInput.value);
  });

  dateInput.addEventListener('change', function () {
    if (dateInput.value) renderSquare(dateInput.value);
  });

  ramanujanBtn.addEventListener('click', function () {
    dateInput.value = '1887-12-22';
    renderSquare('1887-12-22');
  });

  resetBtn.addEventListener('click', resetPlay);
})();
