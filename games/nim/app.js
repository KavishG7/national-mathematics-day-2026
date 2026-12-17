/* ==========================================================================
   Nim (3, 5, 7) · UI Controller
   Depends on: MathsDayShell, MathsDayAnimate, MathsDaySecretGate, NimLogic
   ========================================================================== */

(function () {
  'use strict';

  var Logic = window.NimLogic;
  var Animate = window.MathsDayAnimate;

  var WORKED_STEPS = [
    {
      piles: [3, 5, 7],
      text: '<strong>1. Starting Position [3, 5, 7]:</strong> Write each row in binary: <span class="mono">011</span>, <span class="mono">101</span>, <span class="mono">111</span>. The 1s column has three <span class="mono">1</span>s (odd!), so the Nim-sum is <span class="mono">001</span> (non-zero).'
    },
    {
      piles: [2, 5, 7],
      text: '<strong>2. First Player Takes 1 Stone:</strong> Reducing Row 1 from <span class="mono">3</span> to <span class="mono">2</span> (<span class="mono">011 → 010</span>) flips the 1s column to even! Now every binary column has an even number of <span class="mono">1</span>s (XOR = <span class="mono">000</span>).'
    },
    {
      piles: [2, 5, 4],
      text: '<strong>3. Opponent Must Break Parity:</strong> Suppose your opponent takes 3 stones from Row 3 (<span class="mono">7 → 4</span>). Immediately the 1s column becomes odd again (XOR = <span class="mono">011</span>).'
    },
    {
      piles: [2, 4, 4],
      text: '<strong>4. Restore Balance &amp; Win:</strong> Take 1 from Row 2 (<span class="mono">5 → 4</span>) to reach <span class="mono">[2, 4, 4]</span> (XOR = <span class="mono">000</span>). Whatever your opponent removes from one <span class="mono">4</span>, you can mirror or rebalance until you take the final stone!'
    }
  ];

  var state = {
    piles: Logic.INITIAL_PILES.slice(),
    busy: false,
    over: false,
    computerFirst: false,
    dissolving: null, // { row, fromIndex, count }
    timer: null,
    stepIndex: 0,
    autoplayTimer: null
  };

  var boardEl = document.getElementById('nim-board');
  var statusBoxEl = document.getElementById('nim-status');
  var statusTextEl = document.getElementById('nim-status-text');
  var statusBadgeEl = document.getElementById('nim-status-badge');
  var btnYouStart = document.getElementById('start-human-btn');
  var btnLaptopStart = document.getElementById('start-laptop-btn');

  var stepCounterEl = document.getElementById('nim-step-counter');
  var stepVisualEl = document.getElementById('nim-step-visual');
  var stepTextEl = document.getElementById('nim-step-text');
  var stepPrevBtn = document.getElementById('nim-step-prev');
  var stepNextBtn = document.getElementById('nim-step-next');
  var stepAutoBtn = document.getElementById('nim-step-auto');

  window.MathsDayShell.mountShell({
    rootPath: '../..'
  });

  var secretGate = window.MathsDaySecretGate.init({
    onReset: function () {
      stopAutoplay();
      state.stepIndex = 0;
      startNewGame(false);
    },
    onUnlock: function () {
      state.stepIndex = 0;
      renderWorkedStep();
    }
  });

  document.getElementById('hero-play-btn').addEventListener('click', function () {
    secretGate.switchTab('play');
    var playPanel = document.getElementById('panel-play');
    if (playPanel && typeof playPanel.scrollIntoView === 'function') {
      playPanel.scrollIntoView({
        behavior: Animate.prefersReducedMotion() ? 'auto' : 'smooth',
        block: 'start'
      });
    }
  });

  function clearPendingTimer() {
    if (state.timer) {
      clearTimeout(state.timer);
      state.timer = null;
    }
  }

  function setStatus(message, mode, badgeText) {
    statusBoxEl.className = 'nim-status';
    if (mode === 'win') statusBoxEl.classList.add('nim-status--win');
    if (mode === 'lose') statusBoxEl.classList.add('nim-status--lose');

    statusTextEl.textContent = message;

    statusBadgeEl.className = 'badge';
    if (mode === 'win') {
      statusBadgeEl.classList.add('badge--success');
    } else if (mode === 'lose') {
      statusBadgeEl.classList.add('badge--error');
    } else {
      statusBadgeEl.classList.add('badge--navy');
    }
    statusBadgeEl.textContent = badgeText;
  }

  function highlightPreview(rowEl, startIndex) {
    var buttons = rowEl.querySelectorAll('.nim-stone');
    buttons.forEach(function (btn, idx) {
      if (idx >= startIndex) {
        btn.classList.add('nim-stone--preview');
      } else {
        btn.classList.remove('nim-stone--preview');
      }
    });
  }

  function clearPreview(rowEl) {
    var buttons = rowEl.querySelectorAll('.nim-stone');
    buttons.forEach(function (btn) {
      btn.classList.remove('nim-stone--preview');
    });
  }

  function renderBoard() {
    boardEl.innerHTML = '';

    state.piles.forEach(function (count, r) {
      var rowEl = document.createElement('div');
      rowEl.className = 'nim-row';

      var meta = document.createElement('div');
      meta.className = 'nim-row__meta';
      meta.innerHTML =
        '<span class="nim-row__label">Row ' + (r + 1) + '</span>' +
        '<span class="nim-row__count">' + count + (count === 1 ? ' stone' : ' stones') + '</span>';
      rowEl.appendChild(meta);

      var stonesWrap = document.createElement('div');
      stonesWrap.className = 'nim-row__stones';
      stonesWrap.setAttribute('role', 'group');
      stonesWrap.setAttribute('aria-label', 'Row ' + (r + 1) + ', ' + count + ' stones remaining');

      var dissolveCount =
        state.dissolving && state.dissolving.row === r && !Animate.prefersReducedMotion()
          ? state.dissolving.count
          : 0;

      if (count === 0 && dissolveCount === 0) {
        var emptyNote = document.createElement('span');
        emptyNote.className = 'nim-empty-note';
        emptyNote.textContent = 'Empty';
        stonesWrap.appendChild(emptyNote);
      } else {
        for (var i = 0; i < count; i++) {
          (function (index) {
            var takeAmount = count - index;
            var btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'nim-stone';
            btn.disabled = state.busy || state.over;
            btn.setAttribute(
              'aria-label',
              'Row ' + (r + 1) + ', take ' + takeAmount + (takeAmount === 1 ? ' stone' : ' stones')
            );
            btn.title = 'Take ' + takeAmount;

            btn.addEventListener('mouseenter', function () {
              if (!state.busy && !state.over) highlightPreview(stonesWrap, index);
            });
            btn.addEventListener('mouseleave', function () {
              clearPreview(stonesWrap);
            });
            btn.addEventListener('focus', function () {
              if (!state.busy && !state.over) highlightPreview(stonesWrap, index);
            });
            btn.addEventListener('blur', function () {
              clearPreview(stonesWrap);
            });
            btn.addEventListener('click', function () {
              onHumanTake(r, takeAmount);
            });

            stonesWrap.appendChild(btn);
          })(i);
        }

        for (var d = 0; d < dissolveCount; d++) {
          var ghost = document.createElement('span');
          ghost.className = 'nim-stone nim-stone--dissolving';
          ghost.setAttribute('aria-hidden', 'true');
          stonesWrap.appendChild(ghost);
        }
      }

      rowEl.appendChild(stonesWrap);
      boardEl.appendChild(rowEl);
    });
  }

  function onHumanTake(rowIndex, takeAmount) {
    if (state.busy || state.over) return;

    state.piles = Logic.applyMove(state.piles, rowIndex, takeAmount);
    state.dissolving = { row: rowIndex, count: takeAmount };

    if (Logic.isGameOver(state.piles)) {
      state.over = true;
      state.busy = false;
      renderBoard();
      setStatus('You took the last stone — you win!', 'win', 'Victory');
      Animate.pulse(statusBoxEl);
      return;
    }

    state.busy = true;
    renderBoard();
    setStatus(
      'You took ' + takeAmount + ' from Row ' + (rowIndex + 1) + '. Laptop is thinking…',
      'neutral',
      'Laptop turn'
    );

    clearPendingTimer();
    state.timer = setTimeout(function () {
      runComputerMove();
    }, Animate.clampDuration(380));
  }

  function runComputerMove() {
    if (state.over || Logic.isGameOver(state.piles)) return;

    var move = Logic.computeComputerMove(state.piles);
    state.piles = move.nextPiles;
    state.dissolving = { row: move.row, count: move.take };
    state.busy = false;

    if (Logic.isGameOver(state.piles)) {
      state.over = true;
      renderBoard();
      setStatus(
        'Laptop took ' + move.take + ' from Row ' + (move.row + 1) + ' and wins.',
        'lose',
        'Laptop wins'
      );
      Animate.pulse(statusBoxEl);
      return;
    }

    renderBoard();
    setStatus(
      'Laptop took ' + move.take + ' from Row ' + (move.row + 1) + '. Your turn.',
      'neutral',
      'Your turn'
    );
  }

  function startNewGame(laptopStarts) {
    clearPendingTimer();
    state.piles = Logic.INITIAL_PILES.slice();
    state.over = false;
    state.dissolving = null;
    state.computerFirst = Boolean(laptopStarts);

    btnYouStart.setAttribute('aria-pressed', String(!state.computerFirst));
    btnLaptopStart.setAttribute('aria-pressed', String(state.computerFirst));

    if (state.computerFirst) {
      state.busy = true;
      renderBoard();
      setStatus('Laptop starts and is choosing its first move…', 'neutral', 'Laptop turn');
      state.timer = setTimeout(function () {
        runComputerMove();
      }, Animate.clampDuration(340));
    } else {
      state.busy = false;
      renderBoard();
      setStatus('Your turn — pick any stone to take it and all stones to its right.', 'neutral', 'Your turn');
    }
  }

  btnYouStart.addEventListener('click', function () {
    startNewGame(false);
  });

  btnLaptopStart.addEventListener('click', function () {
    startNewGame(true);
  });

  // =========================================================================
  // Learn the Secret · Binary & XOR Stepper
  // =========================================================================

  function stopAutoplay() {
    if (state.autoplayTimer) {
      clearInterval(state.autoplayTimer);
      state.autoplayTimer = null;
    }
    if (stepAutoBtn) {
      stepAutoBtn.textContent = 'Auto-play';
    }
  }

  function renderWorkedStep() {
    var current = WORKED_STEPS[state.stepIndex];
    var bins = Logic.toBinaryRows(current.piles);
    var xor = Logic.nimSum(current.piles);

    stepCounterEl.textContent = 'Step ' + (state.stepIndex + 1) + ' of ' + WORKED_STEPS.length;
    stepPrevBtn.disabled = state.stepIndex === 0;
    stepNextBtn.disabled = state.stepIndex === WORKED_STEPS.length - 1;

    var colTotals = [0, 0, 0];
    var rowsHtml = current.piles
      .map(function (count, idx) {
        var bits = bins[idx].split('');
        bits.forEach(function (b, bi) {
          colTotals[bi] += Number(b);
        });
        return (
          '<tr>' +
            '<td>Row ' + (idx + 1) + ' (' + count + ')</td>' +
            '<td class="' + (bits[0] === '1' ? 'binary-bit--one' : '') + '">' + bits[0] + '</td>' +
            '<td class="' + (bits[1] === '1' ? 'binary-bit--one' : '') + '">' + bits[1] + '</td>' +
            '<td class="' + (bits[2] === '1' ? 'binary-bit--one' : '') + '">' + bits[2] + '</td>' +
          '</tr>'
        );
      })
      .join('');

    var parityHtml = colTotals
      .map(function (sum) {
        var isEven = sum % 2 === 0;
        return (
          '<td class="' + (isEven ? 'parity-even' : 'parity-odd') + '">' +
            (isEven ? '0 (Even)' : '1 (Odd)') +
          '</td>'
        );
      })
      .join('');

    stepVisualEl.innerHTML =
      '<table class="binary-matrix" aria-label="Binary decomposition and XOR parity">' +
        '<thead><tr><th>Row (Stones)</th><th>4s</th><th>2s</th><th>1s</th></tr></thead>' +
        '<tbody>' +
          rowsHtml +
          '<tr class="binary-parity-row">' +
            '<td>XOR = ' + xor.toString(2).padStart(3, '0') + '</td>' +
            parityHtml +
          '</tr>' +
        '</tbody>' +
      '</table>';

    stepTextEl.innerHTML = current.text;
    Animate.popIn(stepVisualEl);
  }

  stepPrevBtn.addEventListener('click', function () {
    stopAutoplay();
    if (state.stepIndex > 0) {
      state.stepIndex--;
      renderWorkedStep();
    }
  });

  stepNextBtn.addEventListener('click', function () {
    stopAutoplay();
    if (state.stepIndex < WORKED_STEPS.length - 1) {
      state.stepIndex++;
      renderWorkedStep();
    }
  });

  stepAutoBtn.addEventListener('click', function () {
    if (state.autoplayTimer) {
      stopAutoplay();
      return;
    }
    state.stepIndex = 0;
    renderWorkedStep();
    stepAutoBtn.textContent = 'Pause';
    state.autoplayTimer = setInterval(function () {
      if (state.stepIndex < WORKED_STEPS.length - 1) {
        state.stepIndex++;
        renderWorkedStep();
      } else {
        stopAutoplay();
      }
    }, 1800);
  });

  startNewGame(false);
  renderWorkedStep();
})();
