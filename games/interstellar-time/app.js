(function () {
  'use strict';

  var Logic = window.InterstellarLogic;
  var Shell = window.QED_PAGE_SHELL;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  var panelEl = document.getElementById('it-panel');
  var form = document.getElementById('it-form');
  var ageInput = document.getElementById('it-age');
  var minInput = document.getElementById('it-minutes');
  var needlePlanet = document.getElementById('it-needle-planet');
  var needleEarth = document.getElementById('it-needle-earth');
  var outPlanet = document.getElementById('it-out-planet');
  var outEarth = document.getElementById('it-out-earth');
  var summaryEl = document.getElementById('it-summary');
  var cardsEl = document.getElementById('it-cards');
  var youAgeEl = document.getElementById('it-you-age');
  var earthDiffEl = document.getElementById('it-earth-diff');
  var earthAgeEl = document.getElementById('it-earth-age');
  var errorEl = document.getElementById('it-error');
  var resetBtn = document.getElementById('reset');
  var bannerEl = document.getElementById('it-banner');
  var openSecretBtn = document.getElementById('it-open-secret');

  var RULE_HTML =
    '<p><strong>Time Conversion Ratio:</strong> In this fictional model inspired by <em>Interstellar</em>, <code>1 hour (60 min)</code> on Miller’s planet equals <code>7 years</code> on Earth — a factor of roughly <strong>61,320×</strong>.</p>' +
    '<p><strong>Formula:</strong> For <code>m</code> minutes on the planet, Earth experiences <code>(m / 60) × 7</code> years. For example, <code>30 minutes</code> yields <code>3.5 Earth years</code>, so a friend starting at age <code>19</code> reaches <code>22.5</code>.</p>' +
    '<p><strong>General Relativity:</strong> Actual gravitational time dilation depends on the physical situation — clocks deeper in a strong gravitational well run slower by <code>√(1 − r_s / r)</code> relative to distant observers. Physicist Kip Thorne noted Gargantua had to be a 100-million-solar-mass black hole spinning near the theoretical limit.</p>' +
    '<p><strong>Real-World Connection:</strong> Even in Earth’s weaker gravity, <strong>GPS satellites</strong> experience ~38 microseconds/day of relativistic time shift; without correcting for it, navigation would drift by kilometres every day!</p>';

  var secret = Shell.createSecretController({
    gameId: '02',
    alwaysAvailable: true,
    ruleHtml: RULE_HTML,
    onReset: function () { resetAll(); }
  });

  var token = 0;
  var rafId = null;

  function fmt(n) {
    return Number(n.toFixed(3)).toLocaleString('en-US', { maximumFractionDigits: 3 });
  }

  function stopAnim() {
    token++;
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    panelEl.classList.remove('ticking');
  }

  function resetAll() {
    stopAnim();
    ageInput.value = '19';
    minInput.value = '30';
    needlePlanet.style.transform = 'rotate(0deg)';
    needleEarth.style.transform = 'rotate(0deg)';
    outPlanet.textContent = '+0 min';
    outEarth.textContent = '+0 yr';
    summaryEl.textContent = '1 hour on the planet = 7 Earth years';
    cardsEl.hidden = true;
    errorEl.hidden = true;
    errorEl.textContent = '';
    bannerEl.hidden = true;
    secret.close();
  }

  function launch(e) {
    if (e) e.preventDefault();
    stopAnim();
    errorEl.hidden = true;
    errorEl.textContent = '';

    var res;
    try {
      res = Logic.calculateTimeDilation(ageInput.value, minInput.value);
    } catch (err) {
      Shell.sound('retry');
      cardsEl.hidden = true;
      errorEl.textContent = err && err.message ? err.message : 'Enter valid positive numbers for age and minutes.';
      errorEl.hidden = false;
      return;
    }

    var myToken = token;
    var mins = res.minutes;
    var yr = res.earthYearsElapsed;
    Shell.sound('time');
    panelEl.classList.add('ticking');
    needlePlanet.style.transition = 'none';
    needleEarth.style.transition = 'none';
    summaryEl.textContent = 'Travelling near Gargantua…';

    var start = performance.now();
    function tick(now) {
      if (myToken !== token) return;
      var f = reduce.matches ? 1 : Math.min(1, (now - start) / 1000);
      needlePlanet.style.transform = 'rotate(' + ((mins / 60) * 360 * f) + 'deg)';
      needleEarth.style.transform = 'rotate(' + (yr * 360 * f) + 'deg)';
      outPlanet.textContent = '+' + fmt(f * mins) + ' min';
      outEarth.textContent = '+' + fmt(f * yr) + ' yr';

      if (f < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = null;
        panelEl.classList.remove('ticking');
        youAgeEl.textContent = fmt(res.age) + ' yrs';
        earthDiffEl.textContent = '+' + fmt(yr) + ' yr';
        earthAgeEl.textContent = fmt(res.friendEarthAge) + ' yrs';
        cardsEl.hidden = false;
        summaryEl.textContent = 'You age ' + fmt(mins) + ' min. Your friend on Earth is now ' + fmt(res.friendEarthAge) + ' years old.';
        Shell.sound('unlock', 0.72);
        secret.unlock();
        bannerEl.hidden = false;
      }
    }
    rafId = requestAnimationFrame(tick);
  }

  form.addEventListener('submit', launch);
  document.querySelectorAll('.preset-row button[data-min]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      minInput.value = btn.getAttribute('data-min');
      Shell.sound('key');
      launch();
    });
  });

  resetBtn.addEventListener('click', function () {
    Shell.stopSound();
    Shell.sound('tile');
    resetAll();
  });
  openSecretBtn.addEventListener('click', function () {
    secret.open();
  });
  window.addEventListener('pagehide', stopAnim);
})();
