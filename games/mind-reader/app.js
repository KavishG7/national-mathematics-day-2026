(function () {
  'use strict';

  var Logic = window.MindReaderLogic;
  var Shell = window.QED_PAGE_SHELL;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  var crtEl = document.getElementById('mr-crt');
  var eyeEl = document.getElementById('mr-eye');
  var pupilEl = document.getElementById('mr-pupil');
  var statusEl = document.getElementById('mr-status');
  var accuracyEl = document.getElementById('mr-accuracy');
  var progressEl = document.getElementById('mr-progress');
  var countEl = document.getElementById('mr-count');
  var hitsEl = document.getElementById('mr-hits');
  var missesEl = document.getElementById('mr-misses');
  var leadEl = document.getElementById('mr-lead');
  var trailEl = document.getElementById('mr-trail');
  var btnF = document.getElementById('press-f-btn');
  var btnJ = document.getElementById('press-j-btn');
  var resetBtn = document.getElementById('reset');
  var bannerEl = document.getElementById('mr-banner');
  var bannerTitleEl = document.getElementById('mr-banner-title');
  var openSecretBtn = document.getElementById('mr-open-secret');

  var RULE_HTML =
    '<p><strong>4-Gram Pattern Prediction:</strong> The Oracle tracks a <strong>4-press memory window</strong> (only <code>2⁴ = 16</code> possible 4-letter contexts).</p>' +
    '<p>Before each press is recorded, it checks how often you previously pressed <strong>F</strong> versus <strong>J</strong> immediately after your last four presses. It predicts the more common choice (and guesses randomly on ties). Only <em>after</em> scoring does it update its counts.</p>' +
    '<p><strong>Why Humans Lose:</strong> A truly random coin flip averages 50%, so 49 hits wins for you while 50 hits wins for the Oracle. Humans tend to avoid long runs like <code>FFFF</code> and alternate too often — letting the Oracle score 60–75%!</p>' +
    '<p><strong>Real-World Connection:</strong> Claude Shannon built a mechanical Mind-Reading Machine in 1950 using this idea. Today, Markov predictors power CPU branch predictors and statistical text prediction.</p>';

  var secret = Shell.createSecretController({
    gameId: '07',
    alwaysAvailable: true,
    ruleHtml: RULE_HTML,
    onReset: function () { resetGame(); }
  });

  var gameState = Logic.createState();
  var timers = [];
  var runToken = 0;

  function cancelTimers() {
    runToken++;
    timers.forEach(clearTimeout);
    timers = [];
  }

  function later(fn, ms) {
    if (reduce.matches) { fn(); return; }
    timers.push(setTimeout(fn, ms));
  }

  function resetGame() {
    cancelTimers();
    gameState = Logic.createState();
    crtEl.classList.remove('settled');
    pupilEl.style.transform = 'translateX(0%)';
    statusEl.textContent = 'Keep the Oracle below 50%.';
    accuracyEl.textContent = '0.0%';
    progressEl.value = 0;
    countEl.textContent = '0 / ' + Logic.TARGET_PRESSES;
    hitsEl.textContent = '0';
    missesEl.textContent = '0';
    leadEl.textContent = 'Waiting';
    trailEl.innerHTML = '';
    btnF.disabled = false;
    btnJ.disabled = false;
    btnF.classList.remove('pressed');
    btnJ.classList.remove('pressed');
    bannerEl.hidden = true;
  }

  function handlePress(k) {
    if (gameState.total >= Logic.TARGET_PRESSES) return;
    if (k !== 'F' && k !== 'J') return;

    var res = Logic.recordPress(gameState, k);
    gameState = res.state;

    Shell.sound('pad-' + k);

    var btn = k === 'F' ? btnF : btnJ;
    var token = runToken;
    btn.classList.add('pressed');
    later(function () {
      if (token === runToken) btn.classList.remove('pressed');
    }, 110);

    if (!reduce.matches && gameState.total % 7 === 0 && typeof eyeEl.animate === 'function') {
      eyeEl.animate(
        [{ transform: 'scaleY(1)' }, { transform: 'scaleY(.08)' }, { transform: 'scaleY(1)' }],
        { duration: 165 }
      );
    }
    pupilEl.style.transform = 'translateX(' + (k === 'F' ? -24 : 24) + '%)';

    var n = gameState.total;
    var hits = gameState.hits;
    var misses = n - hits;
    var pct = (hits * 100) / n;

    accuracyEl.textContent = pct.toFixed(1) + '%';
    progressEl.value = pct;
    countEl.textContent = n + ' / ' + Logic.TARGET_PRESSES;
    hitsEl.textContent = String(hits);
    missesEl.textContent = String(misses);
    leadEl.textContent = hits * 2 < n ? 'You lead' : 'Oracle ≥50%';
    statusEl.textContent = 'Oracle guessed ' + res.prediction + ' · ' + (res.hit ? 'Hit!' : 'Miss');

    var chip = document.createElement('span');
    chip.className = res.hit ? 'hit' : 'miss';
    chip.textContent = k + (res.hit ? '✓' : '×');
    trailEl.appendChild(chip);
    while (trailEl.children.length > 10) {
      trailEl.firstChild.remove();
    }

    if (res.reachedTarget) {
      crtEl.classList.add('settled');
      btnF.disabled = true;
      btnJ.disabled = true;
      if (res.visitorWins) {
        Shell.sound('success');
        statusEl.textContent = 'You win! Oracle got ' + hits + ' of ' + n + ' correct (' + pct.toFixed(1) + '%).';
        bannerTitleEl.textContent = 'You beat the Oracle (' + hits + '/100)!';
      } else {
        Shell.sound('retry');
        statusEl.textContent = 'Oracle wins! ' + hits + ' of ' + n + ' correct (' + pct.toFixed(1) + '%).';
        bannerTitleEl.textContent = 'Oracle read your pattern (' + hits + '/100)!';
      }
      bannerEl.hidden = false;
      secret.unlock();
    }
  }

  btnF.addEventListener('click', function () { handlePress('F'); });
  btnJ.addEventListener('click', function () { handlePress('J'); });

  document.addEventListener('keydown', function (e) {
    if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
    var panel = document.getElementById('panel');
    if (panel && panel.open) return;
    var tag = e.target && e.target.tagName;
    if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
    var k = e.key ? e.key.toUpperCase() : '';
    if (k === 'F' || k === 'J') {
      e.preventDefault();
      handlePress(k);
    }
  });

  resetBtn.addEventListener('click', function () {
    Shell.stopSound();
    Shell.sound('tile');
    resetGame();
  });
  openSecretBtn.addEventListener('click', function () {
    secret.open();
  });
  window.addEventListener('pagehide', cancelTimers);

  resetGame();
})();
