/* ==========================================================================
   Birthday Magic Square (Ramanujan 4×4 Formula) · Pure Game Logic
   No DOM dependencies. Works in browsers and Node.js.
   ========================================================================== */

(function (global) {
  'use strict';

  function parseIsoDate(raw) {
    if (typeof raw !== 'string' || raw.trim() === '') {
      throw new RangeError('Choose a valid date.');
    }
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(raw.trim());
    if (!m) {
      throw new RangeError('Date must be in YYYY-MM-DD format.');
    }
    var year = Number(m[1]);
    var month = Number(m[2]);
    var day = Number(m[3]);
    if (month < 1 || month > 12 || day < 1 || day > 31) {
      throw new RangeError('Month or day is out of range.');
    }
    var probe = new Date(Date.UTC(year, month - 1, day));
    if (
      probe.getUTCFullYear() !== year ||
      probe.getUTCMonth() + 1 !== month ||
      probe.getUTCDate() !== day
    ) {
      throw new RangeError('Calendar date does not exist.');
    }
    return { year: year, month: month, day: day };
  }

  function buildMagicSquare(rawDate) {
    var parts = parseIsoDate(rawDate);
    var a = parts.day;
    var b = parts.month;
    var c = Math.floor(parts.year / 100);
    var d = parts.year % 100;

    var cells = [
      a,     b,     c,     d,
      d + 1, c - 1, b - 3, a + 3,
      b - 2, a + 2, d + 2, c - 2,
      c + 1, d - 1, a + 1, b - 1
    ];

    var grid = [
      cells.slice(0, 4),
      cells.slice(4, 8),
      cells.slice(8, 12),
      cells.slice(12, 16)
    ];

    return {
      a: a,
      b: b,
      c: c,
      d: d,
      magicSum: a + b + c + d,
      cells: cells,
      grid: grid
    };
  }

  var api = {
    parseIsoDate: parseIsoDate,
    buildMagicSquare: buildMagicSquare
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  global.BirthdaySquareLogic = api;
})(typeof window !== 'undefined' ? window : globalThis);
