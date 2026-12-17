'use strict';

var test = require('node:test');
var assert = require('node:assert/strict');
var LS = require('./logic.js');

test('10-term Fibonacci-like sum always equals 11 times the 7th term', function () {
  var r1 = LS.buildLightningSequence('3', '7');
  assert.equal(r1.terms.length, 10);
  assert.equal(r1.seventhTerm, 3 * 5 + 7 * 8); // 71
  assert.equal(r1.total, 11 * 71);
  assert.equal(r1.total, r1.directSum);

  var rNeg = LS.buildLightningSequence(-4, 9);
  assert.equal(rNeg.total, rNeg.directSum);

  var rDec = LS.buildLightningSequence('1.5', '2.5');
  assert.ok(Math.abs(rDec.total - rDec.directSum) < 1e-9);
});

test('wrong and empty inputs throw validation errors', function () {
  assert.throws(function () { LS.buildLightningSequence('', '5'); }, RangeError);
  assert.throws(function () { LS.buildLightningSequence('5', ''); }, RangeError);
  assert.throws(function () { LS.buildLightningSequence('abc', '2'); }, RangeError);
  assert.throws(function () { LS.buildLightningSequence(Infinity, 1); }, RangeError);
});
