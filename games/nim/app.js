(function () {
  'use strict';

  var Logic = window.NimLogic;
  var Shell = window.QED_PAGE_SHELL;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var ROW_NAMES = ['A', 'B', 'C'];

  var plankEl = document.getElementById('nim-plank');
  var statusEl = document.getElementById('nim-status');
  var rowInfoEl = document.getElementById('nim-row-info');
  var humanBtn = document.getElementById('start-human-btn');
  var laptopBtn = document.getElementById('start-laptop-btn');
  var logEl = document.getElementById('nim-log');
  var resetBtn = document.getElementById('reset');
  var bannerEl = document.getElementById('nim-banner');
  var bannerTitleEl = document.getElementById('nim-banner-title');

  var RULE_HTML =
    '<p><strong>Binary Nim-Sum (XOR):</strong> Write each row count in binary: <code>3 = 011₂</code>, <code>5 = 101₂</code>, <code>7 = 111₂</code>. Combining them with bitwise XOR gives <code>001 ≠ 0</code> because the 1s column is odd.</p>' +
    '<p><strong>Winning Strategy:</strong> Moving first, take <strong>exactly 1 stone</strong> from any row to leave every binary column even (<code>XOR = 000</code>). From zero XOR, any move your opponent makes breaks at least one column, letting you restore zero XOR until you take the last stone.</p>' +
    '<p><strong>Why it works.</strong> If the total XOR X is nonzero, choose a pile p with the highest set bit of X. Replacing p by <code>p XOR X</code> makes it smaller and cancels X. From zero, changing one pile must disturb at least one bit. The game is finite, and the empty board has XOR zero.</p>' +
    '<p><strong>Moving second:</strong> The laptop takes 1 stone on its opening move and can force a win against every reply.</p>';

  var secret = Shell.createSecretController({
    gameId: '03',
    buttonId: 'nim-open-secret',
    bannerId: 'nim-banner',
    ruleHtml: RULE_HTML,
    onReset: function () { startNewGame(false); }
  });

  var lessonMove = null, turn = 0;
  var piles = Logic.INITIAL_PILES.slice();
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
    plankEl.innerHTML = piles.map(function (count, i) {
      var stonesHtml = '';
      for (var j = 0; j < count; j++) {
        var takeNum = count - j;
        stonesHtml +=
          '<button type="button" class="stone" ' +
          'data-act="' + i + '-' + j + '" ' +
          'aria-label="Take ' + takeNum + ' from row ' + ROW_NAMES[i] + '" ' +
          (locked || ended ? 'disabled' : '') + '></button>';
      }
      if (count === 0) {
        stonesHtml = '<span style="font:13px var(--digits);color:#5d361d;opacity:.7;">Empty</span>';
      }
      return '<div class="stones"><b>' + ROW_NAMES[i] + '</b>' + stonesHtml + '</div>';
    }).join('');

    rowInfoEl.textContent = piles.join('   ·   ');
    humanBtn.setAttribute('aria-pressed', String(!computerFirst));
    laptopBtn.setAttribute('aria-pressed', String(computerFirst));
  }

  function clearPreview() {
    plankEl.querySelectorAll('.picked').forEach(function (b) {
      b.classList.remove('picked');
    });
    rowInfoEl.textContent = piles.join('   ·   ');
  }

  function preview(btn) {
    if (!btn || locked || ended || btn.disabled) return;
    clearPreview();
    var pos = btn.dataset.act.split('-').map(Number);
    var count = piles[pos[0]] - pos[1];
    for (var stone = btn; stone; stone = stone.nextElementSibling) {
      stone.classList.add('picked');
    }
    rowInfoEl.textContent = 'Row ' + ROW_NAMES[pos[0]] + ' · Take ' + count;
  }

  function finishIfOver(who) {
    if (!Logic.isGameOver(piles)) return false;
    ended = true;
    locked = false;
    statusEl.textContent = who;
    Shell.sound(who === 'You win!' ? 'success' : 'retry');
    bannerTitleEl.textContent = who;
    bannerEl.hidden = false;
    secret.unlock(lessonMove);
    render();
    return true;
  }

  function animateRemoval(rowIdx, startIdx, onComplete) {
    var token = runToken;
    locked = true;
    clearPreview();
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

  function laptopTurn(keyboardRow) {
    var token = runToken;
    locked = true;
    statusEl.textContent = 'Laptop’s turn…';
    render();

    // Leave input locked for the reply even when animations are disabled.
    timers.push(setTimeout(function () {
      if (token !== runToken || ended) return;
      var move = Logic.computeComputerMove(piles);
      if (lessonMove && lessonMove.turn === turn) lessonMove.reply = move;
      var startIdx = piles[move.row] - move.take;
      animateRemoval(move.row, startIdx, function () {
        appendLog('Laptop took ' + move.take + ' from row ' + ROW_NAMES[move.row] + ' → [' + piles.join(', ') + ']');
        statusEl.textContent = 'Laptop took ' + move.take + ' from row ' + ROW_NAMES[move.row] + '. Your turn.';
        if (!finishIfOver('Laptop wins.')) {
          render();
          if (keyboardRow !== undefined && document.activeElement === document.body) {
            var sameRow = plankEl.children[keyboardRow].querySelectorAll('.stone');
            var next = sameRow[sameRow.length - 1] || plankEl.querySelector('.stone');
            if (next) next.focus({ preventScroll: true });
          }
        }
      });
    }, reduce.matches ? 350 : 570));
  }

  function startNewGame(laptopStarts) {
    cancelTimers();
    secret.lock();
    piles = Logic.INITIAL_PILES.slice();
    ended = false;
    locked = false;
    lessonMove = null;
    turn = 0;
    computerFirst = Boolean(laptopStarts);
    bannerEl.hidden = true;
    logEl.innerHTML = '<p>To take just one, choose the rightmost stone.</p>';

    if (computerFirst) {
      statusEl.textContent = 'Laptop starts…';
      render();
      laptopTurn();
    } else {
      statusEl.textContent = 'Your turn';
      render();
    }
  }

  // Previews never mutate the piles. A native click covers mouse, touch and keyboard.
  plankEl.addEventListener('pointerover', function (e) {
    if (e.pointerType !== 'touch') preview(e.target.closest('.stone'));
  });
  plankEl.addEventListener('pointerdown', function (e) {
    if (e.pointerType === 'touch') preview(e.target.closest('.stone'));
  });
  plankEl.addEventListener('pointerout', function (e) {
    if (e.target.closest('.stone')) clearPreview();
  });
  plankEl.addEventListener('pointercancel', clearPreview);
  plankEl.addEventListener('focusin', function (e) {
    if (e.target.matches('.stone:focus-visible')) preview(e.target);
  });
  plankEl.addEventListener('focusout', clearPreview);
  plankEl.addEventListener('keydown', function (e) {
    if (e.repeat && (e.key === 'Enter' || e.key === ' ')) e.preventDefault();
  });

  plankEl.addEventListener('click', function (e) {
    if (locked || ended) return;
    var btn = e.target.closest('button[data-act]');
    if (!btn || btn.disabled) return;
    var parts = btn.getAttribute('data-act').split('-').map(Number);
    var rowIdx = parts[0];
    var startIdx = parts[1];
    // Prefer the first missed winning move. A zero position admits no winning reply.
    var take = piles[rowIdx] - startIdx;
    var after = Logic.applyMove(piles, rowIdx, take);
    var x = Logic.nimSum(piles), y = Logic.nimSum(after);
    turn++;
    if (!lessonMove || (x && y && !lessonMove.missed)) {
      lessonMove = { turn:turn, before:piles.slice(), after:after, x:x, y:y, row:rowIdx, take:take,
        missed:!!(x && y), alternative:x && y ? Logic.computeComputerMove(piles) : null };
    }
    var fromKeyboard = e.detail === 0;
    animateRemoval(rowIdx, startIdx, function (removedCount) {
      appendLog('You took ' + removedCount + ' from row ' + ROW_NAMES[rowIdx] + ' → [' + piles.join(', ') + ']');
      if (!finishIfOver('You win!')) {
        laptopTurn(fromKeyboard ? rowIdx : undefined);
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

  window.addEventListener('pagehide', cancelTimers);
  startNewGame(false);
})();
