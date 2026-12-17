'use strict';

var test = require('node:test');
var assert = require('node:assert/strict');
var IT = require('./logic.js');

test('60 minutes on Miller planet equals 7 Earth years', function () {
  var res = IT.calculateTimeDilation('20', '60');
  assert.equal(res.earthYearsElapsed, 7);
  assert.equal(res.friendEarthAge, 27);
  assert.ok(Math.abs(res.visitorAge - 20) < 0.001);

  var resHalf = IT.calculateTimeDilation(25, 30);
  assert.equal(resHalf.earthYearsElapsed, 3.5);
  assert.equal(resHalf.friendEarthAge, 28.5);
});

test('wrong and empty inputs throw validation errors', function () {
  assert.throws(function () { IT.calculateTimeDilation('', '60'); }, RangeError);
  assert.throws(function () { IT.calculateTimeDilation('20', ''); }, RangeError);
  assert.throws(function () { IT.calculateTimeDilation('0', '60'); }, RangeError);
  assert.throws(function () { IT.calculateTimeDilation('20', '-10'); }, RangeError);
  assert.throws(function () { IT.calculateTimeDilation('abc', '10'); }, RangeError);
});
