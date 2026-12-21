(function () {
  'use strict';

  var Logic = window.ChaosGameLogic;
  var Shell = window.QED_PAGE_SHELL;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var UNLOCK_DOTS = 6000;
  var COLORS = ['#d43811', '#5243af', '#006959'];

  var plotEl = document.getElementById('cg-plot');
  var canvas = document.getElementById('cg-canvas');
  var ctx = canvas.getContext('2d');
  var countEl = document.getElementById('cg-count');
  var gateNoteEl = document.getElementById('cg-gate-note');
  var add100Btn = document.getElementById('cg-100-btn');
  var add3000Btn = document.getElementById('cg-3000-btn');
  var resetBtn = document.getElementById('reset');
  var bannerEl = document.getElementById('cg-banner');
  var openSecretBtn = document.getElementById('cg-open-secret');

  var RULE_HTML =
    '<p><strong>Iterated Function System (IFS):</strong> Each dot jumps halfway toward a randomly chosen corner via <code>Pₙ₊₁ = (Pₙ + V) / 2</code>.</p>' +
    '<p>A starting point outside the triangle can leave a few stray dots. Each step halves the effect of that initial offset. The three maps shrink the triangle into three half-sized sub-triangles occupying the top, bottom-left, and bottom-right — leaving the central upside-down gap in the limiting pattern.</p>' +
    '<p>Repeating at every scale builds the <strong>Sierpiński triangle</strong>, a self-similar fractal. Three copies scaled by ½ give <code>3 × (½)ᴰ = 1</code>. Taking logarithms gives dimension <code>log 3 / log 2 ≈ 1.585</code>.</p>';

  var secret = Shell.createSecretController({
    gameId: '09',
    buttonId: 'cg-open-secret',
    bannerId: 'cg-banner',
    ruleHtml: RULE_HTML,
    onReset: function () { resetCanvas(); }
  });

  var point = { x: 160, y: 200 };
  var jumps = [];
  var totalDots = 0;
  var queued = 0;
  var running = false;
  var rafId = null;

  function drawVertices() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    Logic.VERTICES.forEach(function (v, i) {
      ctx.fillStyle = COLORS[i];
      ctx.beginPath();
      ctx.arc(v.x, v.y, 6, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  function stopLoop() {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    queued = 0;
    running = false;
    plotEl.classList.remove('running');
  }

  var clearBtn = document.getElementById('cg-clear-btn');
  clearBtn.addEventListener('click', function () { resetBtn.click(); });

  function updateCountUI() {
    clearBtn.disabled = totalDots === 0 && queued === 0;
    countEl.textContent = totalDots.toLocaleString('en-US');
    if (totalDots >= UNLOCK_DOTS) {
      gateNoteEl.textContent = 'Challenge complete! Add more dots to sharpen the fractal.';
      if (!secret.isUnlocked()) {
        bannerEl.hidden = false;
        secret.unlock(function(){return {jumps:jumps.slice(), dots:totalDots, corners:Logic.VERTICES};});
      }
    } else {
      var remaining = UNLOCK_DOTS - totalDots;
      gateNoteEl.textContent = remaining.toLocaleString('en-US') + ' more dots to finish the challenge.';
    }
  }

  function tick() {
    if (queued <= 0) {
      running = false;
      rafId = null;
      plotEl.classList.remove('running');
      Shell.sound('step', 0.55);
      return;
    }

    var count = reduce.matches ? queued : Math.min(queued, Math.max(8, Math.ceil(queued / 11)));
    for (var i = 0; i < count; i++) {
      var vIdx = Math.floor(Math.random() * 3);
      var from = point;
      point = Logic.stepPoint(point, vIdx);
      if (jumps.length < 3) jumps.push({from:from, to:point, corner:vIdx});
      ctx.fillStyle = COLORS[vIdx];
      ctx.fillRect(point.x - 1, point.y - 1, 2, 2);
    }

    totalDots += count;
    queued -= count;
    updateCountUI();

    if (queued > 0) {
      rafId = requestAnimationFrame(tick);
    } else {
      running = false;
      rafId = null;
      plotEl.classList.remove('running');
      Shell.sound('step', 0.55);
    }
  }

  function enqueue(n) {
    Shell.sound('dots');
    plotEl.classList.add('running');
    queued += n;
    if (!running) {
      running = true;
      tick();
    }
  }

  function resetCanvas() {
    stopLoop();
    secret.lock();
    point = { x: 160, y: 200 };
    jumps = [];
    totalDots = 0;
    bannerEl.hidden = true;
    drawVertices();
    updateCountUI();
  }

  add100Btn.addEventListener('click', function () { enqueue(100); });
  add3000Btn.addEventListener('click', function () { enqueue(3000); });
  resetBtn.addEventListener('click', function () {
    Shell.stopSound();
    Shell.sound('tile');
    resetCanvas();
  });
  window.addEventListener('pagehide', stopLoop);

  resetCanvas();
})();
