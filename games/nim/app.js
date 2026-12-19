(function () {
  'use strict';

  var Logic = window.NimLogic;
  var Shell = window.QED_PAGE_SHELL;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var ROW_NAMES = ['A', 'B', 'C'];

  var plankEl = document.getElementById('nim-plank');
  var statusEl = document.getElementById('nim-status');
  var rowInfoEl = document.getElementById('nim-row-info');
  var takeBtn = document.getElementById('nim-take-btn');
  var humanBtn = document.getElementById('start-human-btn');
  var laptopBtn = document.getElementById('start-laptop-btn');
  var logEl = document.getElementById('nim-log');
  var resetBtn = document.getElementById('reset');
  var bannerEl = document.getElementById('nim-banner');
  var bannerTitleEl = document.getElementById('nim-banner-title');
  var openSecretBtn = document.getElementById('nim-open-secret');

  var RULE_HTML =
    '<p><strong>Binary Nim-Sum (XOR):</strong> Write each row count in binary: <code>3 = 011₂</code>, <code>5 = 101₂</code>, <code>7 = 111₂</code>. Combining them with bitwise XOR gives <code>001 ≠ 0</code> because the 1s column is odd.</p>' +
    '<p><strong>Winning Strategy:</strong> Moving first, take <strong>exactly 1 stone</strong> from any row to leave every binary column even (<code>XOR = 000</code>). From zero XOR, any move your opponent makes breaks at least one column, letting you restore zero XOR until you take the last stone.</p>' +
    '<p><strong>Moving second:</strong> The laptop takes 1 stone on its opening move and can force a win against every reply.</p>' +
    '<p><strong>Real-World Connection:</strong> Nim underpins combinatorial game theory (the Sprague–Grundy theorem). The exact same XOR parity check is used in RAID disk recovery and network error detection.</p>';

  var secret = Shell.createSecretController({
    gameId: '03',
    alwaysAvailable: true,
    ruleHtml: RULE_HTML,
    onReset: function () { startNewGame(false); }
  });

  var piles = Logic.INITIAL_PILES.slice();
  var choice = null; // [rowIdx, startStoneIdx]
  var locked = false;
  var ended = false;
  var computerFirst = false;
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

  function appendLog(text) {
    var p = document.createElement('p');
    p.textContent = text;
    logEl.prepend(p);
  }

  function render() {
    var activeAct = document.activeElement && document.activeElement.getAttribute('data-act');
    plankEl.innerHTML = piles.map(function (count, i) {
      var stonesHtml = '';
      for (var j = 0; j < count; j++) {
        var picked = choice && choice[0] === i && j >= choice[1];
        var takeNum = count - j;
        stonesHtml +=
          '<button type="button" class="stone' + (picked ? ' picked' : '') + '" ' +
          'data-act="' + i + '-' + j + '" ' +
          'aria-label="Take ' + takeNum + ' from row ' + ROW_NAMES[i] + '" ' +
          (locked || ended ? 'disabled' : '') + '></button>';
      }
      if (count === 0) {
        stonesHtml = '<span style="font:13px var(--digits);color:#5d361d;opacity:.7;">Empty</span>';
      }
      return '<div class="stones"><b>' + ROW_NAMES[i] + '</b>' + stonesHtml + '</div>';
    }).join('');

    if (choice) {
      var takeCount = piles[choice[0]] - choice[1];
      rowInfoEl.textContent = 'Row ' + ROW_NAMES[choice[0]] + '  /  ' + takeCount + ' selected';
    } else {
      rowInfoEl.textContent = piles.join('   ·   ');
    }

    takeBtn.disabled = !choice || ended || locked;
    humanBtn.setAttribute('aria-pressed', String(!computerFirst));
    laptopBtn.setAttribute('aria-pressed', String(computerFirst));

    if (activeAct) {
      var restore = plankEl.querySelector('[data-act="' + activeAct + '"]');
      if (restore && !restore.disabled) restore.focus({ preventScroll: true });
    }
  }

  function finishIfOver(who) {
    if (!Logic.isGameOver(piles)) return false;
    ended = true;
    locked = false;
    statusEl.textContent = who;
    Shell.sound(who === 'You win!' ? 'success' : 'retry');
    bannerTitleEl.textContent = who;
    bannerEl.hidden = false;
    secret.unlock();
    render();
    return true;
  }

  function animateRemoval(rowIdx, startIdx, onComplete) {
    var token = runToken;
    locked = true;
    takeBtn.disabled = true;
    plankEl.querySelectorAll('button').forEach(function (b) { b.disabled = true; });
    var rowButtons = plankEl.children[rowIdx].querySelectorAll('button');
    var removedCount = rowButtons.length - startIdx;

    for (var j = startIdx; j < rowButtons.length; j++) {
      var delay = (j - startIdx) * 47;
      rowButtons[j].style.setProperty('--wait', delay + 'ms');
      rowButtons[j].classList.add('lift');
      if (j === startIdx || !reduce.matches) {
        (function (offset) {
          later(function () {
            if (token === runToken) Shell.sound('stone', 0.72, 1 + offset * 0.06);
          }, delay);
        })(j - startIdx);
      }
    }

    later(function () {
      if (token !== runToken) return;
      piles = Logic.applyMove(piles, rowIdx, removedCount);
      locked = false;
      onComplete(removedCount);
    }, 235 + 47 * removedCount);
  }

  function laptopTurn() {
    var token = runToken;
    locked = true;
    choice = null;
    statusEl.textContent = 'Laptop’s turn…';
    render();

    later(function () {
      if (token !== runToken || ended) return;
      var move = Logic.computeComputerMove(piles);
      var startIdx = piles[move.row] - move.take;
      animateRemoval(move.row, startIdx, function () {
        appendLog('Laptop took ' + move.take + ' from row ' + ROW_NAMES[move.row] + ' → [' + piles.join(', ') + ']');
        statusEl.textContent = 'Laptop took ' + move.take + ' from row ' + ROW_NAMES[move.row] + '. Your turn.';
        if (!finishIfOver('Laptop wins.')) {
          render();
        }
      });
    }, 570);
  }

  function startNewGame(laptopStarts) {
    cancelTimers();
    piles = Logic.INITIAL_PILES.slice();
    choice = null;
    ended = false;
    locked = false;
    computerFirst = Boolean(laptopStarts);
    bannerEl.hidden = true;
    logEl.innerHTML = '<p>Rows start at 3, 5 and 7. Take the final stone to win.</p>';

    if (computerFirst) {
      statusEl.textContent = 'Laptop starts…';
      render();
      laptopTurn();
    } else {
      statusEl.textContent = 'Your turn';
      render();
    }
  }

  plankEl.addEventListener('click', function (e) {
    if (locked || ended) return;
    var btn = e.target.closest('button[data-act]');
    if (!btn || btn.disabled) return;
    var parts = btn.getAttribute('data-act').split('-').map(Number);
    Shell.sound('tile');
    choice = parts;
    render();
  });

  takeBtn.addEventListener('click', function () {
    if (locked || ended || !choice) return;
    var rowIdx = choice[0];
    var startIdx = choice[1];
    choice = null;
    animateRemoval(rowIdx, startIdx, function (removedCount) {
      appendLog('You took ' + removedCount + ' from row ' + ROW_NAMES[rowIdx] + ' → [' + piles.join(', ') + ']');
      render();
      if (!finishIfOver('You win!')) {
        laptopTurn();
      }
    });
  });

  humanBtn.addEventListener('click', function () {
    Shell.sound('switch', 0.85);
    startNewGame(false);
  });
  laptopBtn.addEventListener('click', function () {
    Shell.sound('switch', 0.85);
    startNewGame(true);
  });
  resetBtn.addEventListener('click', function () {
    Shell.stopSound();
    Shell.sound('tile');
    startNewGame(computerFirst);
  });
  openSecretBtn.addEventListener('click', function () {
    secret.open();
  });

  window.addEventListener('pagehide', cancelTimers);
  startNewGame(false);
})();
