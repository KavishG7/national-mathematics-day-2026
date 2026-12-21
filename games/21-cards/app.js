(function () {
  'use strict';

  var Logic = window.TwentyOneCardsLogic;
  var Shell = window.QED_PAGE_SHELL;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  var surfaceEl = document.getElementById('surface');
  var resetBtn = document.getElementById('reset');
  var bannerEl = document.getElementById('c21-banner');
  var bannerTitleEl = document.getElementById('c21-banner-title');
  var openSecretBtn = document.getElementById('c21-open-secret');

  var RULE_HTML =
    '<p><strong>Gergonne’s 21-Card Trick:</strong> Placing the chosen 7-card column in the middle forces your card’s 0-based index <code>i ∈ {0..20}</code> through the contraction map <code>i ↦ 7 + ⌊i / 3⌋</code>.</p>' +
    '<p><strong>Shrinking Window:</strong> After Deal 1, your card must sit in positions <strong>8–14</strong> (7 slots). After Deal 2, positions <strong>10–12</strong> (3 slots). After Deal 3, every candidate collapses onto position <strong>11</strong> (the exact center of 21)!</p>';

  var secret = Shell.createSecretController({
    gameId: '08',
    buttonId: 'c21-open-secret',
    bannerId: 'c21-banner',
    ruleHtml: RULE_HTML,
    onReset: function () { startGame(); }
  });

  var trail = [];
  var cards = [];
  var round = 0;
  var moving = false;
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

  function cardHtml(card, small) {
    return '<span class="card' + (card.isRed ? ' red' : '') + (small ? ' small' : '') + '" aria-label="' + card.rank + ' of ' + card.suitName + '">' +
      card.rank + '<span>' + card.suit + '</span></span>';
  }

  function draw() {
    if (round === 3) {
      var secretCard = Logic.getSecretCard(cards);
      surfaceEl.innerHTML =
        '<div class="case found">' +
          '<div class="serial">Sorting machine &nbsp; / &nbsp; Found</div>' +
          '<h2>Is this your card?</h2>' +
          cardHtml(secretCard, false) +
          '<p style="font:15px var(--digits);color:#363c3a;">' + secretCard.rank + ' of ' + secretCard.suitName + '</p>' +
          '<button type="button" class="key primary" id="c21-again-btn">Deal again</button>' +
        '</div>';
      document.getElementById('c21-again-btn').addEventListener('click', function () {
        Shell.sound('shuffle');
        startGame();
      });
      bannerTitleEl.textContent = 'Found ' + secretCard.label + '!';
      bannerEl.hidden = false;
      secret.unlock({ card:secretCard.label, deals:trail.map(function(deal) {
        return {col:deal.chosen+1, before:deal.before.indexOf(secretCard)+1, after:deal.after.indexOf(secretCard)+1};
      }) });
      Shell.sound('success');
      return;
    }

    var cols = Logic.splitColumns(cards);
    var pills = [0, 1, 2].map(function (i) {
      var cls = i < round ? 'done' : (i === round ? 'active' : '');
      return '<span class="step-pill ' + cls + '">Deal ' + (i + 1) + '</span>';
    }).join('');

    surfaceEl.innerHTML =
      '<div class="case sorter">' +
        '<div class="step-pills" aria-hidden="true">' + pills + '</div>' +
        '<div class="serial" role="status">Sorting machine &nbsp; / &nbsp; Deal ' + (round + 1) + ' of 3</div>' +
        '<div class="columns">' +
          cols.map(function (colCards, colIdx) {
            return (
              '<div>' +
                '<div class="chute" data-tray="' + colIdx + '">' +
                  colCards.map(function (c) { return cardHtml(c, true); }).join('') +
                '</div>' +
                '<button type="button" class="key" data-col="' + colIdx + '">Column ' + (colIdx + 1) + '</button>' +
              '</div>'
            );
          }).join('') +
        '</div>' +
      '</div>';

    surfaceEl.querySelectorAll('button[data-col]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (moving) return;
        var chosen = Number(btn.getAttribute('data-col'));
        moving = true;
        var token = runToken;
        Shell.sound('shuffle');

        surfaceEl.querySelectorAll('button[data-col]').forEach(function (b) { b.disabled = true; });
        var trays = surfaceEl.querySelectorAll('.chute');
        trays[chosen].classList.add('chosen');
        trays.forEach(function (tray, j) {
          Array.prototype.forEach.call(tray.children, function (node, i) {
            node.style.setProperty('--wait', (i * 19) + 'ms');
            node.style.setProperty('--offset', ((1 - j) * tray.clientWidth) + 'px');
            node.classList.add('gather');
          });
        });

        var before = cards.slice();
        cards = Logic.gatherMiddle(cards, chosen);
        trail.push({chosen:chosen, before:before, after:cards.slice()});
        round += 1;

        later(function () {
          if (token !== runToken) return;
          moving = false;
          draw();
        }, 525);
      });
    });
  }

  function startGame() {
    cancelTimers();
    secret.lock();
    trail = [];
    cards = Logic.deal21Cards();
    round = 0;
    moving = false;
    bannerEl.hidden = true;
    draw();
  }

  resetBtn.addEventListener('click', function () {
    Shell.stopSound();
    Shell.sound('shuffle');
    startGame();
  });
  window.addEventListener('pagehide', cancelTimers);

  startGame();
})();
