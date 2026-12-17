/* ==========================================================================
   Five Cards (Fitch Cheney) · UI Controller
   Depends on: MathsDayShell, MathsDayAnimate, MathsDaySecretGate, FiveCardsLogic
   ========================================================================== */

(function () {
  'use strict';

  var Logic = window.FiveCardsLogic;
  var Animate = window.MathsDayAnimate;

  var DEFAULT_WORKED_HAND = [
    Logic.makeCardId(6, 2),  // 7♥
    Logic.makeCardId(10, 2), // J♥
    Logic.makeCardId(3, 0),  // 4♣
    Logic.makeCardId(12, 1), // K♦
    Logic.makeCardId(8, 3)   // 9♠
  ];

  var state = {
    selected: [],
    encoding: null,
    revealed: false,
    lastPlayedHand: null,
    stepIndex: 0,
    autoplayTimer: null,
    workedHand: DEFAULT_WORKED_HAND.slice()
  };

  // DOM References
  var pickerStage = document.getElementById('picker-stage');
  var revealStage = document.getElementById('reveal-stage');
  var deckSuitsEl = document.getElementById('deck-suits');
  var selectionCountEl = document.getElementById('selection-count');
  var playErrorEl = document.getElementById('play-error');

  var dealtRowEl = document.getElementById('dealt-row');
  var guessRankEl = document.getElementById('guess-rank');
  var guessSuitEl = document.getElementById('guess-suit');
  var revealBtn = document.getElementById('reveal-hidden-btn');
  var revealOutcomeEl = document.getElementById('reveal-outcome');

  var stepCounterEl = document.getElementById('step-counter');
  var stepVisualEl = document.getElementById('step-visual');
  var stepTextEl = document.getElementById('step-text');
  var stepPrevBtn = document.getElementById('step-prev-btn');
  var stepNextBtn = document.getElementById('step-next-btn');
  var stepAutoBtn = document.getElementById('step-auto-btn');
  var useLastHandBtn = document.getElementById('use-last-hand-btn');

  // Mount Shared Header, Banner, Footer
  window.MathsDayShell.mountShell({
    rootPath: '../..'
  });

  // Mount Play / Learn the Secret Gate
  var secretGate = window.MathsDaySecretGate.init({
    onReset: function () {
      stopAutoplay();
      resetPlayState();
      state.lastPlayedHand = null;
      state.workedHand = DEFAULT_WORKED_HAND.slice();
      state.stepIndex = 0;
      updateWorkedExampleControls();
    },
    onUnlock: function () {
      if (state.lastPlayedHand) {
        state.workedHand = state.lastPlayedHand.slice();
      }
      state.stepIndex = 0;
      updateWorkedExampleControls();
      renderWorkedStep();
    }
  });

  // Hero Play CTA
  document.getElementById('hero-play-btn').addEventListener('click', function () {
    secretGate.switchTab('play');
    var playPanel = document.getElementById('panel-play');
    if (playPanel && typeof playPanel.scrollIntoView === 'function') {
      playPanel.scrollIntoView({
        behavior: Animate.prefersReducedMotion() ? 'auto' : 'smooth',
        block: 'start'
      });
    }
  });

  // Build 52-Card Deck Grouped by Suit (♣ ♦ ♥ ♠)
  function buildDeckPicker() {
    deckSuitsEl.innerHTML = '';
    for (var s = 0; s < Logic.SUITS.length; s++) {
      var isRed = s === 1 || s === 2;
      var group = document.createElement('div');
      group.className = 'suit-group';

      var label = document.createElement('div');
      label.className = 'suit-group__label' + (isRed ? ' suit-group__label--red' : '');
      label.textContent = Logic.SUITS[s] + ' ' + Logic.SUIT_NAMES[s];
      group.appendChild(label);

      var row = document.createElement('div');
      row.className = 'suit-row';

      for (var r = 0; r < Logic.RANKS.length; r++) {
        var id = Logic.makeCardId(r, s);
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'deck-card-btn' + (isRed ? ' deck-card-btn--red' : '');
        btn.dataset.cardId = String(id);
        btn.setAttribute('aria-pressed', 'false');
        btn.setAttribute('aria-label', Logic.RANKS[r] + ' of ' + Logic.SUIT_NAMES[s]);
        btn.innerHTML =
          '<span>' + Logic.RANKS[r] + '</span>' +
          '<span class="deck-card-btn__suit" aria-hidden="true">' + Logic.SUITS[s] + '</span>';

        btn.addEventListener('click', onDeckCardClick);
        row.appendChild(btn);
      }

      group.appendChild(row);
      deckSuitsEl.appendChild(group);
    }
  }

  function populateGuessSelectors() {
    var rankHtml = '<option value="">Any rank</option>';
    for (var r = 0; r < Logic.RANKS.length; r++) {
      rankHtml += '<option value="' + r + '">' + Logic.RANKS[r] + '</option>';
    }
    guessRankEl.innerHTML = rankHtml;

    var suitHtml = '<option value="">Any suit</option>';
    for (var s = 0; s < Logic.SUITS.length; s++) {
      suitHtml += '<option value="' + s + '">' + Logic.SUITS[s] + ' ' + Logic.SUIT_NAMES[s] + '</option>';
    }
    guessSuitEl.innerHTML = suitHtml;
  }

  function onDeckCardClick(event) {
    var btn = event.currentTarget;
    var id = Number(btn.dataset.cardId);
    playErrorEl.textContent = '';

    var idx = state.selected.indexOf(id);
    if (idx !== -1) {
      state.selected.splice(idx, 1);
      btn.setAttribute('aria-pressed', 'false');
      updateSelectionCounter();
      Animate.pulse(btn);
      return;
    }

    if (state.selected.length >= 5) {
      playErrorEl.textContent = 'You already picked 5 cards.';
      return;
    }

    state.selected.push(id);
    btn.setAttribute('aria-pressed', 'true');
    updateSelectionCounter();
    Animate.pulse(btn);

    if (state.selected.length === 5) {
      dealFromSelection(state.selected);
    }
  }

  function updateSelectionCounter() {
    selectionCountEl.textContent = state.selected.length + ' / 5 selected';
  }

  function dealFromSelection(hand) {
    try {
      state.encoding = Logic.encodeFiveCards(hand);
      state.lastPlayedHand = hand.slice();
      state.revealed = false;
      playErrorEl.textContent = '';
      renderRevealStage();
    } catch (err) {
      playErrorEl.textContent = err && err.message ? err.message : 'Please select 5 valid cards.';
    }
  }

  function createFaceCardEl(cardId, extraClass) {
    var info = Logic.cardInfo(cardId);
    var card = document.createElement('div');
    card.className = 'playing-card' + (info.isRed ? ' playing-card--red' : '') + (extraClass ? ' ' + extraClass : '');
    card.setAttribute('aria-label', info.rank + ' of ' + info.suitName);
    card.innerHTML =
      '<div class="playing-card__corner"><span>' + info.rank + '</span><span>' + info.suit + '</span></div>' +
      '<div class="playing-card__pip" aria-hidden="true">' + info.suit + '</div>' +
      '<div class="playing-card__corner playing-card__corner--bottom" aria-hidden="true"><span>' + info.rank + '</span><span>' + info.suit + '</span></div>';
    return card;
  }

  function createBackCardEl() {
    var card = document.createElement('div');
    card.className = 'playing-card playing-card--back';
    card.setAttribute('aria-label', 'Hidden 5th card, face down');
    card.innerHTML = '<span class="playing-card__qmark" aria-hidden="true">?</span>';
    return card;
  }

  function renderRevealStage() {
    pickerStage.hidden = true;
    revealStage.hidden = false;
    revealOutcomeEl.hidden = true;
    revealOutcomeEl.className = 'reveal-outcome';
    revealBtn.disabled = false;
    guessRankEl.value = '';
    guessSuitEl.value = '';
    playErrorEl.textContent = '';

    dealtRowEl.innerHTML = '';
    var slotLabels = ['1st', '2nd', '3rd', '4th'];

    state.encoding.shown.forEach(function (cardId, idx) {
      var slot = document.createElement('div');
      slot.className = 'card-slot';

      var lbl = document.createElement('span');
      lbl.className = 'card-slot__label';
      lbl.textContent = slotLabels[idx];

      var cardEl = createFaceCardEl(cardId);
      slot.appendChild(lbl);
      slot.appendChild(cardEl);
      dealtRowEl.appendChild(slot);

      Animate.animateElement(
        cardEl,
        [
          { opacity: 0, transform: 'translateY(-14px) scale(0.94)' },
          { opacity: 1, transform: 'translateY(0) scale(1)' }
        ],
        { duration: 300, delay: idx * 70 }
      );
    });

    var hiddenSlot = document.createElement('div');
    hiddenSlot.className = 'card-slot';
    hiddenSlot.id = 'hidden-card-slot';

    var hiddenLbl = document.createElement('span');
    hiddenLbl.className = 'card-slot__label';
    hiddenLbl.textContent = 'Hidden';

    var backCard = createBackCardEl();
    hiddenSlot.appendChild(hiddenLbl);
    hiddenSlot.appendChild(backCard);
    dealtRowEl.appendChild(hiddenSlot);

    Animate.animateElement(
      backCard,
      [
        { opacity: 0, transform: 'translateY(-14px) scale(0.94)' },
        { opacity: 1, transform: 'translateY(0) scale(1)' }
      ],
      { duration: 300, delay: 280 }
    );
  }

  function onRevealHidden() {
    if (!state.encoding || state.revealed) return;

    var rankVal = guessRankEl.value;
    var suitVal = guessSuitEl.value;

    if ((rankVal !== '' && suitVal === '') || (rankVal === '' && suitVal !== '')) {
      playErrorEl.textContent = 'Choose both a rank and a suit for your guess, or leave both blank.';
      return;
    }

    playErrorEl.textContent = '';
    state.revealed = true;
    revealBtn.disabled = true;

    var hiddenSlot = document.getElementById('hidden-card-slot');
    var currentBack = hiddenSlot.querySelector('.playing-card');
    var hiddenId = state.encoding.hidden;
    var hiddenInfo = Logic.cardInfo(hiddenId);

    function swapAndFlipIn() {
      var faceEl = createFaceCardEl(hiddenId, 'playing-card--revealed');
      hiddenSlot.replaceChild(faceEl, hiddenSlot.querySelector('.playing-card'));
      Animate.animateElement(
        faceEl,
        [
          { transform: 'scaleX(0.15)' },
          { transform: 'scaleX(1)' }
        ],
        { duration: 240 }
      );
    }

    if (currentBack && !Animate.prefersReducedMotion()) {
      Animate.animateElement(
        currentBack,
        [
          { transform: 'scaleX(1)' },
          { transform: 'scaleX(0.15)' }
        ],
        { duration: 200 }
      ).then(swapAndFlipIn);
    } else {
      swapAndFlipIn();
    }

    var badgeHtml = '';
    revealOutcomeEl.className = 'reveal-outcome';

    if (rankVal !== '' && suitVal !== '') {
      var guessedId = Logic.makeCardId(Number(rankVal), Number(suitVal));
      if (guessedId === hiddenId) {
        revealOutcomeEl.classList.add('reveal-outcome--success');
        badgeHtml = '<span class="badge badge--success">Exact match!</span>';
      } else {
        revealOutcomeEl.classList.add('reveal-outcome--error');
        badgeHtml = '<span class="badge badge--error">You guessed ' + Logic.cardName(guessedId) + '</span>';
      }
    } else {
      revealOutcomeEl.classList.add('reveal-outcome--success');
      badgeHtml = '<span class="badge badge--navy">Revealed</span>';
    }

    revealOutcomeEl.innerHTML =
      '<div class="reveal-outcome__main">Hidden card: <span class="mono">' + hiddenInfo.label + '</span> (' + hiddenInfo.rank + ' of ' + hiddenInfo.suitName + ')</div>' +
      badgeHtml;
    revealOutcomeEl.hidden = false;
    Animate.popIn(revealOutcomeEl);
    updateWorkedExampleControls();
  }

  function resetPlayState() {
    state.selected = [];
    state.encoding = null;
    state.revealed = false;
    playErrorEl.textContent = '';
    pickerStage.hidden = false;
    revealStage.hidden = true;
    revealOutcomeEl.hidden = true;

    var buttons = deckSuitsEl.querySelectorAll('.deck-card-btn');
    buttons.forEach(function (btn) {
      btn.setAttribute('aria-pressed', 'false');
    });
    updateSelectionCounter();
  }

  function dealRandomFive() {
    resetPlayState();
    var hand = Logic.randomHand();
    state.selected = hand.slice();
    hand.forEach(function (id) {
      var btn = deckSuitsEl.querySelector('[data-card-id="' + id + '"]');
      if (btn) btn.setAttribute('aria-pressed', 'true');
    });
    updateSelectionCounter();
    dealFromSelection(hand);
  }

  document.getElementById('random-five-btn').addEventListener('click', dealRandomFive);
  document.getElementById('clear-pick-btn').addEventListener('click', resetPlayState);
  document.getElementById('play-again-btn').addEventListener('click', resetPlayState);
  document.getElementById('reveal-random-btn').addEventListener('click', dealRandomFive);
  revealBtn.addEventListener('click', onRevealHidden);

  // =========================================================================
  // Learn the Secret · Worked Example & Step-by-Step Animation
  // =========================================================================

  function updateWorkedExampleControls() {
    if (!useLastHandBtn) return;
    useLastHandBtn.disabled = !state.lastPlayedHand;
  }

  function stopAutoplay() {
    if (state.autoplayTimer) {
      clearInterval(state.autoplayTimer);
      state.autoplayTimer = null;
    }
    if (stepAutoBtn) {
      stepAutoBtn.textContent = 'Auto-play';
    }
  }

  function renderWorkedStep() {
    var hand = state.workedHand;
    var enc = Logic.encodeFiveCards(hand);
    var step = state.stepIndex;
    var anchorInfo = Logic.cardInfo(enc.anchor);
    var hiddenInfo = Logic.cardInfo(enc.hidden);

    stepCounterEl.textContent = 'Step ' + (step + 1) + ' of 4';
    stepPrevBtn.disabled = step === 0;
    stepNextBtn.disabled = step === 3;

    var chipsHtml = '<div class="example-cards">';
    var displayOrder = step === 3 ? enc.shown.concat([enc.hidden]) : hand;

    displayOrder.forEach(function (id, idx) {
      var info = Logic.cardInfo(id);
      var cls = 'example-chip';
      var tag = 'Card ' + (idx + 1);

      if (step >= 0 && (id === enc.anchor || id === enc.hidden)) {
        if (step === 0) {
          cls += ' example-chip--anchor';
          tag = 'Same suit (' + info.suit + ')';
        } else if (id === enc.anchor) {
          cls += ' example-chip--anchor';
          tag = step === 3 ? '1st · Anchor' : 'Anchor';
        } else {
          cls += ' example-chip--hidden';
          tag = 'Hidden (+' + enc.offset + ')';
        }
      } else if (step >= 2) {
        var lmhLabels = ['L (Low)', 'M (Mid)', 'H (High)'];
        var lmhIdx = enc.restSorted.indexOf(id);
        cls += ' example-chip--rest';
        if (step === 3) {
          tag = ['2nd', '3rd', '4th'][idx - 1] + ' · ' + lmhLabels[lmhIdx][0];
        } else {
          tag = lmhLabels[lmhIdx];
        }
      }

      chipsHtml +=
        '<div class="' + cls + '">' +
          '<div class="example-chip__card' + (info.isRed ? ' example-chip__card--red' : '') + '">' + info.label + '</div>' +
          '<span class="example-chip__tag">' + tag + '</span>' +
        '</div>';
    });
    chipsHtml += '</div>';

    // 13-rank modular clock strip in Step 2
    if (step === 1) {
      var clockHtml = '<div class="clock-strip" aria-label="13-rank modular clock">';
      for (var r = 0; r < Logic.RANKS.length; r++) {
        var nodeCls = 'clock-node';
        var dist = (r - anchorInfo.rankIndex + 13) % 13;
        if (r === anchorInfo.rankIndex) {
          nodeCls += ' clock-node--anchor';
        } else if (r === hiddenInfo.rankIndex) {
          nodeCls += ' clock-node--hidden';
        } else if (dist >= 1 && dist < enc.offset) {
          nodeCls += ' clock-node--step';
        }
        clockHtml += '<span class="' + nodeCls + '">' + Logic.RANKS[r] + '</span>';
      }
      clockHtml += '</div>';
      chipsHtml += clockHtml;
    }

    stepVisualEl.innerHTML = chipsHtml;

    var descriptions = [
      '<strong>1. Pigeonhole Principle:</strong> Five cards across four suits means at least two share a suit. Here, <span class="mono">' +
        anchorInfo.label + '</span> and <span class="mono">' + hiddenInfo.label + '</span> both have suit ' + anchorInfo.suit + '.',
      '<strong>2. Modular Clock (1 to 6 ahead):</strong> On a 13-rank circle (Ace follows King), <span class="mono">' +
        hiddenInfo.label + '</span> is <span class="mono">+' + enc.offset + '</span> ranks clockwise from <span class="mono">' +
        anchorInfo.label + '</span>. So we show <span class="mono">' + anchorInfo.label + '</span> first and hide <span class="mono">' + hiddenInfo.label + '</span>.',
      '<strong>3. Order the Other Three:</strong> Sort the remaining three cards by rank (ties by ♣ &lt; ♦ &lt; ♥ &lt; ♠): <span class="mono">L = ' +
        Logic.cardName(enc.restSorted[0]) + '</span>, <span class="mono">M = ' +
        Logic.cardName(enc.restSorted[1]) + '</span>, <span class="mono">H = ' +
        Logic.cardName(enc.restSorted[2]) + '</span>.',
      '<strong>4. Encode the Offset:</strong> Offset <span class="mono">+' + enc.offset + '</span> maps to permutation <span class="mono">' +
        enc.permutationCode + '</span>. Deal <span class="mono">' +
        enc.shown.map(Logic.cardName).join(', ') + '</span>. Your partner sees suit ' + anchorInfo.suit + ', rank ' +
        anchorInfo.rank + ', reads <span class="mono">' + enc.permutationCode + ' = +' + enc.offset + '</span>, and names <span class="mono">' +
        hiddenInfo.label + '</span>!'
    ];

    stepTextEl.innerHTML = descriptions[step];
    Animate.popIn(stepVisualEl);
  }

  stepPrevBtn.addEventListener('click', function () {
    stopAutoplay();
    if (state.stepIndex > 0) {
      state.stepIndex--;
      renderWorkedStep();
    }
  });

  stepNextBtn.addEventListener('click', function () {
    stopAutoplay();
    if (state.stepIndex < 3) {
      state.stepIndex++;
      renderWorkedStep();
    }
  });

  stepAutoBtn.addEventListener('click', function () {
    if (state.autoplayTimer) {
      stopAutoplay();
      return;
    }
    state.stepIndex = 0;
    renderWorkedStep();
    stepAutoBtn.textContent = 'Pause';
    state.autoplayTimer = setInterval(function () {
      if (state.stepIndex < 3) {
        state.stepIndex++;
        renderWorkedStep();
      } else {
        stopAutoplay();
      }
    }, 1800);
  });

  useLastHandBtn.addEventListener('click', function () {
    if (!state.lastPlayedHand) return;
    stopAutoplay();
    state.workedHand = state.lastPlayedHand.slice();
    state.stepIndex = 0;
    renderWorkedStep();
  });

  document.getElementById('use-sample-hand-btn').addEventListener('click', function () {
    stopAutoplay();
    state.workedHand = DEFAULT_WORKED_HAND.slice();
    state.stepIndex = 0;
    renderWorkedStep();
  });

  // Initial Setup
  buildDeckPicker();
  populateGuessSelectors();
  resetPlayState();
  updateWorkedExampleControls();
  renderWorkedStep();
})();
