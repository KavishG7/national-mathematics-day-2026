'use strict';

var test = require('node:test');
var assert = require('node:assert/strict');
var C21 = require('./logic.js');

test('after 3 middle-gathers, ANY chosen card from the 21 always lands at index 10', function () {
  var deck = C21.deal21Cards(function () { return 0.42; });
  assert.equal(deck.length, 21);

  for (var targetIdx = 0; targetIdx < 21; targetIdx++) {
    var targetCard = deck[targetIdx];
    var cards = deck.slice();
    for (var round = 0; round < 3; round++) {
      var cols = C21.splitColumns(cards);
      var colIdx = cols.findIndex(function (col) {
        return col.some(function (c) { return c.id === targetCard.id; });
      });
      assert.ok(colIdx >= 0 && colIdx <= 2);
      cards = C21.gatherMiddle(cards, colIdx);
    }
    assert.equal(C21.getSecretCard(cards).id, targetCard.id);
  }
});

test('wrong and empty inputs throw validation errors', function () {
  assert.throws(function () { C21.splitColumns([]); }, RangeError);
  assert.throws(function () { C21.splitColumns(null); }, RangeError);
  assert.throws(function () { C21.gatherMiddle(C21.deal21Cards(), 3); }, RangeError);
  assert.throws(function () { C21.gatherMiddle(C21.deal21Cards(), -1); }, RangeError);
  assert.throws(function () { C21.getSecretCard([1, 2, 3]); }, RangeError);
});
