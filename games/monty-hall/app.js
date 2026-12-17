(function () {
  'use strict';

  var Logic = window.MontyHallLogic;
  var Animate = window.MathsDayAnimate;

  var state = {
    round: Logic.createRound(),
    tally: { stay: [0, 0], switch: [0, 0] }
  };

  var promptEl = document.getElementById('mh-prompt');
  var doorsEl = document.getElementById('mh-doors');
  var tallyStayEl = document.getElementById('mh-tally-stay');
  var tallySwitchEl = document.getElementById('mh-tally-switch');
  var newRoundBtn = document.getElementById('mh-new-btn');
  var clearTallyBtn = document.getElementById('mh-clear-btn');

  window.MathsDayShell.mountShell({ rootPath: '../..' });

  var stepper = window.MathsDayStepper.create({
    counterId: 'mh-step-counter',
    visualId: 'mh-step-visual',
    textId: 'mh-step-text',
    prevId: 'mh-step-prev',
    nextId: 'mh-step-next',
    autoId: 'mh-step-auto',
    steps: [
      {
        visual: '<div class="result-box" style="margin-top:0;"><span class="mono">Your Door: <strong>1/3</strong> chance · Other Two Doors combined: <strong>2/3</strong> chance</span></div>',
        text: '<strong>1. Initial Pick (1/3 vs 2/3):</strong> When you pick Door 1, there is a <span class="mono">1/3</span> chance the prize is behind Door 1, and a <span class="mono">2/3</span> chance it is behind one of the other two doors.'
      },
      {
        visual: '<div class="result-box" style="margin-top:0;"><span class="mono">Host opens empty Door 3 → remaining Door 2 keeps the full <strong>2/3</strong>!</span></div>',
        text: '<strong>2. Host Gives You Information:</strong> The host <em>knows</em> where the prize is and deliberately opens an empty door among the other two. That concentrates the entire <span class="mono">2/3</span> probability onto the single unopened other door!'
      },
      {
        visual: '<div class="result-box result-box--success" style="margin-top:0;"><span class="mono">Stay = 1/3 (33.3%) · Switch = 2/3 (66.7%)</span></div>',
        text: '<strong>3. Always Switch:</strong> You only lose by switching when your very first pick happened to be right (<span class="mono">1/3</span> of the time). Every time your first pick was wrong (<span class="mono">2/3</span> of the time), switching wins!'
      }
    ]
  });

  var gate = window.MathsDaySecretGate.init({
    onReset: function () {
      stepper.reset();
      resetAll();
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
    var r = state.round;
    doorsEl.innerHTML = '';

    [0, 1, 2].forEach(function (i) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'door-btn';

      var isOpenedEmpty = (r.openDoor === i) || (r.over && i !== r.prizeDoor);
      var isPrizeShown = r.over && i === r.prizeDoor;
      var isPicked = r.pick === i;

      if (isPicked) btn.classList.add('door-btn--picked');
      if (isPrizeShown) btn.classList.add('door-btn--prize');
      else if (isOpenedEmpty) btn.classList.add('door-btn--empty');

      btn.disabled = r.over || r.openDoor === i;

      var icon = isPrizeShown ? '★' : isOpenedEmpty ? '✕' : '🚪';
      var title = isPrizeShown ? 'Prize!' : isOpenedEmpty ? 'Empty' : 'Door ' + (i + 1);
      var sub = '';
      if (!r.over && r.pick !== null && r.openDoor !== i) {
        sub = isPicked ? 'Click to stay' : 'Click to switch';
      } else if (r.over && isPicked) {
        sub = 'Your final choice';
      } else if (r.pick === null) {
        sub = 'Click to pick';
      }

      btn.innerHTML =
        '<span class="door-btn__icon" aria-hidden="true">' + icon + '</span>' +
        '<span class="door-btn__label">' + title + '</span>' +
        '<span class="door-btn__sub">' + sub + '</span>';

      btn.addEventListener('click', function () {
        if (r.over || r.openDoor === i) return;
        if (r.pick === null) {
          state.round = Logic.pickInitialDoor(r, i);
          promptEl.textContent = 'Door ' + (state.round.openDoor + 1) + ' is empty. Click your door to STAY, or the other closed door to SWITCH.';
        } else {
          state.round = Logic.resolveRound(r, i);
          var bucket = state.tally[state.round.strategy];
          bucket[1] += 1;
          if (state.round.won) bucket[0] += 1;
          promptEl.textContent = state.round.won
            ? 'You won the prize by ' + (state.round.strategy === 'switch' ? 'switching!' : 'staying!')
            : 'Empty! The prize was behind Door ' + (state.round.prizeDoor + 1) + '.';
        }
        render();
        Animate.pulse(doorsEl);
      });

      doorsEl.appendChild(btn);
    });

    var sWins = state.tally.stay[0], sTot = state.tally.stay[1];
    var wWins = state.tally.switch[0], wTot = state.tally.switch[1];
    tallyStayEl.textContent = sWins + ' / ' + sTot + (sTot ? ' (' + Math.round((100 * sWins) / sTot) + '%)' : '');
    tallySwitchEl.textContent = wWins + ' / ' + wTot + (wTot ? ' (' + Math.round((100 * wWins) / wTot) + '%)' : '');
  }

  function nextRound() {
    state.round = Logic.createRound();
    promptEl.textContent = 'Pick one of the three doors.';
    render();
  }

  function resetAll() {
    state.tally = { stay: [0, 0], switch: [0, 0] };
    nextRound();
  }

  newRoundBtn.addEventListener('click', nextRound);
  clearTallyBtn.addEventListener('click', resetAll);
  nextRound();
})();
