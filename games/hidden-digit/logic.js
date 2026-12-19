/* ==========================================================================
   Hidden Digit (Casting Out Nines) · Pure Game Logic
   No DOM dependencies. Works in browsers and Node.js.
   ========================================================================== */

(function (global) {
  'use strict';

  function parseRemainingDigits(raw) {
    if (typeof raw !== 'string') {
      throw new TypeError('Digits must be provided as a string.');
    }
    var cleaned = raw.replace(/[\s,]/g, '');
    if (!/^\d+$/.test(cleaned)) {
      throw new RangeError('Type at least one remaining digit (0–9 only). If your subtraction gave a single digit like 9, pick another rearrangement.');
    }
    return cleaned;
  }

  function findHiddenDigit(raw) {
    var cleaned = parseRemainingDigits(raw);
    var sum = 0;
    for (var i = 0; i < cleaned.length; i++) {
      sum += Number(cleaned[i]);
    }
    var remainder = sum % 9;
    var hidden = remainder === 0 ? 9 : 9 - remainder;
    return {
      digits: cleaned,
      digitSum: sum,
      remainderMod9: remainder,
      hiddenDigit: hidden,
      nextMultipleOf9: sum + hidden
    };
  }

  var api = {
    parseRemainingDigits: parseRemainingDigits,
    findHiddenDigit: findHiddenDigit
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  global.HiddenDigitLogic = api;
})(typeof window !== 'undefined' ? window : globalThis);
