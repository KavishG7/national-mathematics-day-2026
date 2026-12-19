(function () {
  'use strict';

  var Logic = window.FlippedCardLogic;
  var Shell = window.QED_PAGE_SHELL;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  var gridEl = document.getElementById('fc-grid');
  var colLabelsEl = document.getElementById('fc-col-labels');
  var sizeEl = document.getElementById('fc-size');
  var phaseBadgeEl = document.getElementById('fc-phase-badge');
  var headingEl = document.getElementById('fc-heading');
  var statusEl = document.getElementById('fc-status');
  var statsEl = document.getElementById('fc-stats');
  var nextBtn = document.getElementById('fc-next-btn');
  var undoBtn = document.getElementById('fc-undo-btn');
  var randomBtn = document.getElementById('fc-random-btn');
  var errorEl = document.getElementById('fc-error');
  var resetBtn = document.getElementById('reset');
  var bannerEl = document.getElementById('fc-banner');
  var bannerTitleEl = document.getElementById('fc-banner-title');
  var openSecretBtn = document.getElementById('fc-open-secret');

  var RULE_HTML =
    '<p><strong>2D Even Parity Code:</strong> When the board expands from 5×5 to 6×6, row 6 and column 6 are computed via XOR so every single row and every single column contains an <strong>even</strong> number of dark squares.</p>' +
    '<p>Flipping any single square — interior, parity border, or bottom-right corner — changes both its row and column from even to <strong>odd</strong>. Scanning finds the unique odd row and odd column; their intersection is the flipped square.</p>' +
    '<p><strong>Real-World Connection:</strong> Two-dimensional parity-check codes are the foundation of ECC server memory, QR code error correction, and digital communications.</p>';

  var secret = Shell.createSecretController({
    gameId: '05',
    buttonId: 'fc-open-secret',
    bannerId: 'fc-banner',
    ruleHtml: RULE_HTML,
    onReset: function () { resetGame(); }
  });

  var state = {
    grid: Logic.createEmptyGrid(6),
    phase: 0, // 0: 5x5 setup, 1: 6x6 wait for single flip, 2: single flip locked / ready to reveal, 3: revealed
    flippedCell: null, // { row, col } once visitor flips exactly one square
    result: null
  };
  var timers = [];
  var runToken = 0;

  function cancelTimers() {
    runToken++;
    timers.forEach(clearTimeout);
    timers = [];
  }

  function later(fn, ms) {
    if (reduce.matches) { fn(); return; }
    timers.push(setTimeout(fn, ms));
  }

  function countDark(n) {
    var total = 0;
    for (var r = 0; r < n; r++) {
      for (var c = 0; c < n; c++) {
        total += state.grid[r][c];
      }
    }
    return total;
  }

  function draw() {
    var activeFocus = document.activeElement && document.activeElement.getAttribute('data-cell');
    var n = state.phase === 0 ? 5 : 6;
    gridEl.style.setProperty('--n', n);
    gridEl.dataset.phase = String(state.phase);
    colLabelsEl.style.setProperty('--n', n);
    sizeEl.textContent = n + ' × ' + n;

    colLabelsEl.innerHTML = Array.from({ length: n }, function (_, i) {
      return '<span>C' + (i + 1) + '</span>';
    }).join('');

    var html = '';
    for (var r = 0; r < n; r++) {
      for (var c = 0; c < n; c++) {
        var isDark = state.grid[r][c] === 1;
        var isExtra = r === 5 || c === 5;
        var isMarked = state.result && (state.result.row === r || state.result.col === c);
        var isCulprit = state.result && state.result.row === r && state.result.col === c;
        html +=
          '<button type="button" data-cell="' + r + '-' + c + '" ' +
          'aria-label="Row ' + (r + 1) + ' column ' + (c + 1) + (isDark ? ', dark' : ', light') + '" ' +
          'aria-pressed="' + (isDark ? 'true' : 'false') + '" ' +
          'class="' + (isExtra ? 'extra ' : '') + (isMarked ? 'marked ' : '') + (isCulprit ? 'culprit' : '') + '" ' +
          (state.phase >= 2 ? 'disabled' : '') + '>' +
          (isCulprit ? '◎' : '') + '</button>';
      }
    }
    gridEl.innerHTML = html;

    var badges = ['Step 1 of 3', 'Step 2 of 3', 'Step 2 of 3 · Ready', 'Case closed'];
    var headings = ['Set the trap', 'Flip one tile', 'Ready to inspect', 'Case closed'];
    var msgs = [
      'Make a 5 × 5 pattern. Toggle as many squares as you like.',
      'Look away! Flip ONE square anywhere on the 6 × 6 board in private.',
      'One square flipped. Let the detective inspect the board!',
      state.result ? ('Row ' + (state.result.row + 1) + ' · Column ' + (state.result.col + 1)) : ''
    ];
    var btnLabels = ['Expand & continue', 'Waiting for a flip', 'Reveal the square', 'New case'];

    phaseBadgeEl.textContent = badges[state.phase];
    headingEl.textContent = headings[state.phase];
    statusEl.textContent = msgs[state.phase];
    var darkCount = countDark(n);
    statsEl.textContent = darkCount + (darkCount === 1 ? ' dark square' : ' dark squares') + (n === 6 ? ' · Parity border added' : '');
    nextBtn.textContent = btnLabels[state.phase];
    nextBtn.disabled = state.phase === 1;
    undoBtn.hidden = state.phase !== 2;
    randomBtn.hidden = state.phase !== 0;

    if (activeFocus) {
      var el = gridEl.querySelector('[data-cell="' + activeFocus + '"]');
      if (el && !el.disabled) el.focus({ preventScroll: true });
    }
  }

  function resetGame() {
    cancelTimers();
    secret.lock();
    state.grid = Logic.createEmptyGrid(6);
    state.phase = 0;
    state.flippedCell = null;
    state.result = null;
    errorEl.hidden = true;
    errorEl.textContent = '';
    bannerEl.hidden = true;
    draw();
  }

  gridEl.addEventListener('click', function (e) {
    var btn = e.target.closest('button[data-cell]');
    if (!btn || btn.disabled || state.phase >= 2) return;
    var parts = btn.getAttribute('data-cell').split('-').map(Number);
    var r = parts[0], c = parts[1];
    errorEl.hidden = true;
    state.grid[r][c] ^= 1;
    Shell.sound('tile');

    if (state.phase === 1) {
      // Lock the expanded 6x6 board after exactly one flip so extra clicks can never corrupt parity.
      state.flippedCell = { row: r, col: c };
      state.phase = 2;
    }

    draw();
    var target = gridEl.querySelector('[data-cell="' + r + '-' + c + '"]');
    if (target) target.classList.add('turn-tile');
  });

  undoBtn.addEventListener('click', function () {
    if (state.phase !== 2 || !state.flippedCell) return;
    state.grid[state.flippedCell.row][state.flippedCell.col] ^= 1;
    state.flippedCell = null;
    state.phase = 1;
    errorEl.hidden = true;
    Shell.sound('tile');
    draw();
  });

  randomBtn.addEventListener('click', function () {
    if (state.phase !== 0) return;
    state.grid = Logic.createEmptyGrid(6);
    for (var r = 0; r < 5; r++) {
      for (var c = 0; c < 5; c++) {
        state.grid[r][c] = Math.random() < 0.5 ? 1 : 0;
      }
    }
    errorEl.hidden = true;
    Shell.sound('shuffle');
    draw();
  });

  nextBtn.addEventListener('click', function () {
    errorEl.hidden = true;
    if (state.phase === 3) {
      Shell.sound('switch');
      resetGame();
      return;
    }
    if (state.phase === 0) {
      state.grid = Logic.addParityBorder(state.grid);
      state.phase = 1;
      Shell.sound('expand');
      draw();
      Array.prototype.forEach.call(gridEl.children, function (b, i) {
        if (b.classList.contains('extra')) {
          var r = Math.floor(i / 6), c = i % 6;
          b.style.setProperty('--wait', ((r + c - 5) * 40) + 'ms');
        }
      });
      return;
    }

    var detection = Logic.findFlippedCell(state.grid);
    if (!detection.found) {
      Shell.sound('retry');
      errorEl.textContent = detection.oddRows.length === 0
        ? 'No square was flipped yet — flip exactly ONE square first.'
        : 'More than one square was flipped — leave only ONE square flipped to reveal it.';
      errorEl.hidden = false;
      return;
    }

    cancelTimers();
    var token = runToken;
    state.result = detection;
    state.phase = 3;
    Shell.sound('trace');
    draw();

    Array.prototype.forEach.call(gridEl.children, function (b, i) {
      var r = Math.floor(i / 6), c = i % 6;
      if (r === detection.row || c === detection.col) {
        var ms = (r === detection.row && c === detection.col) ? 590 : (r === detection.row ? c * 40 : 270 + r * 40);
        b.style.setProperty('--wait', ms + 'ms');
        b.classList.add('trace');
      }
    });

    var verdict = 'Row ' + (detection.row + 1) + ' · Column ' + (detection.col + 1);
    statusEl.textContent = 'Checking the rows and columns…';
    nextBtn.disabled = true;

    later(function () {
      if (token !== runToken || state.phase !== 3) return;
      statusEl.textContent = verdict;
      nextBtn.disabled = false;
      bannerTitleEl.textContent = 'Caught it! ' + verdict;
      bannerEl.hidden = false;
      secret.unlock();
      Shell.sound('success', 0.68);
    }, 660);
  });

  resetBtn.addEventListener('click', function () {
    Shell.stopSound();
    Shell.sound('tile');
    resetGame();
  });
  window.addEventListener('pagehide', cancelTimers);

  resetGame();
})();
