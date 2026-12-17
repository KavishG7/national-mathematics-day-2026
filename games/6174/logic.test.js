'use strict';

var test = require('node:test');
var assert = require('node:assert/strict');
var Kaprekar = require('./logic.js');

test('reaches 6174 in at most 7 steps for classic numbers including leading zeros and 6174 itself', function () {
  var r3524 = Kaprekar.kaprekarRoutine('3524');
  assert.equal(r3524.reached, true);
  assert.equal(r3524.stepCount, 3);
  assert.equal(r3524.steps[0].desc, '5432');
  assert.equal(r3524.steps[0].asc, '2345');
  assert.equal(r3524.steps[0].result, '3087');

  var r6174 = Kaprekar.kaprekarRoutine('6174');
  assert.equal(r6174.reached, true);
  assert.equal(r6174.stepCount, 1);
  assert.equal(r6174.steps[0].result, '6174');

  var r0001 = Kaprekar.kaprekarRoutine('0001');
  assert.equal(r0001.reached, true);
  assert.ok(r0001.stepCount <= 7);
});

test('all valid 4-digit numbers converge to 6174 within 7 steps', function () {
  for (var n = 1; n <= 9998; n++) {
    var s = String(n).padStart(4, '0');
    if (new Set(s.split('')).size < 2) continue;
    var res = Kaprekar.kaprekarRoutine(s);
    assert.equal(res.reached, true);
    assert.ok(res.stepCount >= 1 && res.stepCount <= 7);
  }
});

test('wrong and empty inputs throw validation errors', function () {
  assert.throws(function () { Kaprekar.kaprekarRoutine(''); }, RangeError);
  assert.throws(function () { Kaprekar.kaprekarRoutine('123'); }, RangeError);
  assert.throws(function () { Kaprekar.kaprekarRoutine('12345'); }, RangeError);
  assert.throws(function () { Kaprekar.kaprekarRoutine('7777'); }, RangeError);
  assert.throws(function () { Kaprekar.kaprekarRoutine('12a4'); }, RangeError);
  assert.throws(function () { Kaprekar.kaprekarRoutine(null); }, TypeError);
});
