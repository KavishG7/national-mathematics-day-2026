(function () {
  'use strict';

  var Logic = window.FiveCardsLogic;
  var Shell = window.QED_PAGE_SHELL;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  var pickerEl = document.getElementById('fc5-picker');
  var dealtEl = document.getElementById('fc5-dealt');
  var countEl = document.getElementById('fc5-count');
  var randomBtn = document.getElementById('fc5-random-btn');
  var clearBtn = document.getElementById('fc5-clear-btn');
  var errorEl = document.getElementById('fc5-error');
  var resetBtn = document.getElementById('reset');
  var bannerEl = document.getElementById('fc5-banner');
  var bannerTitleEl = document.getElementById('fc5-banner-title');
  var openSecretBtn = document.getElementById('fc5-open-secret');

  var RULE_HTML =
    '<p><strong>Fitch Cheney’s Five-Card Trick:</strong> Five cards across four suits guarantee at least two cards share a suit (the <strong>Pigeonhole Principle</strong>).</p>' +
    '<p>On a 13-rank circle (Ace follows King), one clockwise direction between those two cards is always <strong>1 to 6 steps</strong>. Show the start card 1st and hide the card 1–6 ranks ahead.</p>' +
    '<p>Sort the remaining 3 cards from low to high (breaking ties in <code>♣ &lt; ♦ &lt; ♥ &lt; ♠</code> order) as <strong>L, M, H</strong>. Their 6 permutations encode the step offset: <code>LMH=+1, LHM=+2, MLH=+3, MHL=+4, HLM=+5, HML=+6</code>.</p>';

  var secret = Shell.createSecretController({
    gameId: '06',
    buttonId: 'fc5-open-secret',
    bannerId: 'fc5-banner',
    ruleHtml: RULE_HTML,
    onReset: function () { resetAll(); }
  });

  var selected = [];
  var encoding = null;
  var revealed = false;
  var timers = [];
  var ticket = 0;

  function cancelTimers() {
    ticket++;
    timers.forEach(clearTimeout);
    timers = [];
  }

  function later(fn, ms) {
    if (reduce.matches) { fn(); return; }
    timers.push(setTimeout(fn, ms));
  }

  function renderCardFace(cardId, small) {
    var info = Logic.cardInfo(cardId);
    return '<span class="card' + (info.isRed ? ' red' : '') + (small ? ' small' : '') + '" aria-label="' + info.rank + ' of ' + info.suitName + '">' +
      info.rank + '<span>' + info.suit + '</span></span>';
  }

  // Build 52-card picker grouped in suit order matching Logic.SUITS (♣ ♦ ♥ ♠)
  function buildPicker() {
    var html = '';
    for (var s = 0; s < Logic.SUITS.length; s++) {
      for (var r = 0; r < Logic.RANKS.length; r++) {
        var id = Logic.makeCardId(r, s);
        var info = Logic.cardInfo(id);
        html += '<button type="button" data-card-id="' + id + '" aria-pressed="false" aria-label="' + info.rank + ' of ' + info.suitName + '">' +
          renderCardFace(id, true) + '</button>';
      }
    }
    pickerEl.innerHTML = html;
  }

  function syncPickerUI() {
    countEl.textContent = selected.length + ' / 5 selected';
    pickerEl.querySelectorAll('button[data-card-id]').forEach(function (btn) {
      var id = Number(btn.getAttribute('data-card-id'));
      btn.setAttribute('aria-pressed', String(selected.indexOf(id) !== -1));
    });
  }

  function resetAll() {
    cancelTimers();
    secret.lock();
    selected = [];
    encoding = null;
    revealed = false;
    errorEl.hidden = true;
    errorEl.textContent = '';
    bannerEl.hidden = true;
    dealtEl.hidden = true;
    dealtEl.innerHTML = '';
    pickerEl.hidden = false;
    syncPickerUI();
  }

  function dealHand(hand) {
    cancelTimers();
    secret.lock();
    errorEl.hidden = true;
    errorEl.textContent = '';
    bannerEl.hidden = true;

    try {
      encoding = Logic.encodeFiveCards(hand);
    } catch (err) {
      errorEl.textContent = err && err.message ? err.message : 'Select 5 valid cards.';
      errorEl.hidden = false;
      Shell.sound('retry');
      return;
    }

    revealed = false;
    // Hide the picker completely so no clue-leaking selection remains visible!
    pickerEl.hidden = true;
    // Also clear pressed states behind the scenes so nothing leaks
    pickerEl.querySelectorAll('button[aria-pressed="true"]').forEach(function (b) {
      b.setAttribute('aria-pressed', 'false');
    });
    countEl.textContent = '5 / 5 dealt';

    var rankOptions = '<option value="">Rank (optional)</option>' + Logic.RANKS.map(function (r, idx) {
      return '<option value="' + idx + '">' + r + '</option>';
    }).join('');
    var suitOptions = '<option value="">Suit (optional)</option>' + Logic.SUITS.map(function (s, idx) {
      return '<option value="' + idx + '">' + s + ' ' + Logic.SUIT_NAMES[idx] + '</option>';
    }).join('');

    var slotLabels = ['1st', '2nd', '3rd', '4th'];
    var slotsHtml = encoding.shown.map(function (cid, i) {
      return '<div class="felt-slot"><small>' + slotLabels[i] + '</small>' + renderCardFace(cid, false) + '</div>';
    }).join('') +
      '<div class="felt-slot"><small>Hidden</small><span class="card hiddenCard" id="fc5-hidden-card" aria-label="Hidden fifth card">?</span></div>';

    dealtEl.innerHTML =
      '<div class="felt">' + slotsHtml + '</div>' +
      '<div class="row">' +
        '<select id="fc5-guess-rank" aria-label="Guess rank">' + rankOptions + '</select>' +
        '<select id="fc5-guess-suit" aria-label="Guess suit">' + suitOptions + '</select>' +
        '<button type="button" class="key primary" id="fc5-reveal-btn" disabled>Reveal hidden card</button>' +
      '</div>' +
      '<div class="dealt-status" id="fc5-status" role="status" hidden></div>';
    dealtEl.hidden = false;

    var myTicket = ticket;
    var cards = dealtEl.querySelectorAll('.felt .card');
    cards.forEach(function (card, i) {
      card.style.setProperty('--wait', (110 * i) + 'ms');
      if (!reduce.matches || i === 0) {
        later(function () {
          if (myTicket === ticket) Shell.sound('card', 0.78, 1 + 0.05 * i);
        }, i * 110);
      }
    });

    later(function () {
      if (myTicket === ticket) {
        var rBtn = document.getElementById('fc5-reveal-btn');
        if (rBtn) rBtn.disabled = false;
      }
    }, 770);

    var revealBtn = document.getElementById('fc5-reveal-btn');
    revealBtn.addEventListener('click', onReveal);
  }

  function onReveal() {
    if (!encoding || revealed) return;
    errorEl.hidden = true;

    var rankSel = document.getElementById('fc5-guess-rank');
    var suitSel = document.getElementById('fc5-guess-suit');
    var statusEl = document.getElementById('fc5-status');
    var revealBtn = document.getElementById('fc5-reveal-btn');
    var hiddenEl = document.getElementById('fc5-hidden-card');

    if (Boolean(rankSel.value) !== Boolean(suitSel.value)) {
      errorEl.textContent = 'Choose both a rank and a suit, or leave both blank.';
      errorEl.hidden = false;
      Shell.sound('retry');
      return;
    }

    revealed = true;
    revealBtn.disabled = true;
    rankSel.disabled = true;
    suitSel.disabled = true;

    var myTicket = ticket;
    var hiddenId = encoding.hidden;
    var hiddenInfo = Logic.cardInfo(hiddenId);
    hiddenEl.classList.add('turn-away');
    Shell.sound('flip');

    later(function () {
      if (myTicket !== ticket) return;
      hiddenEl.outerHTML = renderCardFace(hiddenId, false);
      var revealedCard = dealtEl.querySelector('.felt .felt-slot:last-child .card');
      if (revealedCard) revealedCard.classList.add('face-up');

      var prefix = '';
      var isWrong = false;
      if (rankSel.value !== '' && suitSel.value !== '') {
        var guessedId = Logic.makeCardId(Number(rankSel.value), Number(suitSel.value));
        if (guessedId === hiddenId) {
          prefix = 'Exact match! ';
        } else {
          prefix = 'Try again next hand (you guessed ' + Logic.cardName(guessedId) + '). ';
          isWrong = true;
        }
      }

      statusEl.textContent = prefix + 'The hidden card is ' + hiddenInfo.label + ' (' + hiddenInfo.rank + ' of ' + hiddenInfo.suitName + ').';
      statusEl.hidden = false;
      bannerTitleEl.textContent = 'Hidden card: ' + hiddenInfo.label;
      bannerEl.hidden = false;
      secret.unlock({
        shown:encoding.shown.map(function(id){return Logic.cardInfo(id).label;}),
        sorted:encoding.restSorted.map(function(id){return Logic.cardInfo(id).label;}),
        hidden:hiddenInfo.label, code:encoding.permutationCode, offset:encoding.offset,
        ranks:Logic.RANKS.slice(), start:Logic.cardInfo(encoding.anchor).rankIndex
      });
      Shell.sound(isWrong ? 'retry' : 'success', 0.65);
    }, 220);
  }

  pickerEl.addEventListener('click', function (e) {
    var btn = e.target.closest('button[data-card-id]');
    if (!btn) return;
    errorEl.hidden = true;
    var id = Number(btn.getAttribute('data-card-id'));
    var idx = selected.indexOf(id);
    if (idx !== -1) {
      selected.splice(idx, 1);
      Shell.sound('key');
      syncPickerUI();
      return;
    }
    if (selected.length >= 5) return;
    selected.push(id);
    Shell.sound('key');
    syncPickerUI();
    if (selected.length === 5) {
      dealHand(selected.slice());
    }
  });

  randomBtn.addEventListener('click', function () {
    Shell.sound('shuffle');
    var hand = Logic.randomHand();
    selected = hand.slice();
    dealHand(hand);
  });

  clearBtn.addEventListener('click', function () {
    Shell.sound('key');
    resetAll();
  });

  document.getElementById('fc5-again-btn').addEventListener('click', function () {
    resetBtn.click();
    var target = pickerEl.querySelector('button');
    target.focus({ preventScroll: true });
    target.scrollIntoView({ block: 'nearest' });
  });

  resetBtn.addEventListener('click', function () {
    Shell.stopSound();
    Shell.sound('tile');
    resetAll();
  });

  window.addEventListener('pagehide', cancelTimers);
  buildPicker();
  syncPickerUI();
})();
