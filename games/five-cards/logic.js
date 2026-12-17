/* ==========================================================================
   Five Cards (Fitch Cheney's Trick) · Pure Game Logic
   No DOM dependencies. Works in browsers and Node.js.
   ========================================================================== */

(function (global) {
  'use strict';

  var SUITS = ['♣', '♦', '♥', '♠'];
  var SUIT_NAMES = ['Clubs', 'Diamonds', 'Hearts', 'Spades'];
  var RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];

  var PERMUTATIONS = [
    { offset: 1, code: 'LMH', order: [0, 1, 2] },
    { offset: 2, code: 'LHM', order: [0, 2, 1] },
    { offset: 3, code: 'MLH', order: [1, 0, 2] },
    { offset: 4, code: 'MHL', order: [1, 2, 0] },
    { offset: 5, code: 'HLM', order: [2, 0, 1] },
    { offset: 6, code: 'HML', order: [2, 1, 0] }
  ];

  var CODE_TO_OFFSET = {
    LMH: 1,
    LHM: 2,
    MLH: 3,
    MHL: 4,
    HLM: 5,
    HML: 6
  };

  function isValidCardId(id) {
    return typeof id === 'number' && Number.isInteger(id) && id >= 0 && id <= 51;
  }

  function makeCardId(rankIndex, suitIndex) {
    if (
      typeof rankIndex !== 'number' ||
      !Number.isInteger(rankIndex) ||
      rankIndex < 0 ||
      rankIndex > 12
    ) {
      throw new RangeError('Rank index must be an integer from 0 to 12.');
    }
    if (
      typeof suitIndex !== 'number' ||
      !Number.isInteger(suitIndex) ||
      suitIndex < 0 ||
      suitIndex > 3
    ) {
      throw new RangeError('Suit index must be an integer from 0 to 3.');
    }
    return rankIndex * 4 + suitIndex;
  }

  function cardInfo(id) {
    if (!isValidCardId(id)) {
      throw new RangeError('Card ID must be an integer from 0 to 51.');
    }
    var rankIndex = id >> 2;
    var suitIndex = id & 3;
    return {
      id: id,
      rankIndex: rankIndex,
      suitIndex: suitIndex,
      rank: RANKS[rankIndex],
      suit: SUITS[suitIndex],
      suitName: SUIT_NAMES[suitIndex],
      isRed: suitIndex === 1 || suitIndex === 2,
      label: RANKS[rankIndex] + SUITS[suitIndex]
    };
  }

  function cardName(id) {
    return cardInfo(id).label;
  }

  function validateCards(cards, expectedCount) {
    if (!Array.isArray(cards)) {
      throw new TypeError('Cards must be provided as an array.');
    }
    if (cards.length !== expectedCount) {
      throw new RangeError('Expected exactly ' + expectedCount + ' cards, got ' + cards.length + '.');
    }
    var seen = new Set();
    for (var i = 0; i < cards.length; i++) {
      var id = cards[i];
      if (!isValidCardId(id)) {
        throw new RangeError('Invalid card ID at index ' + i + ': ' + id);
      }
      if (seen.has(id)) {
        throw new RangeError('Duplicate card detected: ' + cardName(id));
      }
      seen.add(id);
    }
  }

  /**
   * Encode a 5-card hand into 4 ordered visible cards + 1 hidden card.
   * Two cards share a suit; show the one from which the other is 1..6 ranks ahead
   * (A follows K) and encode that offset via LMH..HML ordering of the other three.
   */
  function encodeFiveCards(hand) {
    validateCards(hand, 5);

    var anchor = -1;
    var hidden = -1;
    var offset = 0;

    for (var i = 0; i < hand.length && offset === 0; i++) {
      for (var j = 0; j < hand.length; j++) {
        if (i === j) continue;
        var x = hand[i];
        var y = hand[j];
        if ((x & 3) !== (y & 3)) continue;
        var diff = ((y >> 2) - (x >> 2) + 13) % 13;
        if (diff >= 1 && diff <= 6) {
          anchor = x;
          hidden = y;
          offset = diff;
          break;
        }
      }
    }

    var restSorted = hand
      .filter(function (c) {
        return c !== anchor && c !== hidden;
      })
      .sort(function (a, b) {
        return a - b;
      });

    var perm = PERMUTATIONS[offset - 1];
    var shown = [
      anchor,
      restSorted[perm.order[0]],
      restSorted[perm.order[1]],
      restSorted[perm.order[2]]
    ];

    return {
      anchor: anchor,
      hidden: hidden,
      offset: offset,
      suitIndex: anchor & 3,
      permutationCode: perm.code,
      restSorted: restSorted,
      shown: shown
    };
  }

  /**
   * Decode the hidden 5th card solely from the 4 shown cards in order.
   */
  function decodeFiveCards(shownFour) {
    validateCards(shownFour, 4);

    var anchor = shownFour[0];
    var three = shownFour.slice(1);
    var restSorted = three.slice().sort(function (a, b) {
      return a - b;
    });

    var labels = ['L', 'M', 'H'];
    var permCode = three
      .map(function (c) {
        return labels[restSorted.indexOf(c)];
      })
      .join('');

    var offset = CODE_TO_OFFSET[permCode];
    var hiddenRank = ((anchor >> 2) + offset) % 13;
    var hiddenSuit = anchor & 3;
    var hidden = makeCardId(hiddenRank, hiddenSuit);

    if (shownFour.indexOf(hidden) !== -1) {
      throw new RangeError('Impossible 4-card encoding: decoded card is already in the shown cards.');
    }

    return {
      anchor: anchor,
      hidden: hidden,
      offset: offset,
      suitIndex: hiddenSuit,
      permutationCode: permCode,
      restSorted: restSorted
    };
  }

  /**
   * Pick 5 distinct random card IDs from 0..51.
   */
  function randomHand(rng) {
    var rand = typeof rng === 'function' ? rng : Math.random;
    var deck = [];
    for (var i = 0; i < 52; i++) {
      deck.push(i);
    }
    for (var j = deck.length - 1; j > 0; j--) {
      var k = Math.floor(rand() * (j + 1));
      var tmp = deck[j];
      deck[j] = deck[k];
      deck[k] = tmp;
    }
    return deck.slice(0, 5);
  }

  var api = {
    SUITS: SUITS,
    SUIT_NAMES: SUIT_NAMES,
    RANKS: RANKS,
    PERMUTATIONS: PERMUTATIONS,
    isValidCardId: isValidCardId,
    makeCardId: makeCardId,
    cardInfo: cardInfo,
    cardName: cardName,
    validateCards: validateCards,
    encodeFiveCards: encodeFiveCards,
    decodeFiveCards: decodeFiveCards,
    randomHand: randomHand
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  global.FiveCardsLogic = api;
})(typeof window !== 'undefined' ? window : globalThis);
