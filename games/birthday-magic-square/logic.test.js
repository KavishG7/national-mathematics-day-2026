'use strict';

var test = require('node:test');
var assert = require('node:assert/strict');
var BS = require('./logic.js');

test('builds Ramanujan birthday magic square (1887-12-22) with every row, col and diagonal = 139', function () {
  var sq = BS.buildMagicSquare('1887-12-22');
  assert.equal(sq.magicSum, 139);
  assert.deepEqual(sq.grid[0], [22, 12, 18, 87]);

  var g = sq.grid;
  for (var i = 0; i < 4; i++) {
    assert.equal(g[i][0] + g[i][1] + g[i][2] + g[i][3], 139);
    assert.equal(g[0][i] + g[1][i] + g[2][i] + g[3][i], 139);
  }
  assert.equal(g[0][0] + g[1][1] + g[2][2] + g[3][3], 139);
  assert.equal(g[0][3] + g[1][2] + g[2][1] + g[3][0], 139);
});

test('arbitrary dates preserve constant magic sum across rows, cols, diagonals, corners and center', function () {
  var sq = BS.buildMagicSquare('2004-07-15');
  var sum = sq.magicSum;
  var g = sq.grid;
  for (var i = 0; i < 4; i++) {
    assert.equal(g[i][0] + g[i][1] + g[i][2] + g[i][3], sum);
    assert.equal(g[0][i] + g[1][i] + g[2][i] + g[3][i], sum);
  }
  assert.equal(g[0][0] + g[1][1] + g[2][2] + g[3][3], sum);
  assert.equal(g[0][3] + g[1][2] + g[2][1] + g[3][0], sum);
  assert.equal(g[0][0] + g[0][3] + g[3][0] + g[3][3], sum);
  assert.equal(g[1][1] + g[1][2] + g[2][1] + g[2][2], sum);
  // All four 2x2 corner quadrants
  assert.equal(g[0][0] + g[0][1] + g[1][0] + g[1][1], sum);
  assert.equal(g[0][2] + g[0][3] + g[1][2] + g[1][3], sum);
  assert.equal(g[2][0] + g[2][1] + g[3][0] + g[3][1], sum);
  assert.equal(g[2][2] + g[2][3] + g[3][2] + g[3][3], sum);
});

test('wrong and empty inputs throw validation errors', function () {
  assert.throws(function () { BS.buildMagicSquare(''); }, RangeError);
  assert.throws(function () { BS.buildMagicSquare(null); }, RangeError);
  assert.throws(function () { BS.buildMagicSquare('2026-02-30'); }, RangeError);
  assert.throws(function () { BS.buildMagicSquare('22-12-1887'); }, RangeError);
});
