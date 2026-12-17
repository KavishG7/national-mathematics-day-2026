(function () {
  'use strict';

  var Logic = window.ChaosGameLogic;
  var Animate = window.MathsDayAnimate;

  var state = {
    point: { x: 160, y: 200 },
    totalDots: 0
  };

  var canvas = document.getElementById('cg-canvas');
  var ctx = canvas.getContext('2d');
  var countBadge = document.getElementById('cg-count');
  var add100Btn = document.getElementById('cg-100-btn');
  var add3000Btn = document.getElementById('cg-3000-btn');
  var resetBtn = document.getElementById('cg-reset-btn');

  window.MathsDayShell.mountShell({ rootPath: '../..' });

  var stepper = window.MathsDayStepper.create({
    counterId: 'cg-step-counter',
    visualId: 'cg-step-visual',
    textId: 'cg-step-text',
    prevId: 'cg-step-prev',
    nextId: 'cg-step-next',
    autoId: 'cg-step-auto',
    steps: [
      {
        visual: '<div class="result-box" style="margin-top:0;"><span class="mono">Pick 3 corners A, B, C and any starting point P₀</span></div>',
        text: '<strong>1. Three Halfway Maps:</strong> Each jump averages your current point with one corner: <span class="mono">Pₙ₊₁ = (Pₙ + V) / 2</span>, shrinking distances by <span class="mono">1/2</span> toward that corner.'
      },
      {
        visual: '<div class="result-box" style="margin-top:0;"><span class="mono">Halfway to A → top copy · Halfway to B → left copy · Halfway to C → right copy</span></div>',
        text: '<strong>2. Why the Middle Stays Empty:</strong> Any point inside the triangle lands inside one of the 3 smaller half-sized sub-triangles — never inside the upside-down central hole (after the first couple of jumps)!'
      },
      {
        visual: '<div class="result-box result-box--success" style="margin-top:0;"><span class="mono">Unique Attractor = Sierpiński Triangle (dimension log₂ 3 ≈ 1.585)</span></div>',
        text: '<strong>3. Self-Similar Fractal Order from Chaos:</strong> Repeating those random contractions carves out holes at every scale, revealing the <strong>Sierpiński triangle</strong>!'
      }
    ]
  });

  var gate = window.MathsDaySecretGate.init({
    onReset: function () {
      stepper.reset();
      resetCanvas();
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

  function drawVertices() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    var colors = ['#8B1A1A', '#17365D', '#0F2440'];
    Logic.VERTICES.forEach(function (v, i) {
      ctx.fillStyle = colors[i];
      ctx.beginPath();
      ctx.arc(v.x, v.y, 5, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  function addDots(n) {
    var batch = Logic.generatePoints(state.point, n);
    state.point = batch.lastPoint;
    state.totalDots += n;

    ctx.fillStyle = '#17365D';
    batch.points.forEach(function (pt) {
      ctx.fillRect(pt.x, pt.y, 1.6, 1.6);
    });

    countBadge.textContent = state.totalDots.toLocaleString() + ' dots';
    Animate.pulse(countBadge);
  }

  function resetCanvas() {
    state.point = { x: 160, y: 200 };
    state.totalDots = 0;
    drawVertices();
    countBadge.textContent = '0 dots';
  }

  add100Btn.addEventListener('click', function () {
    addDots(100);
  });
  add3000Btn.addEventListener('click', function () {
    addDots(3000);
  });
  resetBtn.addEventListener('click', resetCanvas);

  resetCanvas();
})();
