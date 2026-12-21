// Shared Cartridge V3 shell for production game pages, QR directory & Ramanujan page.
// Uses real MathsDayQr generation (preserving exact canonical URLs) and QEDMotion transitions.
(function (global) {
  'use strict';

  var PADLOCK_SVG =
    '<svg class="secret-lock-svg" viewBox="0 0 20 20" aria-hidden="true">' +
      '<path class="lock-shackle" d="M6 9V6.5a4 4 0 0 1 8 0V9"/>' +
      '<rect x="4" y="9" width="12" height="8.5" rx="2"/>' +
      '<circle cx="10" cy="13.2" r="1" fill="currentColor" stroke="none"/>' +
    '</svg>';

  function esc(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function resolveRoot(rootPath, rel) {
    return (rootPath || '.').replace(/\/+$/, '') + '/' + String(rel || '').replace(/^\/+/, '');
  }

  function getBaseUrl() {
    if (global.MathsDayQr && typeof global.MathsDayQr.detectCurrentBaseUrl === 'function') {
      var detected = global.MathsDayQr.detectCurrentBaseUrl();
      if (detected) {
        return detected.replace(/\/games\/[^/]+\/$/i, '/').replace(/\/shared\/$/i, '/');
      }
    }
    return global.QED_GITHUB_PAGES_URL || 'https://kavishg7.github.io/national-mathematics-day-2026/';
  }

  function mount(options) {
    var opts = options || {};
    var root = opts.rootPath || '../..';
    var games = global.QED_CATALOG || [];
    var gameId = opts.gameId || null;
    var activeItem = gameId ? games.find(function (g) { return g.id === gameId; }) : null;
    var homeHref = resolveRoot(root, 'index.html');
    var qrPageHref = resolveRoot(root, 'qr-codes.html');
    var nmdHref = resolveRoot(root, 'shared/national-mathematics-day.html');

    var headerHost = document.getElementById('qed-header-host');
    if (headerHost) {
      headerHost.innerHTML =
        '<header class="top">' +
          '<div class="wrapper bar">' +
            '<a class="brand" data-all-games href="' + homeHref + '" aria-label="Q.E.D Crew · All games">Q.E.D<span></span><small>CREW</small></a>' +
            '<a class="event" href="' + nmdHref + '">National Mathematics Day 2026</a>' +
            '<nav aria-label="Arena">' +
              '<button type="button" id="all" aria-label="All games"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M2 5h16M2 10h16M2 15h16"/></svg><span>Games</span></button>' +
              '<button type="button" id="qr" aria-label="Game QR codes"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M2 2h6v6H2zM12 2h6v6h-6zM2 12h6v6H2zM12 12h2v2h-2zM18 11v4M12 18h6"/></svg><span>QR</span></button>' +
              '<button type="button" id="sound" aria-label="Sound" aria-pressed="false"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M2 7h4l5-4v14l-5-4H2z"/><path class="off" d="m14 8 4 4m0-4-4 4"/><path class="on" d="M14 7q3 3 0 6M17 4q5 6 0 12"/></svg><span>Sound off</span></button>' +
              '<button type="button" id="mixer" title="Sound studio" aria-label="Sound studio"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M2 5h4m4 0h8M2 15h8m4 0h4"/><circle cx="8" cy="5" r="2"/><circle cx="12" cy="15" r="2"/></svg></button>' +
            '</nav>' +
          '</div>' +
        '</header>';
    }

    var dialogHost = document.getElementById('qed-dialog-host');
    if (dialogHost && !document.getElementById('panel')) {
      dialogHost.innerHTML =
        '<dialog id="panel" aria-labelledby="panelTitle">' +
          '<form method="dialog"><button type="submit" aria-label="Close" class="close">×</button></form>' +
          '<h2 id="panelTitle"></h2>' +
          '<div id="panelBody"></div>' +
        '</dialog>';
    }

    var panel = document.getElementById('panel');
    var panelTitle = document.getElementById('panelTitle');
    var panelBody = document.getElementById('panelBody');
    var stopProof = null;
    var activeOnClose = null;

    function closeProof() {
      if (typeof stopProof === 'function') {
        stopProof();
        stopProof = null;
      }
    }

    function openDialog(title, html, onClose) {
      closeProof();
      activeOnClose = typeof onClose === 'function' ? onClose : null;
      delete panel.dataset.qedProof;
      panelTitle.textContent = title;
      panelBody.innerHTML = html;
      if (!panel.open) {
        panel.showModal();
      }
    }

    function closeDialog() {
      if (panel && panel.open) {
        panel.close();
      }
    }

    if (panel) {
      panel.addEventListener('close', function () {
        if (panel.open) return;
        closeProof();
        if (panel.dataset.qedProof) {
          delete panel.dataset.qedProof;
          panelTitle.replaceChildren();
        }
        panelBody.replaceChildren();
        if (activeOnClose) {
          var fn = activeOnClose;
          activeOnClose = null;
          fn();
        }
      });
    }

    function wireAudio() {
      var mixer = document.getElementById('mixer');
      if (mixer && global.QEDSound) {
        mixer.onclick = function () {
          global.QEDSound.settings(openDialog);
        };
      }
    }

    var allBtn = document.getElementById('all');
    if (allBtn) {
      allBtn.addEventListener('click', function () {
        openDialog(
          'All games',
          '<input type="search" id="search" class="search-input" aria-label="Search games" placeholder="Game, topic or number">' +
          '<div id="results" class="search-results"></div>'
        );
        var box = document.getElementById('search');
        var results = document.getElementById('results');
        function render() {
          var q = box.value.trim().toLowerCase();
          var matches = games.filter(function (g) {
            return (g.title + ' ' + g.topic + ' ' + (window.QEDPresenter?.exhibition === false ? g.fullTopic : '') + ' ' + g.id + ' ' + g.slug).toLowerCase().indexOf(q) !== -1;
          });
          results.innerHTML = matches.map(function (g) {
            var href = resolveRoot(root, g.route);
            var cover = resolveRoot(root, g.cover);
            return (
              '<a data-game-id="' + g.id + '" href="' + href + '">' +
                '<img src="' + cover + '" alt="">' +
                '<span>' + esc(g.id + ' · ' + g.title) + '<small>' + esc((window.QEDPresenter?.exhibition === false ? g.fullTopic : '') || g.topic) + '</small></span>' +
              '</a>'
            );
          }).join('') || '<p>No matching games.</p>';
        }
        box.addEventListener('input', render);
        results.addEventListener('click', function (e) {
          var a = e.target.closest('a[data-game-id]');
          if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
          if (global.QEDMotion) {
            var targetId = a.getAttribute('data-game-id');
            var target = games.find(function (g) { return g.id === targetId; });
            if (target) {
              e.preventDefault();
              closeDialog();
              global.QEDMotion.load(target, function () {
                global.QEDMotion.remember('in', target.id);
                location.assign(a.href);
              });
            }
          }
        });
        render();
        box.focus();
      });
    }

    var qrBtn = document.getElementById('qr');
    if (qrBtn) {
      qrBtn.addEventListener('click', function () {
        var initialIdx = activeItem ? games.indexOf(activeItem) : 0;
        if (initialIdx < 0) initialIdx = 0;
        var baseUrl = getBaseUrl();
        var optionsHtml = games.map(function (g, i) {
          return '<option value="' + i + '"' + (i === initialIdx ? ' selected' : '') + '>' + esc(g.id + ' · ' + g.title) + '</option>';
        }).join('');
        openDialog(
          'Scan to play',
          '<label for="pickQR" style="margin-bottom:6px">Choose a game</label>' +
          '<select id="pickQR" aria-label="Choose a game">' + optionsHtml + '</select>' +
          '<div id="qrResult"></div>'
        );
        var picker = document.getElementById('pickQR');
        var resultEl = document.getElementById('qrResult');
        function renderQr() {
          var g = games[Number(picker.value)];
          var url = baseUrl + (g.canonicalPath || ('games/' + g.slug + '/'));
          var publishedUrl = (global.QED_GITHUB_PAGES_URL || baseUrl) + (g.canonicalPath || ('games/' + g.slug + '/'));
          var svg = global.MathsDayQr ? global.MathsDayQr.buildQrSvgString(url) : '';
          resultEl.innerHTML =
            '<div class="qr-box">' + svg + '</div>' +
            '<div class="qr-url">' + esc(url) + '</div>' +
            '<div class="qr-actions">' +
              '<button type="button" class="key primary" id="qrDlPng">Download PNG</button>' +
              '<button type="button" class="key" id="qrDlSvg">Download SVG</button>' +
              '<a class="key" target="_blank" rel="noopener" href="' + esc(publishedUrl) + '">Open live ↗</a>' +
            '</div>' +
            '<a class="qr-dir-link" href="' + qrPageHref + '">View all 9 printable QR codes →</a>';
          document.getElementById('qrDlPng').onclick = function () {
            if (global.MathsDayQr) global.MathsDayQr.downloadQrPng(url, g.id + '-' + g.slug + '-qr.png', 700);
          };
          document.getElementById('qrDlSvg').onclick = function () {
            if (global.MathsDayQr) global.MathsDayQr.downloadQrSvg(url, g.id + '-' + g.slug + '-qr.svg');
          };
        }
        picker.addEventListener('change', renderQr);
        renderQr();
      });
    }

    function wireMotion() {
      if (!global.QEDMotion) return;
      if (activeItem) {
        var cover = new URL(resolveRoot(root, activeItem.cover), document.baseURI).href;
        if (global.QEDMotion.consume('in') === activeItem.id) {
          global.QEDMotion.arrive({
            id: activeItem.id,
            title: activeItem.title,
            topic: activeItem.topic,
            cover: cover
          });
        }
        document.querySelectorAll('a[data-all-games]').forEach(function (link) {
          global.QEDMotion.backLink(link, activeItem.id);
        });
      }
      global.addEventListener('pageshow', function (event) {
        if (event.persisted) global.QEDMotion.clear();
      });
    }

    function permitted() {
      return !!(global.QEDPresenter && global.QEDPresenter.allowed());
    }

    function openProof(title, trustedRuleHtml, id, extraHtml, onClose, round) {
      var idx = Number(id || gameId || 1) - 1;
      var reduce = global.matchMedia('(prefers-reduced-motion: reduce)').matches;
      // No transient insertion of the protected rule into a public dialog.
      openDialog(title, '', onClose);
      panel.scrollTop = 0;
      panel.dataset.qedProof = 'yes';
      if (permitted() && global.QEDPresenter.exhibition) {
        var relock = document.createElement('button');
        relock.type = 'button';
        relock.id = 'qed-proof-lock';
        relock.textContent = 'Lock now';
        relock.onclick = global.QEDPresenter.lock;
        panelTitle.appendChild(relock);
      }
      if (global.QEDProof) {
        stopProof = global.QEDProof(panelBody, idx, reduce, trustedRuleHtml, round);
      }
      if (extraHtml) {
        panelBody.insertAdjacentHTML('beforeend', extraHtml);
      }
    }

    // Completing a game and having presenter access are separate conditions.
    // Completion enables the public lesson. Only the optional reveal checks presenter access.
    // Eligibility (secret.unlock()) is silent and reveals only the static banner/button.
    // Activation (button click/Enter/Space) plays ONE 'unlock' cue, briefly animates
    // the padlock, and opens the 3-step proof dialog directly (no confirmation prompt).
    function createSecretController(config) {
      var cfg = config || {};
      var triggerBtn = cfg.buttonId ? document.getElementById(cfg.buttonId) : null;
      var bannerEl = cfg.bannerId ? document.getElementById(cfg.bannerId) : null;
      var unlocked = false;
      var opening = false;
      var openTimer = null;
      var runToken = 0;
      var title = activeItem ? activeItem.title : (cfg.title || 'Learn the Secret');
      var id = activeItem ? activeItem.id : cfg.gameId;

      if (triggerBtn && !triggerBtn.querySelector('.secret-lock-svg')) {
        triggerBtn.classList.add('secret-trigger-btn');
        triggerBtn.insertAdjacentHTML('afterbegin', PADLOCK_SVG);
      }

      var round = null;
      function reflectAccess() {
        if (triggerBtn) triggerBtn.disabled = !unlocked;
        if (opening && !permitted()) clearPending();
        // Dismiss an existing privileged view on expiry. Never erase a finished round.
        if (panel && panel.open && panel.dataset.qedProof && panel.querySelector('#qed-proof-lock') && !permitted()) {
          closeProof();
          panelBody.replaceChildren();
          closeDialog();
        }
      }
      global.addEventListener('qed:access', reflectAccess);
      reflectAccess();

      function clearPending() {
        runToken++;
        if (openTimer !== null) {
          clearTimeout(openTimer);
          openTimer = null;
        }
        opening = false;
        if (triggerBtn) {
          triggerBtn.classList.remove('is-unlocking');
        }
      }

      function showProofDialog() {
        if (!unlocked) return;
        var extra =
          '<div class="proof-extra-actions">' +
            '<button type="button" class="key" id="hideSecretResetBtn">Hide secret &amp; reset game</button>' +
            '<a class="key" href="' + nmdHref + '">About Ramanujan →</a>' +
          '</div>';
        openProof(title, cfg.ruleHtml || '', id, extra, function () {
          // Restore focus to bottom button after closing proof if still available
          if (unlocked && triggerBtn && !triggerBtn.disabled && triggerBtn.offsetParent !== null) {
            triggerBtn.focus({ preventScroll: true });
          }
        }, typeof round === 'function' ? round() : round);
        var resetBtn = document.getElementById('hideSecretResetBtn');
        if (resetBtn) {
          resetBtn.onclick = function () {
            closeDialog();
            lock();
            if (typeof cfg.onReset === 'function') cfg.onReset();
          };
        }
      }

      function activate() {
        if (!unlocked || opening) return;
        if (panel && panel.open && panelBody.querySelector('.proof')) return;

        opening = true;
        var myToken = ++runToken;
        if (global.QEDSound) {
          global.QEDSound.play('unlock', 0.8);
        }

        var reduce = global.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (reduce || !triggerBtn) {
          opening = false;
          showProofDialog();
          return;
        }

        triggerBtn.classList.remove('is-unlocking');
        void triggerBtn.offsetWidth;
        triggerBtn.classList.add('is-unlocking');

        openTimer = setTimeout(function () {
          openTimer = null;
          if (myToken !== runToken || !unlocked) {
            opening = false;
            return;
          }
          opening = false;
          triggerBtn.classList.remove('is-unlocking');
          showProofDialog();
        }, 290);
      }

      function unlock(completedRound) {
        round = completedRound;
        if (unlocked) return;
        unlocked = true;
        if (bannerEl) bannerEl.hidden = false;
        reflectAccess();
        if (typeof cfg.onUnlock === 'function') cfg.onUnlock();
      }

      function lock() {
        clearPending();
        unlocked = false;
        round = null;
        if (triggerBtn) triggerBtn.disabled = true;
        if (bannerEl) bannerEl.hidden = true;
        if (panel && panel.open && panelBody.querySelector('.proof')) {
          closeDialog();
        } else {
          closeProof();
        }
      }

      if (triggerBtn) {
        triggerBtn.addEventListener('click', activate);
      }

      document.addEventListener('click', function (event) {
        if (opening && event.target.closest('a[href], #qr, #all, #mixer')) {
          clearPending();
        }
      }, true);

      global.addEventListener('pagehide', clearPending);

      return {
        unlock: unlock,
        lock: lock,
        open: activate,
        close: function () {
          clearPending();
          closeProof();
          closeDialog();
        },
        isUnlocked: function () { return unlocked; }
      };
    }

    function initAfterScripts() {
      wireAudio();
      wireMotion();
    }

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', initAfterScripts);
    } else {
      initAfterScripts();
    }

    return {
      openDialog: openDialog,
      closeDialog: closeDialog,
      openProof: openProof,
      closeProof: closeProof,
      createSecretController: createSecretController,
      getActiveItem: function () { return activeItem; },
      sound: function (name, gain, rate) {
        if (global.QEDSound) global.QEDSound.play(name, gain, rate);
      },
      stopSound: function () {
        if (global.QEDSound) global.QEDSound.stop();
      }
    };
  }

  global.QEDShell = {
    mount: mount,
    getBaseUrl: getBaseUrl,
    escapeHtml: esc
  };
})(typeof window !== 'undefined' ? window : globalThis);
