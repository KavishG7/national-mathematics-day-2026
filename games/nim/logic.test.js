'use strict';

var test = require('node:test');
var assert = require('node:assert/strict');
var Nim = require('./logic.js');

test('initial position [3, 5, 7] has XOR 1 and every winning first move takes exactly 1 stone', function () {
  assert.equal(Nim.nimSum([3, 5, 7]), 1);

  var winningMoves = 0;
  for (var r = 0; r < 3; r++) {
    for (var take = 1; take <= Nim.INITIAL_PILES[r]; take++) {
      var next = Nim.applyMove([3, 5, 7], r, take);
      if (Nim.nimSum(next) === 0) {
        winningMoves++;
        assert.equal(take, 1);
      }
    }
  }
  assert.equal(winningMoves, 3);
});

test('computer moves to make XOR zero whenever possible', function () {
  var move = Nim.computeComputerMove([3, 5, 7]);
  assert.equal(move.take, 1);
  assert.equal(move.nimSumAfter, 0);
  assert.deepEqual(move.nextPiles, [2, 5, 7]);

  var move2 = Nim.computeComputerMove([0, 4, 7]);
  assert.equal(move2.row, 2);
  assert.equal(move2.take, 3);
  assert.equal(move2.nimSumAfter, 0);
  assert.deepEqual(move2.nextPiles, [0, 4, 4]);
});

test('when XOR is already zero, computer takes 1 from the largest row', function () {
  var move = Nim.computeComputerMove([2, 5, 7]);
  assert.equal(move.nimSumBefore, 0);
  assert.equal(move.row, 2); // largest row is 7
  assert.equal(move.take, 1);
  assert.deepEqual(move.nextPiles, [2, 5, 6]);
});

test('computer always wins if it moves first against arbitrary legal visitor play', function () {
  function explore(piles, isComputerTurn) {
    if (Nim.isGameOver(piles)) {
      // Whoever just moved won; so if it's currently computer's turn, visitor won (bad!)
      return !isComputerTurn;
    }
    if (isComputerTurn) {
      var m = Nim.computeComputerMove(piles);
      return explore(m.nextPiles, false);
    }
    // Check all legal visitor moves
    for (var r = 0; r < 3; r++) {
      for (var take = 1; take <= piles[r]; take++) {
        if (!explore(Nim.applyMove(piles, r, take), true)) {
          return false;
        }
      }
    }
    return true;
  }

  assert.equal(explore([3, 5, 7], true), true);
});

test('wrong and empty inputs throw validation errors', function () {
  assert.throws(function () { Nim.nimSum([]); }, TypeError);
  assert.throws(function () { Nim.nimSum(null); }, TypeError);
  assert.throws(function () { Nim.nimSum([3, 5]); }, TypeError);
  assert.throws(function () { Nim.nimSum([3, 5, -1]); }, RangeError);
  assert.throws(function () { Nim.nimSum([3, 5, 8]); }, RangeError);

  assert.throws(function () { Nim.applyMove([3, 5, 7], 0, 0); }, RangeError);
  assert.throws(function () { Nim.applyMove([3, 5, 7], 0, 4); }, RangeError);
  assert.throws(function () { Nim.applyMove([3, 5, 7], 3, 1); }, RangeError);
  assert.throws(function () { Nim.computeComputerMove([0, 0, 0]); }, RangeError);
});
