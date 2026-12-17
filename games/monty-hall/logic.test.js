'use strict';

var test = require('node:test');
var assert = require('node:assert/strict');
var MH = require('./logic.js');

test('host never opens prize door or picked door, and switching wins 2/3 across trials', function () {
  var seed = 98765;
  function rng() {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  }

  var switchWins = 0;
  var stayWins = 0;
  var trials = 3000;

  for (var i = 0; i < trials; i++) {
    var r = MH.createRound(rng);
    var first = Math.floor(rng() * 3);
    var mid = MH.pickInitialDoor(r, first, rng);
    assert.notEqual(mid.openDoor, mid.pick);
    assert.notEqual(mid.openDoor, mid.prizeDoor);

    var otherClosed = [0, 1, 2].find(function (d) {
      return d !== mid.pick && d !== mid.openDoor;
    });
    var sw = MH.resolveRound(mid, otherClosed);
    var st = MH.resolveRound(mid, mid.pick);
    assert.equal(sw.strategy, 'switch');
    assert.equal(st.strategy, 'stay');
    if (sw.won) switchWins++;
    if (st.won) stayWins++;
  }

  assert.equal(switchWins + stayWins, trials);
  assert.ok(switchWins / trials > 0.63 && switchWins / trials < 0.71);
});

test('wrong and empty inputs throw validation errors', function () {
  var r = MH.createRound();
  assert.throws(function () { MH.pickInitialDoor(r, 3); }, RangeError);
  assert.throws(function () { MH.pickInitialDoor(r, -1); }, RangeError);
  assert.throws(function () { MH.resolveRound(r, 0); }, RangeError);
  var mid = MH.pickInitialDoor(r, 0);
  assert.throws(function () { MH.resolveRound(mid, mid.openDoor); }, RangeError);
});
