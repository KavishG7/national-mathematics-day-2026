/* ==========================================================================
   National Mathematics Day 2026 · Shared QR Rendering Helpers
   Uses standalone shared/js/qrcode.js (zero external requests).
   ========================================================================== */

(function (global) {
  'use strict';

  function normalizeBaseUrl(raw) {
    var trimmed = String(raw || '').trim();
    if (!trimmed) {
      return '';
    }
    // Strip trailing index.html or qr-codes.html if user pasted full page URL
    trimmed = trimmed.replace(/\/(index|qr-codes)\.html$/i, '/');
    if (!/\/$/.test(trimmed)) {
      trimmed += '/';
    }
    return trimmed;
  }

  function detectCurrentBaseUrl() {
    if (typeof window === 'undefined' || !window.location) {
      return '';
    }
    var loc = window.location;
    if (loc.protocol === 'file:') {
      return '';
    }
    var pathname = loc.pathname || '/';
    var dir = pathname.replace(/\/[^/]*$/, '/');
    return loc.origin + dir;
  }

  function makeQrMatrix(text) {
    var qr = global.qrcode(0, 'M');
    qr.addData(text);
    qr.make();
    return qr;
  }

  function buildQrSvgString(text, options) {
    var opts = options || {};
    var margin = typeof opts.margin === 'number' ? opts.margin : 4;
    var qr = makeQrMatrix(text);
    var count = qr.getModuleCount();
    var total = count + margin * 2;
    var rects = [];

    for (var r = 0; r < count; r += 1) {
      for (var c = 0; c < count; c += 1) {
        if (qr.isDark(r, c)) {
          rects.push('<rect x="' + (c + margin) + '" y="' + (r + margin) + '" width="1" height="1"/>');
        }
      }
    }

    return (
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + total + ' ' + total + '" ' +
      'shape-rendering="crispEdges" role="img" aria-label="QR code for ' + escapeHtml(text) + '">' +
      '<rect width="' + total + '" height="' + total + '" fill="#ffffff"/>' +
      '<g fill="#111111">' + rects.join('') + '</g>' +
      '</svg>'
    );
  }

  function renderQrToCanvas(text, sizePx) {
    var px = sizePx || 512;
    var qr = makeQrMatrix(text);
    var count = qr.getModuleCount();
    var margin = 4;
    var totalModules = count + margin * 2;
    var scale = Math.max(4, Math.floor(px / totalModules));
    var actualSize = totalModules * scale;

    var canvas = document.createElement('canvas');
    canvas.width = actualSize;
    canvas.height = actualSize;
    var ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, actualSize, actualSize);
    ctx.fillStyle = '#111111';

    for (var r = 0; r < count; r += 1) {
      for (var c = 0; c < count; c += 1) {
        if (qr.isDark(r, c)) {
          ctx.fillRect((c + margin) * scale, (r + margin) * scale, scale, scale);
        }
      }
    }
    return canvas;
  }

  function downloadBlob(blob, filename) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 1000);
  }

  function downloadQrSvg(text, filename) {
    var svg = buildQrSvgString(text);
    downloadBlob(new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }), filename);
  }

  function downloadQrPng(text, filename, sizePx) {
    var canvas = renderQrToCanvas(text, sizePx || 600);
    canvas.toBlob(function (blob) {
      if (blob) {
        downloadBlob(blob, filename);
      }
    }, 'image/png');
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  global.MathsDayQr = {
    normalizeBaseUrl: normalizeBaseUrl,
    detectCurrentBaseUrl: detectCurrentBaseUrl,
    buildQrSvgString: buildQrSvgString,
    downloadQrSvg: downloadQrSvg,
    downloadQrPng: downloadQrPng,
    escapeHtml: escapeHtml
  };
})(typeof window !== 'undefined' ? window : globalThis);
