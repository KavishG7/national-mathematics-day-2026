/* ==========================================================================
   Chaos Game (Sierpinski Triangle IFS) · Pure Game Logic
   No DOM dependencies. Works in browsers and Node.js.
   ========================================================================== */

(function (global) {
  'use strict';

  var VERTICES = [
    { x: 300, y: 12 },
    { x: 16, y: 504 },
    { x: 584, y: 504 }
  ];

  function stepPoint(point, vertexIndex) {
    if (!point || typeof point.x !== 'number' || typeof point.y !== 'number' || !Number.isFinite(point.x) || !Number.isFinite(point.y)) {
      throw new TypeError('Point must have finite numeric x and y.');
    }
    if (typeof vertexIndex !== 'number' || !Number.isInteger(vertexIndex) || vertexIndex < 0 || vertexIndex > 2) {
      throw new RangeError('Vertex index must be 0, 1, or 2.');
    }
    var v = VERTICES[vertexIndex];
    return {
      x: (point.x + v.x) / 2,
      y: (point.y + v.y) / 2
    };
  }

  function generatePoints(startPoint, count, rng) {
    if (typeof count !== 'number' || !Number.isInteger(count) || count < 1 || count > 20000) {
      throw new RangeError('Dot count must be an integer between 1 and 20000.');
    }
    var rand = typeof rng === 'function' ? rng : Math.random;
    var p = { x: startPoint.x, y: startPoint.y };
    var points = [];
    for (var i = 0; i < count; i++) {
      var vIdx = Math.floor(rand() * 3);
      p = stepPoint(p, vIdx);
      points.push(p);
    }
    return {
      points: points,
      lastPoint: p
    };
  }

  var api = {
    VERTICES: VERTICES,
    stepPoint: stepPoint,
    generatePoints: generatePoints
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  global.ChaosGameLogic = api;
})(typeof window !== 'undefined' ? window : globalThis);
