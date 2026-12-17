/* ==========================================================================
   Flipped Card (6×6 Parity Magic) · Pure Game Logic
   No DOM dependencies. Works in browsers and Node.js.
   ========================================================================== */

(function (global) {
  'use strict';

  function createEmptyGrid(size) {
    var n = size || 6;
    var grid = [];
    for (var r = 0; r < n; r++) {
      var row = [];
      for (var c = 0; c < n; c++) row.push(0);
      grid.push(row);
    }
    return grid;
  }

  function cloneGrid(grid) {
    if (!Array.isArray(grid) || grid.length === 0) {
      throw new TypeError('Grid must be a non-empty 2D array.');
    }
    return grid.map(function (row) {
      if (!Array.isArray(row)) throw new TypeError('Grid rows must be arrays.');
      return row.slice();
    });
  }

  /**
   * Take a 5x5 (or 6x6 top-left 5x5) grid of 0/1 bits and set row 5 + col 5
   * so every row and column in the 6x6 grid has even parity.
   */
  function addParityBorder(grid) {
    var next = createEmptyGrid(6);
    if (!Array.isArray(grid) || grid.length < 5) {
      throw new RangeError('Grid must have at least 5 rows.');
    }
    for (var r = 0; r < 5; r++) {
      if (!Array.isArray(grid[r]) || grid[r].length < 5) {
        throw new RangeError('Each row must have at least 5 cells.');
      }
      var rowXor = 0;
      for (var c = 0; c < 5; c++) {
        var val = grid[r][c];
        if (val !== 0 && val !== 1) {
          throw new RangeError('Cells must be 0 or 1.');
        }
        next[r][c] = val;
        rowXor ^= val;
      }
      next[r][5] = rowXor;
    }

    for (var col = 0; col < 6; col++) {
      var colXor = 0;
      for (var row = 0; row < 5; row++) {
        colXor ^= next[row][col];
      }
      next[5][col] = colXor;
    }

    return next;
  }

  /**
   * Find the unique flipped cell in a 6x6 parity-protected grid.
   */
  function findFlippedCell(grid) {
    if (!Array.isArray(grid) || grid.length !== 6) {
      throw new RangeError('Expected a 6x6 grid.');
    }
    var oddRows = [];
    var oddCols = [];

    for (var r = 0; r < 6; r++) {
      if (!Array.isArray(grid[r]) || grid[r].length !== 6) {
        throw new RangeError('Expected 6 cells in row ' + r + '.');
      }
      var rXor = 0;
      for (var c = 0; c < 6; c++) {
        if (grid[r][c] !== 0 && grid[r][c] !== 1) {
          throw new RangeError('Cells must be 0 or 1.');
        }
        rXor ^= grid[r][c];
      }
      if (rXor === 1) oddRows.push(r);
    }

    for (var col = 0; col < 6; col++) {
      var cXor = 0;
      for (var row = 0; row < 6; row++) {
        cXor ^= grid[row][col];
      }
      if (cXor === 1) oddCols.push(col);
    }

    return {
      oddRows: oddRows,
      oddCols: oddCols,
      found: oddRows.length === 1 && oddCols.length === 1,
      row: oddRows.length === 1 ? oddRows[0] : -1,
      col: oddCols.length === 1 ? oddCols[0] : -1
    };
  }

  var api = {
    createEmptyGrid: createEmptyGrid,
    cloneGrid: cloneGrid,
    addParityBorder: addParityBorder,
    findFlippedCell: findFlippedCell
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  global.FlippedCardLogic = api;
})(typeof window !== 'undefined' ? window : globalThis);
