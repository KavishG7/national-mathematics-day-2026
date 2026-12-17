/* ==========================================================================
   Cube Root · Pure Game Logic
   No DOM dependencies. Works in browsers and Node.js.
   ========================================================================== */

(function (global) {
  'use strict';

  var MIN_ROOT = 11;
  var MAX_ROOT = 99;

  function validateRoot(root) {
    if (typeof root !== 'number' || !Number.isInteger(root) || root < MIN_ROOT || root > MAX_ROOT) {
      throw new RangeError('Root must be an integer between 11 and 99.');
    }
    return root;
  }

  function createChallenge(rng) {
    var rand = typeof rng === 'function' ? rng : Math.random;
    var root = MIN_ROOT + Math.floor(rand() * (MAX_ROOT - MIN_ROOT + 1));
    var cube = root * root * root;
    return {
      root: root,
      cube: cube,
      tens: Math.floor(root / 10),
      ones: root % 10,
      thousandsPart: Math.floor(cube / 1000),
      lastDigit: cube % 10
    };
  }

  function checkGuess(root, rawGuess) {
    validateRoot(root);
    if (typeof rawGuess !== 'string' && typeof rawGuess !== 'number') {
      throw new TypeError('Guess must be a number or numeric string.');
    }
    var trimmed = String(rawGuess).trim();
    if (!/^\d+$/.test(trimmed)) {
      throw new RangeError('Enter a whole number between 11 and 99.');
    }
    var guess = Number(trimmed);
    return {
      guess: guess,
      correct: guess === root,
      root: root,
      cube: root * root * root
    };
  }

  var api = {
    MIN_ROOT: MIN_ROOT,
    MAX_ROOT: MAX_ROOT,
    validateRoot: validateRoot,
    createChallenge: createChallenge,
    checkGuess: checkGuess
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  global.CubeRootLogic = api;
})(typeof window !== 'undefined' ? window : globalThis);
