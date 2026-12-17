'use strict';

var test = require('node:test');
var assert = require('node:assert/strict');
var CB = require('./logic.js');

test('pickCounterPattern applies Penney optimal counter for all 8 patterns', function () {
  assert.equal(CB.pickCounterPattern('HHH'), 'THH');
  assert.equal(CB.pickCounterPattern('HHT'), 'THH');
  assert.equal(CB.pickCounterPattern('HTH'), 'HHT');
  assert.equal(CB.pickCounterPattern('HTT'), 'HHT');
  assert.equal(CB.pickCounterPattern('THH'), 'TTH');
  assert.equal(CB.pickCounterPattern('THT'), 'TTH');
  assert.equal(CB.pickCounterPattern('TTH'), 'HTT');
  assert.equal(CB.pickCounterPattern('TTT'), 'HTT');
});

test('simulateGames beats HHH roughly 87.5% of the time', function () {
  var seed = 123456;
  function rng() {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  var res = CB.simulateGames('hhh', 4000, rng);
  assert.equal(res.visitorPattern, 'HHH');
  assert.equal(res.laptopPattern, 'THH');
  assert.ok(res.laptopWinRate > 82 && res.laptopWinRate < 93);
});

test('wrong and empty inputs throw validation errors', function () {
  assert.throws(function () { CB.validatePattern(''); }, RangeError);
  assert.throws(function () { CB.validatePattern('HH'); }, RangeError);
  assert.throws(function () { CB.validatePattern('HHHH'); }, RangeError);
  assert.throws(function () { CB.validatePattern('HTX'); }, RangeError);
  assert.throws(function () { CB.validatePattern(null); }, TypeError);
});
