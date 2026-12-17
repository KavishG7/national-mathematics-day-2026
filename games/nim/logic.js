/* ==========================================================================
   Nim (3, 5, 7) · Pure Game Logic
   No DOM dependencies. Works in browsers and Node.js.
   ========================================================================== */

(function (global) {
  'use strict';

  var INITIAL_PILES = [3, 5, 7];

  function validatePiles(piles) {
    if (!Array.isArray(piles) || piles.length !== 3) {
      throw new TypeError('Piles must be an array of 3 row counts.');
    }
    for (var i = 0; i < piles.length; i++) {
      var n = piles[i];
      if (typeof n !== 'number' || !Number.isInteger(n) || n < 0 || n > 7) {
        throw new RangeError('Each pile must be an integer between 0 and 7.');
      }
    }
  }

  function clonePiles(piles) {
    validatePiles(piles);
    return piles.slice();
  }

  function isGameOver(piles) {
    validatePiles(piles);
    return piles[0] === 0 && piles[1] === 0 && piles[2] === 0;
  }

  function nimSum(piles) {
    validatePiles(piles);
    return piles[0] ^ piles[1] ^ piles[2];
  }

  function toBinaryRows(piles) {
    validatePiles(piles);
    return piles.map(function (n) {
      return n.toString(2).padStart(3, '0');
    });
  }

  /**
   * Apply a move taking `take` stones from `rowIndex` (0..2).
   * Returns a new piles array without mutating input.
   */
  function applyMove(piles, rowIndex, take) {
    validatePiles(piles);
    if (typeof rowIndex !== 'number' || !Number.isInteger(rowIndex) || rowIndex < 0 || rowIndex > 2) {
      throw new RangeError('Row index must be 0, 1, or 2.');
    }
    if (typeof take !== 'number' || !Number.isInteger(take) || take < 1) {
      throw new RangeError('Must take at least 1 stone.');
    }
    if (take > piles[rowIndex]) {
      throw new RangeError('Cannot take ' + take + ' stones from row ' + (rowIndex + 1) + ' (only ' + piles[rowIndex] + ' left).');
    }
    var next = piles.slice();
    next[rowIndex] -= take;
    return next;
  }

  /**
   * Compute the laptop's move:
   * - Move to make the XOR of the rows zero when possible.
   * - Otherwise, take 1 from the largest row.
   */
  function computeComputerMove(piles) {
    validatePiles(piles);
    if (isGameOver(piles)) {
      throw new RangeError('Cannot move when no stones remain.');
    }

    var x = nimSum(piles);
    var row = -1;
    var to = 0;

    if (x !== 0) {
      for (var r = 0; r < piles.length; r++) {
        if ((piles[r] ^ x) < piles[r]) {
          row = r;
          to = piles[r] ^ x;
          break;
        }
      }
    } else {
      var maxVal = -1;
      for (var i = 0; i < piles.length; i++) {
        if (piles[i] > maxVal) {
          maxVal = piles[i];
          row = i;
        }
      }
      to = piles[row] - 1;
    }

    var take = piles[row] - to;
    var nextPiles = applyMove(piles, row, take);

    return {
      row: row,
      take: take,
      nextPiles: nextPiles,
      nimSumBefore: x,
      nimSumAfter: nimSum(nextPiles)
    };
  }

  var api = {
    INITIAL_PILES: INITIAL_PILES,
    validatePiles: validatePiles,
    clonePiles: clonePiles,
    isGameOver: isGameOver,
    nimSum: nimSum,
    toBinaryRows: toBinaryRows,
    applyMove: applyMove,
    computeComputerMove: computeComputerMove
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  global.NimLogic = api;
})(typeof window !== 'undefined' ? window : globalThis);
