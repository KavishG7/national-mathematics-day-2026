'use strict';

var test = require('node:test');
var assert = require('node:assert/strict');
var MR = require('./logic.js');

test('predicts randomly on a tie and learns from previous 4 presses before recording', function () {
  var state = MR.createState();

  // Alternating F, J, F, J, F, J... eventually locks onto the 4-press pattern
  var seq = 'FJFJFJFJFJFJFJFJ';
  for (var i = 0; i < seq.length; i++) {
    var res = MR.recordPress(state, seq[i], function () { return 0.1; }); // tie -> 'F'
    state = res.state;
  }

  // Context 'FJFJ' has been followed by 'F' multiple times, and 'JFJF' by 'J'
  var nextAfterFJFJ = MR.predictNext(state);
  assert.equal(state.past.slice(-4), 'FJFJ');
  assert.equal(nextAfterFJFJ.isTie, false);
  assert.equal(nextAfterFJFJ.prediction, 'F');
});

test('tie-breaker respects RNG evenly (<0.5 => F, >=0.5 => J)', function () {
  var state = MR.createState();
  var p1 = MR.predictNext(state, function () { return 0.2; });
  var p2 = MR.predictNext(state, function () { return 0.8; });
  assert.equal(p1.isTie, true);
  assert.equal(p1.prediction, 'F');
  assert.equal(p2.isTie, true);
  assert.equal(p2.prediction, 'J');
});

test('predicts BEFORE updating counts so current press does not leak into its own prediction', function () {
  var state = MR.createState();
  // First 4 presses: F, F, F, F
  for (var i = 0; i < 4; i++) {
    state = MR.recordPress(state, 'F', function () { return 0.9; }).state; // tie -> 'J'
  }
  // Now context is 'FFFF', unseen so far (tie!) -> if rng picks 'F', and visitor presses 'J',
  // it must record a miss and update memo['FFFF'].J = 1.
  var r = MR.recordPress(state, 'J', function () { return 0.1; });
  assert.equal(r.contextKey, 'FFFF');
  assert.equal(r.isTie, true);
  assert.equal(r.prediction, 'F');
  assert.equal(r.hit, false);
  assert.deepEqual(r.state.memo.FFFF, { F: 0, J: 1 });
});

test('strictly under 50% after 100 presses beats the laptop; 50% or higher does not', function () {
  assert.equal(MR.evaluateOutcome(49, 99).reachedTarget, false);
  assert.equal(MR.evaluateOutcome(49, 99).visitorWins, false);

  assert.equal(MR.evaluateOutcome(49, 100).reachedTarget, true);
  assert.equal(MR.evaluateOutcome(49, 100).visitorWins, true);

  assert.equal(MR.evaluateOutcome(50, 100).reachedTarget, true);
  assert.equal(MR.evaluateOutcome(50, 100).visitorWins, false);

  assert.equal(MR.evaluateOutcome(65, 100).visitorWins, false);
});

test('wrong and empty inputs throw clear validation errors', function () {
  var state = MR.createState();
  assert.throws(function () { MR.recordPress(state, ''); }, RangeError);
  assert.throws(function () { MR.recordPress(state, 'A'); }, RangeError);
  assert.throws(function () { MR.recordPress(state, 'FJ'); }, RangeError);
  assert.throws(function () { MR.recordPress(state, null); }, TypeError);
  assert.throws(function () { MR.recordPress(state, 123); }, TypeError);
  assert.throws(function () { MR.recordPress(null, 'F'); }, TypeError);
});
