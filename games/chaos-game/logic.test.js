'use strict';

var test = require('node:test');
var assert = require('node:assert/strict');
var CG = require('./logic.js');

test('stepPoint jumps halfway to the selected triangle vertex', function () {
  var p = CG.stepPoint({ x: 100, y: 100 }, 0); // vertex (300, 12)
  assert.equal(p.x, 200);
  assert.equal(p.y, 56);
});

test('generatePoints produces exact count and converges inside triangle bounds', function () {
  var seed = 4242;
  function rng() {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  var res = CG.generatePoints({ x: 100, y: 100 }, 500, rng);
  assert.equal(res.points.length, 500);
  res.points.forEach(function (pt) {
    assert.ok(pt.x >= 16 && pt.x <= 584);
    assert.ok(pt.y >= 12 && pt.y <= 504);
  });
});

test('wrong and empty inputs throw validation errors', function () {
  assert.throws(function () { CG.stepPoint(null, 0); }, TypeError);
  assert.throws(function () { CG.stepPoint({ x: 10, y: 10 }, 3); }, RangeError);
  assert.throws(function () { CG.generatePoints({ x: 10, y: 10 }, 0); }, RangeError);
  assert.throws(function () { CG.generatePoints({ x: 10, y: 10 }, -5); }, RangeError);
});
