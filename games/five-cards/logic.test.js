'use strict';

var test = require('node:test');
var assert = require('node:assert/strict');
var FiveCards = require('./logic.js');

test('cardInfo maps rank and suit indices with suit tie-break order ♣ < ♦ < ♥ < ♠', function () {
  var cClubs = FiveCards.makeCardId(6, 0); // 7♣
  var cDiamonds = FiveCards.makeCardId(6, 1); // 7♦
  var cHearts = FiveCards.makeCardId(6, 2); // 7♥
  var cSpades = FiveCards.makeCardId(6, 3); // 7♠

  assert.equal(FiveCards.cardName(cClubs), '7♣');
  assert.equal(FiveCards.cardName(cDiamonds), '7♦');
  assert.equal(FiveCards.cardName(cHearts), '7♥');
  assert.equal(FiveCards.cardName(cSpades), '7♠');
  assert.ok(cClubs < cDiamonds && cDiamonds < cHearts && cHearts < cSpades);

  assert.equal(FiveCards.cardInfo(cHearts).isRed, true);
  assert.equal(FiveCards.cardInfo(cSpades).isRed, false);
});

test('wrap-around offset works when Ace follows King', function () {
  // Hand with K♥ (rank 12) and 2♥ (rank 1): 2♥ is 2 steps ahead of K♥ (K -> A -> 2)
  var kHearts = FiveCards.makeCardId(12, 2);
  var twoHearts = FiveCards.makeCardId(1, 2);
  var hand = [
    kHearts,
    twoHearts,
    FiveCards.makeCardId(3, 0), // 4♣
    FiveCards.makeCardId(8, 1), // 9♦
    FiveCards.makeCardId(10, 3) // J♠
  ];

  var encoded = FiveCards.encodeFiveCards(hand);
  assert.equal(encoded.anchor, kHearts);
  assert.equal(encoded.hidden, twoHearts);
  assert.equal(encoded.offset, 2);
  assert.equal(encoded.permutationCode, 'LHM');

  var decoded = FiveCards.decodeFiveCards(encoded.shown);
  assert.equal(decoded.hidden, twoHearts);
  assert.equal(decoded.offset, 2);
});

test('tie-breaking among equal-rank cards uses ♣ ♦ ♥ ♠', function () {
  // Pair in Spades with offset 4: 3♠ -> 7♠
  // Other three cards all rank 9: 9♣ (L), 9♦ (M), 9♥ (H)
  var threeSpades = FiveCards.makeCardId(2, 3);
  var sevenSpades = FiveCards.makeCardId(6, 3);
  var nineClubs = FiveCards.makeCardId(8, 0);
  var nineDiamonds = FiveCards.makeCardId(8, 1);
  var nineHearts = FiveCards.makeCardId(8, 2);

  var hand = [threeSpades, sevenSpades, nineHearts, nineClubs, nineDiamonds];
  var encoded = FiveCards.encodeFiveCards(hand);

  assert.equal(encoded.offset, 4);
  assert.equal(encoded.permutationCode, 'MHL');
  assert.deepEqual(encoded.shown, [threeSpades, nineDiamonds, nineHearts, nineClubs]);

  var decoded = FiveCards.decodeFiveCards(encoded.shown);
  assert.equal(decoded.hidden, sevenSpades);
});

test('all 6 permutation codes (LMH=1 through HML=6) round-trip accurately', function () {
  var expectedCodes = ['LMH', 'LHM', 'MLH', 'MHL', 'HLM', 'HML'];
  var base = FiveCards.makeCardId(4, 1); // 5♦
  var c1 = FiveCards.makeCardId(0, 0); // A♣ (L)
  var c2 = FiveCards.makeCardId(7, 2); // 8♥ (M)
  var c3 = FiveCards.makeCardId(11, 3); // Q♠ (H)

  for (var offset = 1; offset <= 6; offset++) {
    var target = FiveCards.makeCardId((4 + offset) % 13, 1);
    var encoded = FiveCards.encodeFiveCards([base, target, c3, c1, c2]);
    assert.equal(encoded.offset, offset);
    assert.equal(encoded.permutationCode, expectedCodes[offset - 1]);

    var decoded = FiveCards.decodeFiveCards(encoded.shown);
    assert.equal(decoded.hidden, target);
  }
});

test('random hands (2,000 trials) always encode and decode back to the exact hidden card', function () {
  // Deterministic linear congruential generator for reproducible tests
  var seed = 20261222;
  function rng() {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  }

  for (var i = 0; i < 2000; i++) {
    var hand = FiveCards.randomHand(rng);
    var encoded = FiveCards.encodeFiveCards(hand);
    assert.equal(encoded.shown.length, 4);
    assert.ok(encoded.offset >= 1 && encoded.offset <= 6);
    assert.equal(encoded.shown.indexOf(encoded.hidden), -1);

    var decoded = FiveCards.decodeFiveCards(encoded.shown);
    assert.equal(decoded.hidden, encoded.hidden);
  }
});

test('wrong and empty inputs throw clear validation errors', function () {
  assert.throws(function () { FiveCards.encodeFiveCards([]); }, RangeError);
  assert.throws(function () { FiveCards.encodeFiveCards(null); }, TypeError);
  assert.throws(function () { FiveCards.encodeFiveCards([0, 1, 2, 3]); }, RangeError);
  assert.throws(function () { FiveCards.encodeFiveCards([0, 1, 2, 3, 4, 5]); }, RangeError);
  assert.throws(function () { FiveCards.encodeFiveCards([0, 1, 2, 3, 3]); }, RangeError);
  assert.throws(function () { FiveCards.encodeFiveCards([0, 1, 2, 3, 52]); }, RangeError);
  assert.throws(function () { FiveCards.encodeFiveCards([0, 1, 2, 3, -1]); }, RangeError);
  assert.throws(function () { FiveCards.encodeFiveCards([0, 1, 2, 3, '4']); }, RangeError);

  assert.throws(function () { FiveCards.decodeFiveCards([]); }, RangeError);
  assert.throws(function () { FiveCards.decodeFiveCards([0, 1, 2]); }, RangeError);
  assert.throws(function () { FiveCards.decodeFiveCards([0, 0, 1, 2]); }, RangeError);

  // Impossible 4-card sequence: anchor 2♣ (4), +1 = 3♣ (8), which is already in shownFour
  assert.throws(function () {
    FiveCards.decodeFiveCards([
      FiveCards.makeCardId(1, 0), // 2♣ (anchor)
      FiveCards.makeCardId(2, 0), // 3♣ (L)
      FiveCards.makeCardId(5, 1), // 6♦ (M)
      FiveCards.makeCardId(9, 2)  // 10♥ (H) -> LMH = +1 -> 3♣ collides!
    ]);
  }, RangeError);
});
