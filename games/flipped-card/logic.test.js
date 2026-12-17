'use strict';

var test = require('node:test');
var assert = require('node:assert/strict');
var FC = require('./logic.js');

test('addParityBorder makes all 6 rows and 6 columns even parity, and detects any single flip', function () {
  var base = [
    [1, 0, 1, 1, 0],
    [0, 1, 0, 1, 1],
    [1, 1, 0, 0, 0],
    [0, 0, 1, 0, 1],
    [1, 0, 0, 1, 1]
  ];
  var protectedGrid = FC.addParityBorder(base);
  assert.equal(FC.findFlippedCell(protectedGrid).found, false);
  assert.deepEqual(FC.findFlippedCell(protectedGrid).oddRows, []);

  // Flip every single cell (0..5, 0..5) including border cells
  for (var r = 0; r < 6; r++) {
    for (var c = 0; c < 6; c++) {
      var copy = FC.cloneGrid(protectedGrid);
      copy[r][c] ^= 1;
      var res = FC.findFlippedCell(copy);
      assert.equal(res.found, true);
      assert.equal(res.row, r);
      assert.equal(res.col, c);
    }
  }
});

test('wrong and empty inputs throw validation errors', function () {
  assert.throws(function () { FC.addParityBorder([]); }, RangeError);
  assert.throws(function () { FC.addParityBorder(null); }, RangeError);
  assert.throws(function () { FC.findFlippedCell([]); }, RangeError);
  assert.throws(function () { FC.findFlippedCell([[0, 1]]); }, RangeError);
});
