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
  var bannerTitleEl = document.getElementById('fc-banner-title');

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

  var board = document.getElementById('fc-board');
  var rows = document.getElementById('fc-row-labels');
  var seal = document.getElementById('fc-seal');
  var note = document.getElementById('fc-note');
  var actions = document.getElementById('fc-actions');
  var again = document.getElementById('fc-again-btn');
  var phase, grid, lastFlip, suspect, verdict, delay;

  function coord(cell) {
    return 'Row ' + (cell.row + 1) + ' · Column ' + (cell.col + 1);
  }
  function isCell(cell, r, c) {
    return cell && cell.row === r && cell.col === c;
  }
  function focus(target) {
    target.focus({ preventScroll: true });
    target.scrollIntoView({ block: 'nearest' });
  }
  function setup() {
    clearTimeout(delay);
    secret.lock();
    grid = Logic.createEmptyGrid(6);
    lastFlip = suspect = verdict = null;
    phase = 'setup';
    errorEl.hidden = true;
    draw();
  }
  function draw() {
    var n = phase === 'setup' ? 5 : 6;
    var sealed = phase === 'sealed';
    var investigating = phase === 'guess';
    var revealing = phase === 'scan' || phase === 'done';
    var solved = verdict && isCell(suspect, verdict.row, verdict.col);
    var verdictText = solved ? 'Case solved!' : 'Missed this one';
    var stage = {
      setup: ['Player 1 · Witness', 'Set the trap', 'Ask the detective to look away. Make a pattern or try a random one.', 'Expand & continue', 'Tap squares to change their colour.'],
      flip: ['Player 1 · Witness', 'Hide one flip', 'While your partner looks away, change one square. The board will seal immediately.', 'Waiting for a flip', 'Flip any square, including the outer edge.'],
      sealed: ['Hand over the case', 'Evidence sealed', 'Pass the device to the detective. Only the detective should open the board.', 'Inspect board', 'Your secret is safe.'],
      guess: ['Player 2 · Detective', 'Name the square', 'Tap your suspect. You can change your guess until you verify it.', 'Verify my guess', 'Tap a square to mark it without flipping it.'],
      scan: ['Checking evidence', 'Verifying…', 'Tracing the changed row and column.', '', 'Checking your prediction…'],
      done: ['Case closed', verdictText, verdict ? 'Flipped square · ' + coord(verdict) : '', '', solved ? 'Your guess matched the flipped square.' : 'Blue ring = your guess. Red target = flipped square.']
    }[phase];
    phaseBadgeEl.textContent = stage[0];
    headingEl.textContent = stage[1];
    statusEl.textContent = stage[2];
    nextBtn.textContent = stage[3];
    note.textContent = stage[4];
    actions.hidden = revealing;
    nextBtn.disabled = phase === 'flip' || (investigating && !suspect) || revealing;
    undoBtn.hidden = !sealed;
    randomBtn.hidden = n !== 5;
    statsEl.textContent = suspect ? 'Your pick · ' + coord(suspect) : investigating ? 'No square selected' : '';
    statsEl.hidden = !statsEl.textContent;
    sizeEl.textContent = n + ' × ' + n;
    board.style.setProperty('--n', n);
    colLabelsEl.style.setProperty('--n', n);
    gridEl.style.setProperty('--n', n);
    gridEl.dataset.phase = phase === 'flip' ? '1' : phase;
    gridEl.setAttribute('aria-hidden',String(sealed));
    gridEl.setAttribute('aria-label', investigating ? 'Choose the changed square' : 'Evidence board');
    seal.hidden = !sealed;
    board.classList.toggle('sealed', sealed);
    var cols = '', lines = '', tiles = '';
    for (var r=0; r<n; r++) {
      cols += '<span>C' + (r+1) + '</span>';
      lines += '<span>R' + (r+1) + '</span>';
      for (var c=0; c<n; c++) {
        var extra = r===5 || c===5;
        var marked = verdict && (r===verdict.row || c===verdict.col);
        var hit = phase === 'done' && isCell(verdict,r,c);
        var chosen = isCell(suspect,r,c) && !hit;
        var dark = !!grid[r][c];
        var aria = 'Row '+(r+1)+' column '+(c+1)+(dark?', dark':', light')+
          (hit?', flipped square':'')+(isCell(suspect,r,c)?', your pick':'');
        var classes = (extra?'extra ':'')+(chosen?'fc-pick ':'')+(marked?'marked ':'')+
          (hit?'culprit ':'')+(marked && phase==='scan'?'trace':'');
        var wait = phase==='flip' ? (r+c-5)*40 : marked ? (r===verdict.row ? c*40 : 270+r*40) : 0;
        tiles += '<button type="button" data-cell="'+r+'-'+c+'" aria-label="'+aria+'" '+
          'aria-pressed="'+dark+'" class="'+classes+'" style="--wait:'+Math.max(wait,0)+'ms"'+
          (sealed || revealing?' disabled':'')+'>'+(hit?'◎':'')+'</button>';
      }
    }
    rows.innerHTML = lines;
    colLabelsEl.innerHTML = cols;
    gridEl.innerHTML = tiles;
    if (n === 5) {
      statsEl.textContent = gridEl.querySelectorAll('[aria-pressed="true"]').length + ' of 25 dark';
      statsEl.hidden = false;
    }
  }

  gridEl.addEventListener('click', function (e) {
    var tile = e.target.closest('button[data-cell]');
    if (!tile || tile.disabled) return;
    var parts = tile.dataset.cell.split('-').map(Number);
    var cell = { row:parts[0], col:parts[1] };
    var fromKeyboard = e.detail === 0;
    if (phase === 'guess') {
      suspect = cell;
    } else if (phase === 'setup' || phase === 'flip') {
      grid[cell.row][cell.col] ^= 1;
      if (phase === 'flip') {
        lastFlip = cell;
        phase = 'sealed';
      }
    } else return;
    Shell.sound('tile');
    draw();
    if (phase === 'sealed') {
      // No last-tile focus, hover marker, or flip animation survives the hand-off.
      focus(nextBtn);
      return;
    }
    var fresh = gridEl.querySelector('[data-cell="'+parts.join('-')+'"]');
    if (fromKeyboard) fresh.focus({preventScroll:true});
    if (phase === 'setup') fresh.classList.add('turn-tile');
  });
  undoBtn.addEventListener('click', function () {
    if (phase !== 'sealed' || !lastFlip) return;
    grid[lastFlip.row][lastFlip.col] ^= 1;
    lastFlip = null;
    phase = 'flip';
    Shell.sound('tile');
    draw();
    focus(gridEl.firstElementChild);
  });
  randomBtn.addEventListener('click', function () {
    if (phase !== 'setup') return;
    for (var r=0;r<5;r++) for (var c=0;c<5;c++) grid[r][c] = Math.random()<.5?1:0;
    Shell.sound('shuffle');
    draw();
  });
  nextBtn.addEventListener('click', function () {
    if (phase === 'setup' || phase === 'sealed') {
      if (phase === 'setup') {
        grid = Logic.addParityBorder(grid);
        phase = 'flip';
        Shell.sound('expand');
      } else {
        // Discard even the private undo coordinate before the detective can inspect.
        lastFlip = null;
        phase = 'guess';
        Shell.sound('switch');
      }
      draw();
      focus(gridEl.firstElementChild);
      return;
    }
    if (phase !== 'guess' || !suspect) return;
    // Compute the verdict only from the final board, independent of the chosen guess.
    verdict = Logic.findFlippedCell(grid);
    if (!verdict.found) {
      verdict = null;
      errorEl.textContent = 'The board cannot be verified. Reset to start a new case.';
      errorEl.hidden = false;
      return;
    }
    phase = 'scan';
    Shell.sound('trace');
    draw();
    function finish() {
      if (phase !== 'scan') return;
      var win = isCell(suspect,verdict.row,verdict.col);
      phase = 'done';
      draw();
      bannerTitleEl.textContent = (win?'Solved! ':'Flipped square · ')+coord(verdict)+'.';
      secret.unlock();
      Shell.sound(win?'success':'retry',.68);
    }
    if (reduce.matches) finish();
    else delay = setTimeout(finish,720);
  });
  resetBtn.addEventListener('click', function () {
    Shell.stopSound();
    Shell.sound('tile');
    setup();
  });
  again.addEventListener('click', function () {
    resetBtn.click();
    focus(gridEl.firstElementChild);
  });
  window.addEventListener('pagehide', function () { clearTimeout(delay); });
  window.addEventListener('pageshow', function (event) {
    if (event.persisted && phase === 'scan') setup();
  });
  setup();
})();
