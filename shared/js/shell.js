/* ==========================================================================
   National Mathematics Day 2026 · Shared Header, Banner & Footer Builder
   ========================================================================== */

(function (global) {
  'use strict';

  function resolvePath(rootPath, relPath) {
    var base = (rootPath || '.').replace(/\/+$/, '');
    return base + '/' + relPath.replace(/^\/+/, '');
  }

  /**
   * Render the shared SESTECH header, National Mathematics Day 2026 banner,
   * and Ramanujan footer into placeholder elements on the page.
   *
   * Options:
   * - rootPath: relative path from current HTML page to repo root (e.g. "." or "../..")
   * - ramanujanHref: optional override link to the National Mathematics Day page
   * - isRamanujanPage: true when rendering on the National Mathematics Day page itself
   * - isHubPage: true when rendering on the root games hub page
   * - isQrPage: true when rendering on the printable QR codes page
   */
  function mountShell(options) {
    var opts = options || {};
    var root = opts.rootPath || '..';
    var logoSrc = resolvePath(root, 'shared/assets/sestech-logo.jpg');
    var homeHref = resolvePath(root, 'index.html');
    var qrHref = resolvePath(root, 'qr-codes.html');
    var ramanujanHref = opts.ramanujanHref || resolvePath(root, 'shared/national-mathematics-day.html');
    var onRamanujanPage = Boolean(
      opts.isRamanujanPage ||
      (typeof window !== 'undefined' && /national-mathematics-day\.html$/i.test(window.location.pathname || ''))
    );

    var headerNavLinks = [];
    if (opts.isHubPage) {
      headerNavLinks.push('<a class="nav-link" href="' + qrHref + '">QR Codes</a>');
      headerNavLinks.push('<a class="nav-link" href="' + ramanujanHref + '">About 22 Dec · Ramanujan</a>');
    } else if (opts.isQrPage) {
      headerNavLinks.push('<a class="nav-link" href="' + homeHref + '">&larr; All Games</a>');
      headerNavLinks.push('<a class="nav-link" href="' + ramanujanHref + '">About 22 Dec · Ramanujan</a>');
    } else if (onRamanujanPage) {
      if (typeof window !== 'undefined' && window.history && window.history.length > 1) {
        headerNavLinks.push('<button type="button" class="nav-link" id="shell-back-btn" style="cursor: pointer;">&larr; Back to game</button>');
      }
      headerNavLinks.push('<a class="nav-link" href="' + homeHref + '">All Games</a>');
    } else {
      headerNavLinks.push('<a class="nav-link" href="' + homeHref + '">&larr; All Games</a>');
      headerNavLinks.push('<a class="nav-link" href="' + ramanujanHref + '">About 22 Dec · Ramanujan</a>');
    }
    var headerNavHtml = headerNavLinks.join('');

    var headerHost = document.getElementById('site-header-host');
    if (headerHost) {
      headerHost.innerHTML =
        '<header class="site-header">' +
          '<div class="container site-header__inner">' +
            '<a class="site-brand" href="' + homeHref + '">' +
              '<div class="site-brand__logo-wrap">' +
                '<img class="site-brand__logo" src="' + logoSrc + '" alt="SESTECH, Gujarat University logo">' +
              '</div>' +
              '<div class="site-brand__text">' +
                '<span class="site-brand__dept">School of Emerging Science and Technology</span>' +
                '<span class="site-brand__univ">Gujarat University</span>' +
              '</div>' +
            '</a>' +
            (headerNavHtml
              ? '<nav class="site-header__nav" aria-label="Stall navigation">' + headerNavHtml + '</nav>'
              : '') +
          '</div>' +
        '</header>' +
        '<div class="event-banner" role="region" aria-label="Event Banner">' +
          '<div class="container event-banner__inner">' +
            '<div class="event-banner__title">' +
              '<span class="event-banner__dot" aria-hidden="true"></span>' +
              '<span>National Mathematics Day 2026</span>' +
            '</div>' +
            '<div class="event-banner__meta">' +
              '<span class="mono">22 December 2026</span>' +
            '</div>' +
          '</div>' +
        '</div>';

      var backBtn = document.getElementById('shell-back-btn');
      if (backBtn) {
        backBtn.addEventListener('click', function () {
          window.history.back();
        });
      }
    }

    var footerHost = document.getElementById('site-footer-host');
    if (footerHost) {
      footerHost.innerHTML =
        '<footer class="site-footer">' +
          '<div class="container site-footer__inner">' +
            '<p class="site-footer__text">SESTECH, Gujarat University · National Mathematics Day 2026 · Celebrating Srinivasa Ramanujan</p>' +
            (onRamanujanPage ? '' : '<a class="site-footer__link" href="' + ramanujanHref + '">National Mathematics Day 2026</a>') +
          '</div>' +
        '</footer>';
    }
  }

  global.MathsDayShell = {
    mountShell: mountShell
  };
})(typeof window !== 'undefined' ? window : globalThis);
