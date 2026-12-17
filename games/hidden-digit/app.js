(function () {
  'use strict';

  var Logic = window.HiddenDigitLogic;
  var Animate = window.MathsDayAnimate;

  var inputEl = document.getElementById('hd-input');
  var goBtn = document.getElementById('hd-go-btn');
  var resetBtn = document.getElementById('hd-reset-btn');
  var errorEl = document.getElementById('hd-error');
  var resultEl = document.getElementById('hd-result');

  window.MathsDayShell.mountShell({ rootPath: '../..' });

  var stepper = window.MathsDayStepper.create({
    counterId: 'hd-step-counter',
    visualId: 'hd-step-visual',
    textId: 'hd-step-text',
    prevId: 'hd-step-prev',
    nextId: 'hd-step-next',
    autoId: 'hd-step-auto',
    steps: [
      {
        visual: '<div class="digit-tiles"><span class="digit-tile">7</span><span class="digit-tile">4</span><span class="digit-tile">1</span><span class="digit-tile">2</span><span class="digit-tile" style="border:none;background:none;">−</span><span class="digit-tile">1</span><span class="digit-tile">2</span><span class="digit-tile">4</span><span class="digit-tile">7</span></div>',
        text: '<strong>1. Pick &amp; Shuffle:</strong> Start with <span class="mono">7412</span> and shuffle its digits to get <span class="mono">1247</span>. Both numbers have the exact same digit sum (<span class="mono">7+4+1+2 = 14</span>).'
      },
      {
        visual: '<div class="digit-tiles"><span class="digit-tile digit-tile--circled">6</span><span class="digit-tile">1</span><span class="digit-tile">6</span><span class="digit-tile">5</span></div>',
        text: '<strong>2. Subtract &amp; Circle:</strong> <span class="mono">7412 − 1247 = 6165</span>. Every difference of two same-digit-sum numbers is a multiple of <span class="mono">9</span>. Circle <span class="mono">6</span> and type <span class="mono">165</span>.'
      },
      {
        visual: '<div class="digit-tiles"><span class="digit-tile">1</span><span class="digit-tile" style="border:none;background:none;">+</span><span class="digit-tile">6</span><span class="digit-tile" style="border:none;background:none;">+</span><span class="digit-tile">5</span><span class="digit-tile" style="border:none;background:none;">=</span><span class="digit-tile">12</span></div>',
        text: '<strong>3. Sum the Remaining Digits:</strong> <span class="mono">1 + 6 + 5 = 12</span>. What is the next multiple of <span class="mono">9</span> above <span class="mono">12</span>? It is <span class="mono">18</span>!'
      },
      {
        visual: '<div class="digit-tiles"><span class="digit-tile">18</span><span class="digit-tile" style="border:none;background:none;">−</span><span class="digit-tile">12</span><span class="digit-tile" style="border:none;background:none;">=</span><span class="digit-tile digit-tile--circled">6</span></div>',
        text: '<strong>4. Reveal the Circled Digit:</strong> <span class="mono">18 − 12 = 6</span>. (If your remaining sum were already divisible by 9, only <span class="mono">9</span> works because <span class="mono">0</span> cannot be circled!)'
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
    resultEl.hidden = true;
    resultEl.innerHTML = '';
  }

  function runRead() {
    errorEl.textContent = '';
    try {
      var res = Logic.findHiddenDigit(inputEl.value);
      resultEl.hidden = false;
      resultEl.className = 'result-box result-box--success';
      resultEl.innerHTML =
        '<div><div class="muted" style="font-size: var(--text-xs);">You circled</div><div class="big-display">' +
        res.hiddenDigit + '</div></div><span class="badge badge--success">Detected</span>';
      Animate.popIn(resultEl);
    } catch (err) {
      resultEl.hidden = true;
      errorEl.textContent = err && err.message ? err.message : 'Enter at least two digits.';
    }
  }

  goBtn.addEventListener('click', runRead);
  resetBtn.addEventListener('click', resetPlay);
  inputEl.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') runRead();
  });
})();
