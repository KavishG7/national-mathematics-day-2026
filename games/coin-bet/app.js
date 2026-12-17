(function () {
  'use strict';

  var Logic = window.CoinBetLogic;
  var Animate = window.MathsDayAnimate;

  var inputEl = document.getElementById('cb-input');
  var singleBtn = document.getElementById('cb-single-btn');
  var simBtn = document.getElementById('cb-sim-btn');
  var resetBtn = document.getElementById('cb-reset-btn');
  var resultEl = document.getElementById('cb-result');
  var streamEl = document.getElementById('cb-stream');
  var errorEl = document.getElementById('cb-error');

  window.MathsDayShell.mountShell({ rootPath: '../..' });

  var stepper = window.MathsDayStepper.create({
    counterId: 'cb-step-counter',
    visualId: 'cb-step-visual',
    textId: 'cb-step-text',
    prevId: 'cb-step-prev',
    nextId: 'cb-step-next',
    autoId: 'cb-step-auto',
    steps: [
      {
        visual: '<div class="result-box" style="margin-top:0;"><span class="mono">Your pick: <strong>H H H</strong> · Laptop picks: <strong>T H H</strong></span></div>',
        text: '<strong>1. Flip the 2nd Letter &amp; Shift:</strong> To beat <span class="mono">ABC</span>, the laptop picks <span class="mono">not(B) A B</span>. Against <span class="mono">HHH</span>, it chooses <span class="mono">THH</span>.'
      },
      {
        visual: '<div class="result-box" style="margin-top:0;"><span class="mono">First 3 flips: H H H (1/8) · Any other start (7/8)</span></div>',
        text: '<strong>2. Only One Way for HHH to Win:</strong> For <span class="mono">HHH</span> to appear first, the very first three flips must be <span class="mono">H, H, H</span> (probability <span class="mono">1/8</span>).'
      },
      {
        visual: '<div class="result-box result-box--success" style="margin-top:0;"><span class="mono">… T … H H H → <strong>THH</strong> hits one flip earlier! (7/8 = 87.5%)</span></div>',
        text: '<strong>3. Why THH Intercepts HHH:</strong> If the game didn’t start with <span class="mono">HHH</span>, the first <span class="mono">HHH</span> must be preceded by a <span class="mono">T</span> — meaning <span class="mono">THH</span> appears first <strong>7 times out of 8 (87.5%)</strong>!'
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
    inputEl.focus();
  });

  document.querySelectorAll('.preset-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      inputEl.value = btn.dataset.pattern;
      errorEl.textContent = '';
    });
  });

  function resetPlay() {
    inputEl.value = '';
    resultEl.hidden = true;
    streamEl.innerHTML = '';
    streamEl.hidden = true;
    errorEl.textContent = '';
  }

  function runSingle() {
    errorEl.textContent = '';
    streamEl.innerHTML = '';
    streamEl.hidden = true;
    try {
      var v = Logic.validatePattern(inputEl.value);
      var l = Logic.pickCounterPattern(v);
      var game = Logic.playSingleGame(v, l);
      var visitorWon = game.winner === 'visitor';

      resultEl.className = 'result-box ' + (visitorWon ? 'result-box--success' : 'result-box--error');
      resultEl.innerHTML =
        '<div>You picked <strong class="mono">' + v + '</strong> · Laptop picked <strong class="mono">' + l +
        '</strong><div style="font-weight:700; margin-top:4px;">' +
        (visitorWon ? 'You hit first in ' : 'Laptop hit first in ') + game.flips.length + ' flips!</div></div>' +
        '<span class="badge ' + (visitorWon ? 'badge--success' : 'badge--error') + '">' +
        (visitorWon ? 'You win' : 'Laptop wins') + '</span>';
      resultEl.hidden = false;

      streamEl.hidden = false;
      game.flips.slice(-24).split('').forEach(function (ch) {
        var chip = document.createElement('span');
        chip.className = 'flip-chip ' + (ch === 'H' ? 'flip-chip--h' : 'flip-chip--t');
        chip.textContent = ch;
        streamEl.appendChild(chip);
      });
      Animate.popIn(resultEl);
    } catch (err) {
      resultEl.hidden = true;
      errorEl.textContent = err && err.message ? err.message : 'Enter three letters, H or T.';
    }
  }

  function runSimulation() {
    errorEl.textContent = '';
    streamEl.innerHTML = '';
    streamEl.hidden = true;
    try {
      var res = Logic.simulateGames(inputEl.value, 10000);
      resultEl.className = 'result-box result-box--error';
      resultEl.innerHTML =
        '<div>You picked <strong class="mono">' + res.visitorPattern + '</strong> · Laptop picked <strong class="mono">' +
        res.laptopPattern + '</strong><div class="big-display" style="margin-top:4px;">Laptop won ' +
        res.laptopWinRate.toFixed(1) + '%</div><div class="muted" style="font-size:var(--text-xs);">' +
        res.laptopWins.toLocaleString() + ' of ' + res.trials.toLocaleString() + ' games</div></div>' +
        '<span class="badge badge--maroon">10,000 games</span>';
      resultEl.hidden = false;
      Animate.popIn(resultEl);
    } catch (err) {
      resultEl.hidden = true;
      errorEl.textContent = err && err.message ? err.message : 'Enter three letters, H or T.';
    }
  }

  singleBtn.addEventListener('click', runSingle);
  simBtn.addEventListener('click', runSimulation);
  resetBtn.addEventListener('click', resetPlay);
  inputEl.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') runSimulation();
  });
})();
