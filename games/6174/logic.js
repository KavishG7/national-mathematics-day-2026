/* ==========================================================================
   6174 (Kaprekar's Constant) · Pure Game Logic
   No DOM dependencies. Works in browsers and Node.js.
   ========================================================================== */

(function (global) {
  'use strict';

  var KAPREKAR_TARGET = '6174';

  function validateFourDigits(raw) {
    if (typeof raw !== 'string') {
      throw new TypeError('Input must be a 4-digit string.');
    }
    var trimmed = raw.trim();
    if (!/^\d{4}$/.test(trimmed)) {
      throw new RangeError('Enter exactly 4 digits (e.g. 3524 or 0019).');
    }
    if (new Set(trimmed.split('')).size < 2) {
      throw new RangeError('Use at least two different digits (not 1111, 2222, etc.).');
    }
    return trimmed;
  }

  function kaprekarRoutine(raw) {
    var current = validateFourDigits(raw);
    var steps = [];
    var guard = 0;

    while (guard < 10) {
      guard++;
      var asc = current.split('').sort().join('');
      var desc = asc.split('').reverse().join('');
      var diff = Number(desc) - Number(asc);
      var next = String(diff).padStart(4, '0');
      steps.push({
        stepNumber: guard,
        input: current,
        desc: desc,
        asc: asc,
        result: next
      });
      current = next;
      if (current === KAPREKAR_TARGET) break;
    }

    return {
      start: steps[0].input,
      steps: steps,
      stepCount: steps.length,
      reached: current === KAPREKAR_TARGET
    };
  }

  var api = {
    KAPREKAR_TARGET: KAPREKAR_TARGET,
    validateFourDigits: validateFourDigits,
    kaprekarRoutine: kaprekarRoutine
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  global.KaprekarLogic = api;
})(typeof window !== 'undefined' ? window : globalThis);
