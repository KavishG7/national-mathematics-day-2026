/* ==========================================================================
   National Mathematics Day 2026 · Shared Tab & Secret Gate Controller
   Manages Play / Learn the Secret tabs, two-step unlock ("Are you sure?"),
   and Hide secret & reset.
   ========================================================================== */

(function (global) {
  'use strict';

  /**
   * Initialize Play / Learn the secret tabs and lockable secret panel.
   *
   * Required DOM IDs inside the game page:
   * - tab-play, tab-secret
   * - panel-play, panel-secret
   * - secret-locked, secret-confirm, secret-unlocked
   * - reveal-secret-btn, confirm-secret-btn, cancel-secret-btn, hide-secret-reset-btn
   */
  function initSecretGate(options) {
    var opts = options || {};
    var tabPlay = document.getElementById('tab-play');
    var tabSecret = document.getElementById('tab-secret');
    var panelPlay = document.getElementById('panel-play');
    var panelSecret = document.getElementById('panel-secret');

    var viewLocked = document.getElementById('secret-locked');
    var viewConfirm = document.getElementById('secret-confirm');
    var viewUnlocked = document.getElementById('secret-unlocked');

    var revealBtn = document.getElementById('reveal-secret-btn');
    var confirmBtn = document.getElementById('confirm-secret-btn');
    var cancelBtn = document.getElementById('cancel-secret-btn');
    var hideResetBtn = document.getElementById('hide-secret-reset-btn');

    var isUnlocked = false;

    function switchTab(target) {
      var showPlay = target === 'play';
      tabPlay.setAttribute('aria-selected', showPlay ? 'true' : 'false');
      tabSecret.setAttribute('aria-selected', showPlay ? 'false' : 'true');
      panelPlay.hidden = !showPlay;
      panelSecret.hidden = showPlay;

      if (!showPlay && !isUnlocked) {
        showLockState('locked');
      }
      if (typeof opts.onTabChange === 'function') {
        opts.onTabChange(target, isUnlocked);
      }
    }

    function showLockState(state) {
      isUnlocked = state === 'unlocked';
      viewLocked.hidden = state !== 'locked';
      viewConfirm.hidden = state !== 'confirm';
      viewUnlocked.hidden = state !== 'unlocked';
      tabSecret.dataset.unlocked = isUnlocked ? 'true' : 'false';
      var lockLabel = document.getElementById('secret-tab-icon');
      if (lockLabel) {
        lockLabel.textContent = isUnlocked ? '🔓' : '🔒';
      }
    }

    tabPlay.addEventListener('click', function () {
      switchTab('play');
    });

    tabSecret.addEventListener('click', function () {
      switchTab('secret');
    });

    revealBtn.addEventListener('click', function () {
      showLockState('confirm');
      if (global.MathsDayAnimate) {
        global.MathsDayAnimate.popIn(viewConfirm);
      }
    });

    cancelBtn.addEventListener('click', function () {
      showLockState('locked');
      switchTab('play');
    });

    confirmBtn.addEventListener('click', function () {
      showLockState('unlocked');
      if (global.MathsDayAnimate) {
        global.MathsDayAnimate.popIn(viewUnlocked);
      }
      if (typeof opts.onUnlock === 'function') {
        opts.onUnlock();
      }
    });

    hideResetBtn.addEventListener('click', function () {
      showLockState('locked');
      switchTab('play');
      if (typeof opts.onReset === 'function') {
        opts.onReset();
      }
    });

    showLockState('locked');
    switchTab('play');

    return {
      switchTab: switchTab,
      lockAndReset: function () {
        showLockState('locked');
        switchTab('play');
        if (typeof opts.onReset === 'function') {
          opts.onReset();
        }
      },
      isUnlocked: function () {
        return isUnlocked;
      }
    };
  }

  global.MathsDaySecretGate = {
    init: initSecretGate
  };
})(typeof window !== 'undefined' ? window : globalThis);
