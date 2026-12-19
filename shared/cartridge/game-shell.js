// Shared Cartridge V3 shell for production game pages, QR directory & Ramanujan page.
// Uses real MathsDayQr generation (preserving exact canonical URLs) and QEDMotion transitions.
(function (global) {
  'use strict';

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
        // When invoked from /games/<slug>/, strip that suffix so we get repo root base URL.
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

    // Mount header before audio.js reads #sound!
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
      panelTitle.textContent = title;
      panelBody.innerHTML = html;
      if (!panel.open) {
        panel.showModal();
      }
    }

    function closeDialog() {
      if (panel.open) {
        panel.close();
      }
    }

    if (panel) {
      panel.addEventListener('close', function () {
        if (panel.open) return;
        closeProof();
        panelBody.replaceChildren();
        if (activeOnClose) {
          var fn = activeOnClose;
          activeOnClose = null;
          fn();
        }
      });
    }

    // Wire Sound studio once QEDSound is ready
    function wireAudio() {
      var mixer = document.getElementById('mixer');
      if (mixer && global.QEDSound) {
        mixer.onclick = function () {
          global.QEDSound.settings(openDialog);
        };
      }
    }

    // Wire All Games drawer with search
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
            return (g.title + ' ' + g.topic + ' ' + g.fullTopic + ' ' + g.id + ' ' + g.slug).toLowerCase().indexOf(q) !== -1;
          });
          results.innerHTML = matches.map(function (g) {
            var href = resolveRoot(root, g.route);
            var cover = resolveRoot(root, g.cover);
            return (
              '<a data-game-id="' + g.id + '" href="' + href + '">' +
                '<img src="' + cover + '" alt="">' +
                '<span>' + esc(g.id + ' · ' + g.title) + '<small>' + esc(g.fullTopic || g.topic) + '</small></span>' +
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

    // Wire QR modal using real MathsDayQr generation & canonical paths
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

    // Back links & cartridge arrival/ejection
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

    function openProof(title, trustedRuleHtml, id, extraHtml) {
      var idx = Number(id || gameId || 1) - 1;
      var reduce = global.matchMedia('(prefers-reduced-motion: reduce)').matches;
      openDialog(title, trustedRuleHtml);
      if (global.QEDProof) {
        stopProof = global.QEDProof(panelBody, idx, reduce);
      }
      if (extraHtml) {
        panelBody.insertAdjacentHTML('beforeend', extraHtml);
      }
    }

    // Creates a production Learn the Secret controller bound to #learn
    // Preserves the two-step unlock gate ("Are you sure?") + animated 3-stage QEDProof.
    function createSecretController(config) {
      var cfg = config || {};
      var learnBtn = document.getElementById('learn');
      var unlocked = false;
      var title = activeItem ? activeItem.title : (cfg.title || 'Learn the secret');
      var id = activeItem ? activeItem.id : cfg.gameId;

      function updateBtn() {
        if (!learnBtn) return;
        learnBtn.disabled = !unlocked && !cfg.alwaysAvailable;
        learnBtn.classList.toggle('unlocked-pill', unlocked);
        learnBtn.textContent = unlocked ? '🔓 Learn the secret' : (cfg.alwaysAvailable ? '🔒 Learn the secret' : 'Learn the secret');
      }

      function showLockedPrompt() {
        openDialog(
          'Unlock the secret?',
          '<p>Are you sure you want to uncover the mathematics behind <strong>' + esc(title) + '</strong>?</p>' +
          '<p>Try finishing the challenge first so you can experience the surprise!</p>' +
          '<div class="secret-actions">' +
            '<button type="button" class="key primary" id="confirmRevealSecret">Yes, reveal the maths</button>' +
            '<button type="button" class="key" id="cancelRevealSecret">Keep playing</button>' +
          '</div>'
        );
        document.getElementById('confirmRevealSecret').onclick = function () {
          unlocked = true;
          updateBtn();
          if (global.QEDSound) global.QEDSound.play('unlock', 0.8);
          showProofDialog();
        };
        document.getElementById('cancelRevealSecret').onclick = closeDialog;
      }

      function showProofDialog() {
        var extra =
          '<div class="proof-extra-actions">' +
            '<button type="button" class="key" id="hideSecretResetBtn">Hide secret &amp; reset game</button>' +
            '<a class="key" href="' + nmdHref + '">About Ramanujan →</a>' +
          '</div>';
        openProof(title, cfg.ruleHtml || '', id, extra);
        var resetBtn = document.getElementById('hideSecretResetBtn');
        if (resetBtn) {
          resetBtn.onclick = function () {
            closeDialog();
            lock();
            if (typeof cfg.onReset === 'function') cfg.onReset();
          };
        }
      }

      function unlock() {
        if (unlocked) return;
        unlocked = true;
        updateBtn();
        if (typeof cfg.onUnlock === 'function') cfg.onUnlock();
      }

      function lock() {
        unlocked = false;
        updateBtn();
        closeProof();
      }

      if (learnBtn) {
        learnBtn.addEventListener('click', function () {
          if (unlocked) {
            showProofDialog();
          } else if (cfg.alwaysAvailable) {
            showLockedPrompt();
          }
        });
      }

      updateBtn();

      return {
        unlock: unlock,
        lock: lock,
        open: function () {
          if (unlocked) showProofDialog();
          else showLockedPrompt();
        },
        close: function () {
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
