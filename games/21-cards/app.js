(function () {
  'use strict';

  var Logic = window.TwentyOneCardsLogic;
  var Animate = window.MathsDayAnimate;

  var state = {
    cards: [],
    round: 0
  };

  var promptEl = document.getElementById('c21-prompt');
  var roundBadgeEl = document.getElementById('c21-round-badge');
  var colsEl = document.getElementById('c21-cols');
  var revealEl = document.getElementById('c21-reveal');
  var resetBtn = document.getElementById('c21-reset-btn');

  window.MathsDayShell.mountShell({ rootPath: '../..' });

  function renderRangeDots(activeIndices) {
    var html = '<div class="range-bar">';
    for (var i = 1; i <= 21; i++) {
      var active = activeIndices.indexOf(i) !== -1;
      html += '<span class="range-dot' + (active ? ' range-dot--active' : '') + '">' + i + '</span>';
    }
    return html + '</div>';
  }

  var stepper = window.MathsDayStepper.create({
    counterId: 'c21-step-counter',
    visualId: 'c21-step-visual',
    textId: 'c21-step-text',
    prevId: 'c21-step-prev',
    nextId: 'c21-step-next',
    autoId: 'c21-step-auto',
    steps: [
      {
        visual: renderRangeDots([1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21]),
        text: '<strong>1. Start (21 possible positions):</strong> Your chosen card can be anywhere from position <span class="mono">1</span> to <span class="mono">21</span>.'
      },
      {
        visual: renderRangeDots([8,9,10,11,12,13,14]),
        text: '<strong>2. After Deal 1 (7 positions):</strong> Placing your column in the middle puts your card strictly in positions <span class="mono">8..14</span>.'
      },
      {
        visual: renderRangeDots([10,11,12]),
        text: '<strong>3. After Deal 2 (3 positions):</strong> Dealing across 3 columns shrinks that block of 7 into 2 or 3 middle candidates: positions <span class="mono">10..12</span>.'
      },
      {
        visual: renderRangeDots([11]),
        text: '<strong>4. After Deal 3 (1 exact position):</strong> Gathering one last time pins every one of <span class="mono">10, 11, 12</span> straight to position <span class="mono">11</span> (the exact centre of 21)!'
      }
    ]
  });

  var gate = window.MathsDaySecretGate.init({
    onReset: function () {
      stepper.reset();
      startGame();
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

  function render() {
    colsEl.innerHTML = '';
    revealEl.hidden = true;

    if (state.round === 3) {
      colsEl.hidden = true;
      roundBadgeEl.textContent = 'Finished';
      promptEl.textContent = 'Here is the card you were thinking of:';
      var secret = Logic.getSecretCard(state.cards);
      revealEl.hidden = false;
      revealEl.innerHTML =
        '<div class="secret-reveal-card' + (secret.isRed ? ' secret-reveal-card--red' : '') + '">' +
          '<div>' + secret.rank + ' ' + secret.suit + '</div>' +
          '<div class="secret-reveal-card__pip">' + secret.suit + '</div>' +
          '<div style="text-align:right;">' + secret.rank + ' ' + secret.suit + '</div>' +
        '</div>' +
        '<div style="text-align:center;"><span class="badge badge--success">Your card: ' + secret.label + '</span></div>';
      Animate.popIn(revealEl);
      return;
    }

    colsEl.hidden = false;
    roundBadgeEl.textContent = 'Deal ' + (state.round + 1) + ' of 3';
    promptEl.textContent = state.round === 0
      ? 'Silently pick one card and remember it. Then click the button under its column.'
      : 'Find your card again, and click the button under its column.';

    var cols = Logic.splitColumns(state.cards);
    cols.forEach(function (colCards, colIdx) {
      var panel = document.createElement('div');
      panel.className = 'col-panel';

      var title = document.createElement('div');
      title.className = 'col-panel__title';
      title.textContent = 'Column ' + (colIdx + 1);
      panel.appendChild(title);

      colCards.forEach(function (card) {
        var el = document.createElement('div');
        el.className = 'mini-card' + (card.isRed ? ' mini-card--red' : '');
        el.textContent = card.label;
        panel.appendChild(el);
      });

      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn btn-primary col-btn';
      btn.textContent = 'In Col ' + (colIdx + 1);
      btn.addEventListener('click', function () {
        state.cards = Logic.gatherMiddle(state.cards, colIdx);
        state.round += 1;
        render();
      });
      panel.appendChild(btn);

      colsEl.appendChild(panel);
      Animate.animateElement(
        panel,
        [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'translateY(0)' }],
        { duration: 240, delay: colIdx * 60 }
      );
    });
  }

  function startGame() {
    state.cards = Logic.deal21Cards();
    state.round = 0;
    render();
  }

  resetBtn.addEventListener('click', startGame);
  startGame();
})();
