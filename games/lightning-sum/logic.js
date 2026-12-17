/* ==========================================================================
   Lightning Sum (10-Term Fibonacci Shortcut) · Pure Game Logic
   No DOM dependencies. Works in browsers and Node.js.
   ========================================================================== */

(function (global) {
  'use strict';

  function parseNumberInput(raw, label) {
    if (typeof raw === 'number') {
      if (!Number.isFinite(raw)) throw new RangeError(label + ' must be a finite number.');
      return raw;
    }
    if (typeof raw !== 'string' || raw.trim() === '') {
      throw new RangeError('Enter ' + label.toLowerCase() + '.');
    }
    var n = Number(raw.trim());
    if (!Number.isFinite(n)) {
      throw new RangeError(label + ' must be a valid number.');
    }
    return n;
  }

  function buildLightningSequence(rawA, rawB) {
    var a = parseNumberInput(rawA, 'First number');
    var b = parseNumberInput(rawB, 'Second number');

    var terms = [a, b];
    while (terms.length < 10) {
      terms.push(terms[terms.length - 1] + terms[terms.length - 2]);
    }

    var directSum = terms.reduce(function (acc, val) {
      return acc + val;
    }, 0);

    return {
      terms: terms,
      seventhTerm: terms[6],
      total: 11 * terms[6],
      directSum: directSum
    };
  }

  var api = {
    parseNumberInput: parseNumberInput,
    buildLightningSequence: buildLightningSequence
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  global.LightningSumLogic = api;
})(typeof window !== 'undefined' ? window : globalThis);
