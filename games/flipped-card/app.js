(function () {
  'use strict';

  var Logic = window.FlippedCardLogic;
  var Animate = window.MathsDayAnimate;

  var state = {
    grid: Logic.createEmptyGrid(6),
    phase: 0 // 0: 5x5 setup, 1: 6x6 flip 1 square, 2: revealed
  };

  var promptEl = document.getElementById('fc-prompt');
  var gridEl = document.getElementById('fc-grid');
  var actionBtn = document.getElementById('fc-action-btn');
  var randomBtn = document.getElementById('fc-random-btn');
  var resetBtn = document.getElementById('fc-reset-btn');
  var errorEl = document.getElementById('fc-error');
  var resultEl = document.getElementById('fc-result');

  window.MathsDayShell.mountShell({ rootPath: '../..' });

  var stepper = window.MathsDayStepper.create({
    counterId: 'fc-step-counter',
    visualId: 'fc-step-visual',
    textId: 'fc-step-text',
    prevId: 'fc-step-prev',
    nextId: 'fc-step-next',
    autoId: 'fc-step-auto',
    steps: [
      {
        visual: '<div class="result-box" style="margin-top:0;"><span class="mono">5×5 pattern → add 6th parity row &amp; 6th parity column</span></div>',
        text: '<strong>1. Balance Every Row &amp; Column:</strong> The laptop adds one extra square at the end of every row and column so each of the 6 rows and 6 columns contains an <strong>even</strong> number of dark squares.'
      },
      {
        visual: '<div class="result-box" style="margin-top:0;"><span class="mono">Visitor flips square (Row 3, Col 4)</span></div>',
        text: '<strong>2. Flip One Square:</strong> Changing any single square flips its parity (<span class="mono">0 ↔ 1</span>), turning both its row and its column from even to <strong>odd</strong>.'
      },
      {
        visual: '<div class="result-box result-box--success" style="margin-top:0;"><span class="mono">Odd row 3 ∩ Odd col 4 = Exact flipped square!</span></div>',
        text: '<strong>3. Intersect the Odd Row &amp; Column:</strong> Scanning the 6 rows finds the unique odd row, and scanning the 6 columns finds the unique odd column. Where they cross is the flipped square!'
      }
    ]
  });

  var gate = window.MathsDaySecretGate.init({
    onReset: function () {
      stepper.reset();
      resetGame();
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
  });

  function render(foundCell) {
    var n = state.phase === 0 ? 5 : 6;
    gridEl.style.gridTemplateColumns = 'repeat(' + n + ', minmax(0, 1fr))';
    gridEl.innerHTML = '';

    for (var r = 0; r < n; r++) {
      for (var c = 0; c < n; c++) {
        (function (row, col) {
          var btn = document.createElement('button');
          btn.type = 'button';
          var isDark = state.grid[row][col] === 1;
          var isFound = foundCell && foundCell.found && foundCell.row === row && foundCell.col === col;

          btn.className = 'parity-cell' +
            (isDark ? ' parity-cell--dark' : '') +
            (isFound ? ' parity-cell--found' : '');
          btn.setAttribute('aria-pressed', String(isDark));
          btn.setAttribute('aria-label', 'Row ' + (row + 1) + ', column ' + (col + 1) + (isDark ? ', dark' : ', light'));
          btn.textContent = isFound ? '★' : '';

          btn.addEventListener('click', function () {
            if (state.phase === 2) return;
            errorEl.textContent = '';
            state.grid[row][col] ^= 1;
            render();
            Animate.pulse(gridEl);
          });

          gridEl.appendChild(btn);
        })(r, c);
      }
    }

    var prompts = [
      'Step 1: Click squares on the 5×5 board to set any dark/light pattern.',
      'Step 2: Look away, visitor! Flip ONE square anywhere on the 6×6 board, then press Reveal.',
      'Step 3: Found the exact square you flipped!'
    ];
    promptEl.textContent = prompts[state.phase];
    actionBtn.textContent = ['Continue to 6×6', 'Reveal', 'Play again'][state.phase];
    randomBtn.hidden = state.phase !== 0;
  }

  function resetGame() {
    state.grid = Logic.createEmptyGrid(6);
    state.phase = 0;
    errorEl.textContent = '';
    resultEl.hidden = true;
    render();
  }

  function randomize5x5() {
    if (state.phase !== 0) return;
    state.grid = Logic.createEmptyGrid(6);
    for (var r = 0; r < 5; r++) {
      for (var c = 0; c < 5; c++) {
        state.grid[r][c] = Math.random() < 0.5 ? 1 : 0;
      }
    }
    errorEl.textContent = '';
    render();
  }

  actionBtn.addEventListener('click', function () {
    errorEl.textContent = '';
    if (state.phase === 2) {
      resetGame();
      return;
    }
    if (state.phase === 0) {
      state.grid = Logic.addParityBorder(state.grid);
      state.phase = 1;
      render();
      Animate.popIn(gridEl);
      return;
    }

    var detection = Logic.findFlippedCell(state.grid);
    if (!detection.found) {
      errorEl.textContent = detection.oddRows.length === 0
        ? 'No square was flipped yet — click exactly ONE square to flip it.'
        : 'More than one square was flipped — flip only ONE square for the reveal.';
      return;
    }

    state.phase = 2;
    render(detection);
    resultEl.className = 'result-box result-box--success';
    resultEl.innerHTML =
      '<div><strong>Flipped square:</strong> Row <span class="mono">' + (detection.row + 1) +
      '</span>, Column <span class="mono">' + (detection.col + 1) + '</span></div>' +
      '<span class="badge badge--success">Detected</span>';
    resultEl.hidden = false;
    Animate.popIn(resultEl);
  });

  randomBtn.addEventListener('click', randomize5x5);
  resetBtn.addEventListener('click', resetGame);
  resetGame();
})();
