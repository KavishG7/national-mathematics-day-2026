/* ==========================================================================
   21 Cards (Gergonne's 3-Column Trick) · Pure Game Logic
   No DOM dependencies. Works in browsers and Node.js.
   ========================================================================== */

(function (global) {
  'use strict';

  var SUITS = ['♣', '♦', '♥', '♠'];
  var SUIT_NAMES = ['Clubs', 'Diamonds', 'Hearts', 'Spades'];
  var RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];

  function deal21Cards(rng) {
    var rand = typeof rng === 'function' ? rng : Math.random;
    var deck = [];
    for (var s = 0; s < 4; s++) {
      for (var r = 0; r < 13; r++) {
        deck.push({
          id: r * 4 + s,
          rank: RANKS[r],
          suit: SUITS[s],
          suitName: SUIT_NAMES[s],
          isRed: s === 1 || s === 2,
          label: RANKS[r] + SUITS[s]
        });
      }
    }
    for (var i = deck.length - 1; i > 0; i--) {
      var j = Math.floor(rand() * (i + 1));
      var tmp = deck[i];
      deck[i] = deck[j];
      deck[j] = tmp;
    }
    return deck.slice(0, 21);
  }

  function splitColumns(cards) {
    if (!Array.isArray(cards) || cards.length !== 21) {
      throw new RangeError('Exactly 21 cards are required.');
    }
    var cols = [[], [], []];
    for (var i = 0; i < 21; i++) {
      cols[i % 3].push(cards[i]);
    }
    return cols;
  }

  /**
   * Gather the 3 dealt columns placing `chosenColumn` (0, 1, or 2) in the middle.
   */
  function gatherMiddle(cards, chosenColumn) {
    if (typeof chosenColumn !== 'number' || !Number.isInteger(chosenColumn) || chosenColumn < 0 || chosenColumn > 2) {
      throw new RangeError('Column index must be 0, 1, or 2.');
    }
    var cols = splitColumns(cards);
    var others = [0, 1, 2].filter(function (c) {
      return c !== chosenColumn;
    });
    return cols[others[0]].concat(cols[chosenColumn], cols[others[1]]);
  }

  function getSecretCard(cards) {
    if (!Array.isArray(cards) || cards.length !== 21) {
      throw new RangeError('Exactly 21 cards are required.');
    }
    return cards[10]; // 11th card (0-indexed 10)
  }

  var api = {
    deal21Cards: deal21Cards,
    splitColumns: splitColumns,
    gatherMiddle: gatherMiddle,
    getSecretCard: getSecretCard
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  global.TwentyOneCardsLogic = api;
})(typeof window !== 'undefined' ? window : globalThis);
