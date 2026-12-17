(function () {
  'use strict';

  var Logic = window.InterstellarLogic;
  var Animate = window.MathsDayAnimate;

  var ageInput = document.getElementById('it-age');
  var minInput = document.getElementById('it-minutes');
  var goBtn = document.getElementById('it-go-btn');
  var resetBtn = document.getElementById('it-reset-btn');
  var cardsEl = document.getElementById('it-cards');
  var youAgeEl = document.getElementById('it-you-age');
  var earthAgeEl = document.getElementById('it-earth-age');
  var earthDiffEl = document.getElementById('it-earth-diff');
  var errorEl = document.getElementById('it-error');

  window.MathsDayShell.mountShell({ rootPath: '../..' });

  var stepper = window.MathsDayStepper.create({
    counterId: 'it-step-counter',
    visualId: 'it-step-visual',
    textId: 'it-step-text',
    prevId: 'it-step-prev',
    nextId: 'it-step-next',
    autoId: 'it-step-auto',
    steps: [
      {
        visual: '<div class="result-box" style="margin-top:0;"><span class="mono">60 min on Miller’s planet = 7 years on Earth</span></div>',
        text: '<strong>1. Time Conversion Ratio:</strong> Every 60 minutes on Miller’s planet corresponds to <span class="mono">7</span> full Earth years (<span class="mono">1 minute = 7/60 years ≈ 42.6 Earth days</span>).'
      },
      {
        visual: '<div class="result-box" style="margin-top:0;"><span class="mono">90 minutes ÷ 60 × 7 = 10.5 Earth years</span></div>',
        text: '<strong>2. Scale Your Visit:</strong> Staying <span class="mono">90</span> minutes gives <span class="mono">(90 / 60) × 7 = 10.5</span> years elapsed on Earth.'
      },
      {
        visual: '<div class="result-box result-box--success" style="margin-top:0;"><span class="mono">You: still ~20 yrs · Friend on Earth: 20 + 10.5 = 30.5 yrs</span></div>',
        text: '<strong>3. Return to Earth:</strong> Your own biological clock advanced only 90 minutes, while a 20-year-old friend back home is now <span class="mono">30.5</span> years old!'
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
    ageInput.focus();
  });

  function resetPlay() {
    ageInput.value = '';
    minInput.value = '';
    cardsEl.hidden = true;
    errorEl.textContent = '';
  }

  function runCalc() {
    errorEl.textContent = '';
    try {
      var res = Logic.calculateTimeDilation(ageInput.value, minInput.value);
      youAgeEl.textContent = res.age.toFixed(1) + ' yrs';
      earthAgeEl.textContent = res.friendEarthAge.toFixed(1) + ' yrs';
      earthDiffEl.textContent = '+' + res.earthYearsElapsed.toFixed(2) + ' Earth years passed';
      cardsEl.hidden = false;
      Animate.popIn(cardsEl);
    } catch (err) {
      cardsEl.hidden = true;
      errorEl.textContent = err && err.message ? err.message : 'Enter your age and minutes.';
    }
  }

  goBtn.addEventListener('click', runCalc);
  resetBtn.addEventListener('click', resetPlay);
  [ageInput, minInput].forEach(function (el) {
    el.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') runCalc();
    });
  });
})();
