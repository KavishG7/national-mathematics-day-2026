/* ==========================================================================
   Mind Reader (4-Press Markov Predictor) · Pure Game Logic
   No DOM dependencies. Works in browsers and Node.js.
   ========================================================================== */

(function (global) {
  'use strict';

  var TARGET_PRESSES = 100;
  var WINDOW_SIZE = 4;

  function createState() {
    return {
      memo: {},
      past: '',
      hits: 0,
      total: 0
    };
  }

  function validateState(state) {
    if (!state || typeof state !== 'object' || typeof state.past !== 'string' || typeof state.memo !== 'object') {
      throw new TypeError('Invalid Mind Reader state object.');
    }
    if (!Number.isInteger(state.hits) || state.hits < 0 || !Number.isInteger(state.total) || state.total < 0) {
      throw new RangeError('Hits and total must be non-negative integers.');
    }
  }

  function normalizeKey(input) {
    if (typeof input !== 'string') {
      throw new TypeError('Press must be a string ("F" or "J").');
    }
    var upper = input.trim().toUpperCase();
    if (upper !== 'F' && upper !== 'J') {
      throw new RangeError('Press must be "F" or "J".');
    }
    return upper;
  }

  function predictNext(state, rng) {
    validateState(state);
    var rand = typeof rng === 'function' ? rng : Math.random;
    var contextKey = state.past.slice(-WINDOW_SIZE);
    var counts = state.memo[contextKey] || { F: 0, J: 0 };

    if (counts.F === counts.J) {
      return {
        contextKey: contextKey,
        prediction: rand() < 0.5 ? 'F' : 'J',
        isTie: true,
        counts: { F: counts.F, J: counts.J }
      };
    }

    return {
      contextKey: contextKey,
      prediction: counts.F > counts.J ? 'F' : 'J',
      isTie: false,
      counts: { F: counts.F, J: counts.J }
    };
  }

  function getAccuracyPercent(hits, total) {
    if (total === 0) return 0;
    return Math.round((hits * 100) / total);
  }

  function evaluateOutcome(hits, total) {
    var accuracyPercent = getAccuracyPercent(hits, total);
    var reachedTarget = total >= TARGET_PRESSES;
    var visitorWins = reachedTarget && hits * 2 < total;
    return {
      reachedTarget: reachedTarget,
      visitorWins: visitorWins,
      accuracyPercent: accuracyPercent
    };
  }

  /**
   * Predict before recording, then update memory for the 4-press context.
   * Returns a fresh state and step result without mutating the input state.
   */
  function recordPress(state, keyInput, rng) {
    validateState(state);
    var key = normalizeKey(keyInput);
    var pred = predictNext(state, rng);
    var hit = pred.prediction === key;

    var nextMemo = {};
    var keys = Object.keys(state.memo);
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      nextMemo[k] = { F: state.memo[k].F, J: state.memo[k].J };
    }

    var prevCounts = nextMemo[pred.contextKey] || { F: 0, J: 0 };
    prevCounts[key] += 1;
    nextMemo[pred.contextKey] = prevCounts;

    var nextHits = state.hits + (hit ? 1 : 0);
    var nextTotal = state.total + 1;
    var nextState = {
      memo: nextMemo,
      past: (state.past + key).slice(-WINDOW_SIZE),
      hits: nextHits,
      total: nextTotal
    };

    var outcome = evaluateOutcome(nextHits, nextTotal);

    return {
      state: nextState,
      key: key,
      prediction: pred.prediction,
      isTie: pred.isTie,
      countsBefore: pred.counts,
      hit: hit,
      contextKey: pred.contextKey,
      accuracyPercent: outcome.accuracyPercent,
      reachedTarget: outcome.reachedTarget,
      visitorWins: outcome.visitorWins
    };
  }

  // Limit the report to full four-key contexts with repeated observations.
  // Rank by the excess count for the more frequent continuation.
  function patterns(state) {
    validateState(state);
    return Object.keys(state.memo).filter(function (key) {
      var c = state.memo[key];
      return key.length === WINDOW_SIZE && c.F+c.J >= 3;
    }).map(function (key) {
      var c = state.memo[key];
      return { key:key, F:c.F, J:c.J, total:c.F+c.J, margin:Math.abs(c.F-c.J) };
    }).sort(function (a,b) {
      return b.margin-a.margin || b.total-a.total || a.key.localeCompare(b.key);
    }).slice(0,3);
  }

  var api = {
    patterns: patterns,
    TARGET_PRESSES: TARGET_PRESSES,
    WINDOW_SIZE: WINDOW_SIZE,
    createState: createState,
    normalizeKey: normalizeKey,
    predictNext: predictNext,
    getAccuracyPercent: getAccuracyPercent,
    evaluateOutcome: evaluateOutcome,
    recordPress: recordPress
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  global.MindReaderLogic = api;
})(typeof window !== 'undefined' ? window : globalThis);
