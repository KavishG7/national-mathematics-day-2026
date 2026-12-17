(function () {
  'use strict';

  var Logic = window.CubeRootLogic;
  var Animate = window.MathsDayAnimate;

  var state = {
    challenge: null,
    revealed: false
  };

  var numberEl = document.getElementById('cr-number');
  var guessEl = document.getElementById('cr-guess');
  var revealBtn = document.getElementById('cr-reveal-btn');
  var nextBtn = document.getElementById('cr-next-btn');
  var resultEl = document.getElementById('cr-result');
  var errorEl = document.getElementById('cr-error');

  window.MathsDayShell.mountShell({ rootPath: '../..' });

  var stepper = window.MathsDayStepper.create({
    counterId: 'cr-step-counter',
    visualId: 'cr-step-visual',
    textId: 'cr-step-text',
    prevId: 'cr-step-prev',
    nextId: 'cr-step-next',
    autoId: 'cr-step-auto',
    steps: [
      {
        visual: '<div class="cube-split"><span class="cube-split__hi">175</span><span class="cube-split__lo">616</span></div>',
        text: '<strong>1. Split Off the Last 3 Digits:</strong> Take <span class="mono">175,616</span> and split it into <span class="mono">175</span> (thousands) and <span class="mono">616</span>.'
      },
      {
        visual: '<div class="cube-split"><span class="cube-split__hi">175</span><span class="cube-split__lo">61<strong>6</strong> → <strong>6</strong></span></div>',
        text: '<strong>2. Find the Ones Digit:</strong> Look only at the very last digit <span class="mono">6</span>. Only <span class="mono">6³ = 216</span> ends in <span class="mono">6</span>, so the ones digit is <span class="mono">6</span>!'
      },
      {
        visual: '<div class="cube-split"><span class="cube-split__hi">5³ = 125 ≤ 175 &lt; 216 = 6³</span><span class="cube-split__lo">6</span></div>',
        text: '<strong>3. Find the Tens Digit:</strong> Look at the left part <span class="mono">175</span>. The largest cube ≤ <span class="mono">175</span> is <span class="mono">5³ = 125</span>, so the tens digit is <span class="mono">5</span>. Answer: <span class="mono">56</span>!'
      }
    ]
  });

  var gate = window.MathsDaySecretGate.init({
    onReset: function () {
      stepper.reset();
      nextChallenge();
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

  function formatCube(n) {
    return n.toLocaleString('en-US');
  }

  function nextChallenge() {
    state.challenge = Logic.createChallenge();
    state.revealed = false;
    numberEl.textContent = formatCube(state.challenge.cube);
    guessEl.value = '';
    errorEl.textContent = '';
    resultEl.hidden = true;
    revealBtn.disabled = false;
    Animate.popIn(numberEl);
  }

  function revealAnswer() {
    if (!state.challenge || state.revealed) return;
    errorEl.textContent = '';

    var rawGuess = guessEl.value.trim();
    var outcomeHtml = '';
    var boxClass = 'result-box result-box--success';

    if (rawGuess !== '') {
      try {
        var check = Logic.checkGuess(state.challenge.root, rawGuess);
        if (check.correct) {
          outcomeHtml = '<span class="badge badge--success">Exact match!</span>';
        } else {
          boxClass = 'result-box result-box--error';
          outcomeHtml = '<span class="badge badge--error">You guessed ' + check.guess + '</span>';
        }
      } catch (err) {
        errorEl.textContent = err && err.message ? err.message : 'Enter a whole number.';
        return;
      }
    } else {
      outcomeHtml = '<span class="badge badge--navy">Revealed</span>';
    }

    state.revealed = true;
    revealBtn.disabled = true;
    numberEl.textContent = formatCube(state.challenge.cube) + ' = ' + state.challenge.root + '³';
    resultEl.className = boxClass;
    resultEl.innerHTML =
      '<div><strong>Cube root:</strong> <span class="mono" style="font-size: var(--text-xl);">' +
      state.challenge.root + '</span></div>' + outcomeHtml;
    resultEl.hidden = false;
    Animate.popIn(resultEl);
  }

  revealBtn.addEventListener('click', revealAnswer);
  nextBtn.addEventListener('click', nextChallenge);
  guessEl.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') revealAnswer();
  });

  nextChallenge();
})();
