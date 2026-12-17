'use strict';

var test = require('node:test');
var assert = require('node:assert/strict');
var HD = require('./logic.js');

test('recovers any circled non-zero digit from a 4+ digit shuffle difference', function () {
  // Example: 7412 - 1247 = 6165; circle 6 -> remaining '165' -> 6
  assert.equal(HD.findHiddenDigit('165').hiddenDigit, 6);
  // Circle 5 -> remaining '616' -> 5
  assert.equal(HD.findHiddenDigit('616').hiddenDigit, 5);
  // Sum divisible by 9 recovers 9 (e.g. 9810 - 0189 = 9621; circle 9 -> '621' -> sum 9 -> 9)
  assert.equal(HD.findHiddenDigit('621').hiddenDigit, 9);
  // Ignores spaces and commas
  assert.equal(HD.findHiddenDigit('6, 2, 1').hiddenDigit, 9);
});

test('wrong and empty inputs throw validation errors', function () {
  assert.throws(function () { HD.findHiddenDigit(''); }, RangeError);
  assert.throws(function () { HD.findHiddenDigit('5'); }, RangeError);
  assert.throws(function () { HD.findHiddenDigit('12a4'); }, RangeError);
  assert.throws(function () { HD.findHiddenDigit('-123'); }, RangeError);
  assert.throws(function () { HD.findHiddenDigit(null); }, TypeError);
});
