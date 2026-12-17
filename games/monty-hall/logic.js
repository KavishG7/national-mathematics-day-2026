/* ==========================================================================
   Monty Hall · Pure Game Logic
   No DOM dependencies. Works in browsers and Node.js.
   ========================================================================== */

(function (global) {
  'use strict';

  function createRound(rng) {
    var rand = typeof rng === 'function' ? rng : Math.random;
    return {
      prizeDoor: Math.floor(rand() * 3),
      pick: null,
      openDoor: null,
      over: false,
      won: false,
      strategy: null
    };
  }

  function pickInitialDoor(round, doorIndex, rng) {
    if (!round || typeof round !== 'object') throw new TypeError('Invalid round state.');
    if (typeof doorIndex !== 'number' || !Number.isInteger(doorIndex) || doorIndex < 0 || doorIndex > 2) {
      throw new RangeError('Door index must be 0, 1, or 2.');
    }
    if (round.over || round.pick !== null) {
      throw new RangeError('Initial door already picked for this round.');
    }
    var rand = typeof rng === 'function' ? rng : Math.random;
    var candidates = [0, 1, 2].filter(function (d) {
      return d !== doorIndex && d !== round.prizeDoor;
    });
    var openDoor = candidates[Math.floor(rand() * candidates.length)];

    return {
      prizeDoor: round.prizeDoor,
      pick: doorIndex,
      openDoor: openDoor,
      over: false,
      won: false,
      strategy: null
    };
  }

  function resolveRound(round, finalDoorIndex) {
    if (!round || typeof round !== 'object' || round.pick === null) {
      throw new RangeError('Must pick an initial door before resolving.');
    }
    if (typeof finalDoorIndex !== 'number' || !Number.isInteger(finalDoorIndex) || finalDoorIndex < 0 || finalDoorIndex > 2) {
      throw new RangeError('Door index must be 0, 1, or 2.');
    }
    if (round.over) {
      throw new RangeError('Round is already finished.');
    }
    if (finalDoorIndex === round.openDoor) {
      throw new RangeError('Cannot choose the already-opened empty door.');
    }
    var strategy = finalDoorIndex === round.pick ? 'stay' : 'switch';
    var won = finalDoorIndex === round.prizeDoor;

    return {
      prizeDoor: round.prizeDoor,
      pick: finalDoorIndex,
      openDoor: round.openDoor,
      over: true,
      won: won,
      strategy: strategy
    };
  }

  var api = {
    createRound: createRound,
    pickInitialDoor: pickInitialDoor,
    resolveRound: resolveRound
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  global.MontyHallLogic = api;
})(typeof window !== 'undefined' ? window : globalThis);
