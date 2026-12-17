'use strict';

var test = require('node:test');
var assert = require('node:assert/strict');
var CR = require('./logic.js');

test('createChallenge builds valid 2-digit root and exact cube', function () {
  var cLow = CR.createChallenge(function () { return 0; });
  assert.equal(cLow.root, 11);
  assert.equal(cLow.cube, 1331);
  assert.equal(cLow.thousandsPart, 1);
  assert.equal(cLow.lastDigit, 1);

  var cHigh = CR.createChallenge(function () { return 0.9999; });
  assert.equal(cHigh.root, 99);
  assert.equal(cHigh.cube, 970299);
});

test('checkGuess validates guess accurately', function () {
  assert.equal(CR.checkGuess(56, '56').correct, true);
  assert.equal(CR.checkGuess(56, 54).correct, false);
});

test('wrong and empty inputs throw validation errors', function () {
  assert.throws(function () { CR.checkGuess(56, ''); }, RangeError);
  assert.throws(function () { CR.checkGuess(56, 'abc'); }, RangeError);
  assert.throws(function () { CR.checkGuess(56, '-5'); }, RangeError);
  assert.throws(function () { CR.checkGuess(56, null); }, TypeError);
  assert.throws(function () { CR.validateRoot(10); }, RangeError);
  assert.throws(function () { CR.validateRoot(100); }, RangeError);
});
