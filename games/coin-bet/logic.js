/* ==========================================================================
   Coin Bet (Penney's Game) · Pure Game Logic
   No DOM dependencies. Works in browsers and Node.js.
   ========================================================================== */

(function (global) {
  'use strict';

  function validatePattern(raw) {
    if (typeof raw !== 'string') {
      throw new TypeError('Pattern must be a 3-letter string of H and T.');
    }
    var cleaned = raw.trim().toUpperCase();
    if (!/^[HT]{3}$/.test(cleaned)) {
      throw new RangeError('Type exactly three letters using H or T (e.g. HHH or HTH).');
    }
    return cleaned;
  }

  /**
   * Penney's optimal counter-strategy:
   * Flip the 2nd character of visitor's pattern, followed by visitor's first 2 characters.
   */
  function pickCounterPattern(visitorRaw) {
    var v = validatePattern(visitorRaw);
    var flippedMid = v[1] === 'H' ? 'T' : 'H';
    return flippedMid + v.slice(0, 2);
  }

  function playSingleGame(visitorPattern, laptopPattern, rng) {
    var rand = typeof rng === 'function' ? rng : Math.random;
    var v = validatePattern(visitorPattern);
    var l = validatePattern(laptopPattern);
    if (v === l) {
      throw new RangeError('Visitor and laptop patterns must differ.');
    }
    var flips = '';
    var guard = 0;
    while (guard < 10000) {
      guard++;
      flips += rand() < 0.5 ? 'H' : 'T';
      var tail = flips.slice(-3);
      if (tail === l) {
        return { winner: 'laptop', flips: flips };
      }
      if (tail === v) {
        return { winner: 'visitor', flips: flips };
      }
    }
    return { winner: 'laptop', flips: flips };
  }

  function simulateGames(visitorRaw, trials, rng) {
    var v = validatePattern(visitorRaw);
    var n = typeof trials === 'number' && Number.isInteger(trials) && trials > 0 ? trials : 10000;
    var l = pickCounterPattern(v);
    var laptopWins = 0;

    for (var i = 0; i < n; i++) {
      var res = playSingleGame(v, l, rng);
      if (res.winner === 'laptop') laptopWins++;
    }

    return {
      visitorPattern: v,
      laptopPattern: l,
      trials: n,
      laptopWins: laptopWins,
      visitorWins: n - laptopWins,
      laptopWinRate: (laptopWins / n) * 100
    };
  }

  var api = {
    validatePattern: validatePattern,
    pickCounterPattern: pickCounterPattern,
    playSingleGame: playSingleGame,
    simulateGames: simulateGames
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  global.CoinBetLogic = api;
})(typeof window !== 'undefined' ? window : globalThis);
