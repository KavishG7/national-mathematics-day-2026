/* ==========================================================================
   Mind Reader · UI Controller
   Depends on: MathsDayShell, MathsDayAnimate, MathsDaySecretGate, MindReaderLogic
   ========================================================================== */

(function () {
  'use strict';

  var Logic = window.MindReaderLogic;
  var Animate = window.MathsDayAnimate;

  var SAMPLE_SEQUENCE = 'FJFJFJFJFF';

  var state = {
    game: Logic.createState(),
    trail: [], // last 16 entries: { key, hit }
    lastStep: null,
    stepIndex: 0,
    autoplayTimer: null
  };

  var accuracyEl = document.getElementById('mr-accuracy');
  var fractionEl = document.getElementById('mr-fraction');
  var meterFillEl = document.getElementById('mr-meter-fill');
  var meterBadgeEl = document.getElementById('mr-meter-badge');
  var progressCountEl = document.getElementById('mr-progress-count');
  var progressFillEl = document.getElementById('mr-progress-fill');
  var lastGuessEl = document.getElementById('mr-last-guess');
  var trailEl = document.getElementById('mr-trail');
  var outcomeEl = document.getElementById('mr-outcome');

  var btnF = document.getElementById('press-f-btn');
  var btnJ = document.getElementById('press-j-btn');
  var resetBtn = document.getElementById('mr-reset-btn');

  var stepCounterEl = document.getElementById('mr-step-counter');
  var stepVisualEl = document.getElementById('mr-step-visual');
  var stepTextEl = document.getElementById('mr-step-text');
  var stepPrevBtn = document.getElementById('mr-step-prev');
  var stepNextBtn = document.getElementById('mr-step-next');
  var stepAutoBtn = document.getElementById('mr-step-auto');

  window.MathsDayShell.mountShell({
    rootPath: '../..'
  });

  var secretGate = window.MathsDaySecretGate.init({
    onReset: function () {
      stopAutoplay();
      state.stepIndex = 0;
      resetGame();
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

  function handlePress(key) {
    var result = Logic.recordPress(state.game, key);
    state.game = result.state;
    state.lastStep = result;
    state.trail.push({ key: result.key, hit: result.hit });
    if (state.trail.length > 16) {
      state.trail.shift();
    }

    var targetBtn = key === 'F' ? btnF : btnJ;
    Animate.pulse(targetBtn);
    renderPlay();
  }

  function renderPlay() {
    var total = state.game.total;
    var hits = state.game.hits;
    var pct = Logic.getAccuracyPercent(hits, total);
    var outcome = Logic.evaluateOutcome(hits, total);

    accuracyEl.textContent = pct + '%';
    fractionEl.textContent = 'Laptop guessed ' + hits + ' of ' + total;

    meterFillEl.style.width = pct + '%';
    meterFillEl.setAttribute('aria-valuenow', String(pct));
    if (total > 0 && hits * 2 >= total) {
      meterFillEl.classList.add('meter-fill--laptop');
      meterBadgeEl.className = 'badge badge--maroon';
      meterBadgeEl.textContent = 'Laptop ≥ 50%';
    } else if (total > 0) {
      meterFillEl.classList.remove('meter-fill--laptop');
      meterBadgeEl.className = 'badge badge--success';
      meterBadgeEl.textContent = 'Under 50%';
    } else {
      meterFillEl.classList.remove('meter-fill--laptop');
      meterBadgeEl.className = 'badge badge--navy';
      meterBadgeEl.textContent = 'Waiting for press';
    }

    var cappedProgress = Math.min(total, Logic.TARGET_PRESSES);
    progressCountEl.textContent = total + ' / ' + Logic.TARGET_PRESSES + ' presses';
    progressFillEl.style.width = Math.round((cappedProgress / Logic.TARGET_PRESSES) * 100) + '%';

    if (state.lastStep) {
      lastGuessEl.innerHTML =
        '<span>Laptop predicted <strong class="mono">' + state.lastStep.prediction +
        '</strong> · You pressed <strong class="mono">' + state.lastStep.key + '</strong></span>' +
        (state.lastStep.hit
          ? '<span class="badge badge--maroon">Laptop hit</span>'
          : '<span class="badge badge--success">You dodged</span>');
    } else {
      lastGuessEl.innerHTML = '<span class="muted">Press F or J to start the 100-press test.</span>';
    }

    trailEl.innerHTML = '';
    state.trail.forEach(function (item) {
      var chip = document.createElement('span');
      chip.className = 'trail-chip ' + (item.hit ? 'trail-chip--hit' : 'trail-chip--miss');
      chip.textContent = item.key;
      chip.title = item.hit ? 'Laptop predicted right' : 'Laptop missed';
      trailEl.appendChild(chip);
    });

    if (outcome.reachedTarget) {
      outcomeEl.hidden = false;
      outcomeEl.className = 'outcome-banner ' + (outcome.visitorWins ? 'outcome-banner--win' : 'outcome-banner--lose');
      if (outcome.visitorWins) {
        outcomeEl.innerHTML =
          '<div><strong>You beat the laptop!</strong> Laptop accuracy is <span class="mono">' +
          pct + '%</span> (under 50% after 100 presses).</div>' +
          '<span class="badge badge--success">Challenge beaten</span>';
      } else {
        outcomeEl.innerHTML =
          '<div><strong>The laptop read your rhythm!</strong> Accuracy reached <span class="mono">' +
          pct + '%</span> at 100+ presses.</div>' +
          '<span class="badge badge--maroon">50% or higher</span>';
      }
    } else {
      outcomeEl.hidden = true;
    }
  }

  function resetGame() {
    state.game = Logic.createState();
    state.trail = [];
    state.lastStep = null;
    renderPlay();
  }

  btnF.addEventListener('click', function () {
    handlePress('F');
  });
  btnJ.addEventListener('click', function () {
    handlePress('J');
  });
  resetBtn.addEventListener('click', resetGame);

  document.addEventListener('keydown', function (event) {
    if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;
    var panelPlay = document.getElementById('panel-play');
    if (!panelPlay || panelPlay.hidden) return;
    var tag = event.target && event.target.tagName;
    if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;

    var key = event.key ? event.key.toUpperCase() : '';
    if (key === 'F' || key === 'J') {
      event.preventDefault();
      handlePress(key);
    }
  });

  // =========================================================================
  // Learn the Secret · 4-Press Window Stepper
  // =========================================================================

  var WORKED_STEPS = [
    {
      windowStart: 0,
      targetIdx: 4,
      context: 'FJFJ',
      counts: { F: 0, J: 0 },
      text: '<strong>1. Build a 4-Press Context:</strong> After the first four presses <span class="mono">F J F J</span>, the laptop checks what has followed <span class="mono">FJFJ</span> before. No matches yet (<span class="mono">F:0, J:0</span>), so it guesses randomly.'
    },
    {
      windowStart: 0,
      targetIdx: 4,
      context: 'FJFJ',
      counts: { F: 1, J: 0 },
      text: '<strong>2. Record What Followed:</strong> You pressed <span class="mono">F</span> next! The laptop updates its memory table for <span class="mono">FJFJ</span> to <span class="mono">F: 1, J: 0</span>.'
    },
    {
      windowStart: 4,
      targetIdx: 8,
      context: 'FJFJ',
      counts: { F: 2, J: 0 },
      text: '<strong>3. Spot the Repeating Habit:</strong> Four presses later, the same context <span class="mono">FJFJ</span> returns. Before you press, the laptop sees <span class="mono">F: 2 &gt; J: 0</span> and predicts <span class="mono">F</span>!'
    },
    {
      windowStart: 5,
      targetIdx: 9,
      context: 'JFJF',
      counts: { F: 0, J: 2 },
      text: '<strong>4. Every Context Learns Independently:</strong> There are only <span class="mono">2⁴ = 16</span> possible 4-press histories. Across 100 presses, each habit gets visited repeatedly—pushing accuracy past 50%!'
    }
  ];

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
    var step = WORKED_STEPS[state.stepIndex];
    stepCounterEl.textContent = 'Step ' + (state.stepIndex + 1) + ' of ' + WORKED_STEPS.length;
    stepPrevBtn.disabled = state.stepIndex === 0;
    stepNextBtn.disabled = state.stepIndex === WORKED_STEPS.length - 1;

    var seqHtml = '<div class="seq-strip" aria-label="Sample 4-press sliding window">';
    for (var i = 0; i < SAMPLE_SEQUENCE.length; i++) {
      var cls = 'seq-cell';
      if (i >= step.windowStart && i < step.windowStart + 4) {
        cls += ' seq-cell--window';
      } else if (i === step.targetIdx) {
        cls += ' seq-cell--target';
      }
      seqHtml += '<span class="' + cls + '">' + SAMPLE_SEQUENCE[i] + '</span>';
    }
    seqHtml += '</div>';

    var tableHtml =
      '<table class="secret-table" style="max-width: 420px; margin: 0 auto var(--space-3); background: var(--color-surface);">' +
        '<thead><tr><th>4-Press Window</th><th>Followed by F</th><th>Followed by J</th><th>Next Guess</th></tr></thead>' +
        '<tbody><tr>' +
          '<td class="mono">' + step.context + '</td>' +
          '<td class="mono">' + step.counts.F + '</td>' +
          '<td class="mono">' + step.counts.J + '</td>' +
          '<td class="mono">' + (step.counts.F === step.counts.J ? 'Random (Tie)' : step.counts.F > step.counts.J ? 'F' : 'J') + '</td>' +
        '</tr></tbody>' +
      '</table>';

    stepVisualEl.innerHTML = seqHtml + tableHtml;
    stepTextEl.innerHTML = step.text;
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

  renderPlay();
  renderWorkedStep();
})();
