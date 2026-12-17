(function () {
  'use strict';

  var Logic = window.LightningSumLogic;
  var Animate = window.MathsDayAnimate;

  var inputA = document.getElementById('ls-a');
  var inputB = document.getElementById('ls-b');
  var goBtn = document.getElementById('ls-go-btn');
  var resetBtn = document.getElementById('ls-reset-btn');
  var termsEl = document.getElementById('ls-terms');
  var resultEl = document.getElementById('ls-result');
  var errorEl = document.getElementById('ls-error');

  window.MathsDayShell.mountShell({ rootPath: '../..' });

  var stepper = window.MathsDayStepper.create({
    counterId: 'ls-step-counter',
    visualId: 'ls-step-visual',
    textId: 'ls-step-text',
    prevId: 'ls-step-prev',
    nextId: 'ls-step-next',
    autoId: 'ls-step-auto',
    steps: [
      {
        visual: '<div class="terms-grid"><div class="term-pill"><span class="term-pill__idx">#1</span><span class="term-pill__val">x</span></div><div class="term-pill"><span class="term-pill__idx">#2</span><span class="term-pill__val">y</span></div><div class="term-pill"><span class="term-pill__idx">#3</span><span class="term-pill__val">x+y</span></div><div class="term-pill"><span class="term-pill__idx">#4</span><span class="term-pill__val">x+2y</span></div><div class="term-pill"><span class="term-pill__idx">#5</span><span class="term-pill__val">2x+3y</span></div></div>',
        text: '<strong>1. Start with Any x and y:</strong> Each new number equals the sum of the two before it. After 5 terms you have <span class="mono">x, y, x+y, x+2y, 2x+3y</span>.'
      },
      {
        visual: '<div class="terms-grid"><div class="term-pill"><span class="term-pill__idx">#6</span><span class="term-pill__val">3x+5y</span></div><div class="term-pill term-pill--highlight"><span class="term-pill__idx">#7</span><span class="term-pill__val">5x+8y</span></div><div class="term-pill"><span class="term-pill__idx">#8</span><span class="term-pill__val">8x+13y</span></div><div class="term-pill"><span class="term-pill__idx">#9</span><span class="term-pill__val">13x+21y</span></div><div class="term-pill"><span class="term-pill__idx">#10</span><span class="term-pill__val">21x+34y</span></div></div>',
        text: '<strong>2. Look at Term #7:</strong> Terms #6 through #10 reach <span class="mono">21x + 34y</span>, and Term #7 is <span class="mono">5x + 8y</span>.'
      },
      {
        visual: '<div class="result-box result-box--success" style="margin-top:0;"><span class="mono" style="font-weight:700;">Total = 55x + 88y = 11 × (5x + 8y) = 11 × Term #7</span></div>',
        text: '<strong>3. Factor Out 11:</strong> Adding all 10 terms gives <span class="mono">55x + 88y = 11 × (5x + 8y)</span> — always 11 times the 7th term! For <span class="mono">3, 7</span>, Term #7 is <span class="mono">71</span>, so the sum is <span class="mono">11 × 71 = 781</span>.'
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
    inputA.focus();
  });

  function resetPlay() {
    inputA.value = '';
    inputB.value = '';
    termsEl.innerHTML = '';
    termsEl.hidden = true;
    resultEl.hidden = true;
    errorEl.textContent = '';
  }

  function runRace() {
    errorEl.textContent = '';
    try {
      var res = Logic.buildLightningSequence(inputA.value, inputB.value);
      termsEl.innerHTML = '';
      termsEl.hidden = false;
      res.terms.forEach(function (val, idx) {
        var pill = document.createElement('div');
        pill.className = 'term-pill';
        pill.innerHTML = '<span class="term-pill__idx">#' + (idx + 1) + '</span><span class="term-pill__val">' + val + '</span>';
        termsEl.appendChild(pill);
        Animate.animateElement(
          pill,
          [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'translateY(0)' }],
          { duration: 220, delay: idx * 35 }
        );
      });

      resultEl.className = 'result-box result-box--success';
      resultEl.innerHTML =
        '<div><div class="muted" style="font-size: var(--text-xs);">Total of all 10 terms</div><div class="big-display">' +
        res.total + '</div></div><span class="badge badge--success">Computed instantly</span>';
      resultEl.hidden = false;
      Animate.popIn(resultEl);
    } catch (err) {
      termsEl.hidden = true;
      resultEl.hidden = true;
      errorEl.textContent = err && err.message ? err.message : 'Enter both starting numbers.';
    }
  }

  goBtn.addEventListener('click', runRace);
  resetBtn.addEventListener('click', resetPlay);
  [inputA, inputB].forEach(function (el) {
    el.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') runRace();
    });
  });
})();
