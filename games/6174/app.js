(function () {
  'use strict';

  var Logic = window.KaprekarLogic;
  var Animate = window.MathsDayAnimate;

  var inputEl = document.getElementById('kap-input');
  var goBtn = document.getElementById('kap-go-btn');
  var randomBtn = document.getElementById('kap-random-btn');
  var resetBtn = document.getElementById('kap-reset-btn');
  var stepsEl = document.getElementById('kap-steps');
  var errorEl = document.getElementById('kap-error');

  window.MathsDayShell.mountShell({ rootPath: '../..' });

  var stepper = window.MathsDayStepper.create({
    counterId: 'kap-step-counter',
    visualId: 'kap-step-visual',
    textId: 'kap-step-text',
    prevId: 'kap-step-prev',
    nextId: 'kap-step-next',
    autoId: 'kap-step-auto',
    steps: [
      {
        visual: '<div class="kap-row"><span>Step 1</span><span><strong class="mono">5432 − 2345 = 3087</strong></span></div>',
        text: '<strong>1. Start with 3524:</strong> Arrange digits descending (<span class="mono">5432</span>) and ascending (<span class="mono">2345</span>). Subtract: <span class="mono">3087</span>.'
      },
      {
        visual: '<div class="kap-row"><span>Step 2</span><span><strong class="mono">8730 − 0378 = 8352</strong></span></div>',
        text: '<strong>2. Sort Again:</strong> From <span class="mono">3087</span>, descending is <span class="mono">8730</span> and ascending is <span class="mono">0378</span>. Subtract: <span class="mono">8352</span>.'
      },
      {
        visual: '<div class="kap-row kap-row--final"><span>Step 3</span><span><strong class="mono">8532 − 2358 = 6174</strong></span></div>',
        text: '<strong>3. Reach the Fixed Point:</strong> <span class="mono">8532 − 2358 = 6174</span>! Try sorting <span class="mono">6174</span> again: <span class="mono">7641 − 1467 = 6174</span> — it stays locked forever.'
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

  function resetPlay() {
    inputEl.value = '';
    errorEl.textContent = '';
    stepsEl.innerHTML = '';
  }

  function runKaprekar() {
    errorEl.textContent = '';
    stepsEl.innerHTML = '';
    try {
      var res = Logic.kaprekarRoutine(inputEl.value);
      res.steps.forEach(function (step, idx) {
        var row = document.createElement('div');
        var isFinal = step.result === Logic.KAPREKAR_TARGET;
        row.className = 'kap-row' + (isFinal ? ' kap-row--final' : '');
        row.innerHTML =
          '<span class="badge ' + (isFinal ? 'badge--success' : 'badge--navy') + '">Step ' + step.stepNumber + '</span>' +
          '<span>' + step.desc + ' − ' + step.asc + ' = <strong>' + step.result + '</strong></span>';
        stepsEl.appendChild(row);
        Animate.animateElement(
          row,
          [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'translateY(0)' }],
          { duration: 240, delay: idx * 65 }
        );
      });
    } catch (err) {
      errorEl.textContent = err && err.message ? err.message : 'Enter 4 digits, not all the same.';
    }
  }

  function pickRandom() {
    var s = '';
    do {
      s = String(Math.floor(Math.random() * 10000)).padStart(4, '0');
    } while (new Set(s.split('')).size < 2);
    inputEl.value = s;
    runKaprekar();
  }

  goBtn.addEventListener('click', runKaprekar);
  randomBtn.addEventListener('click', pickRandom);
  resetBtn.addEventListener('click', resetPlay);
  inputEl.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') runKaprekar();
  });
})();
