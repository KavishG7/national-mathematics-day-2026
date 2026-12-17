/* ==========================================================================
   Interstellar Time (Miller's Planet Time Dilation) · Pure Game Logic
   No DOM dependencies. Works in browsers and Node.js.
   ========================================================================== */

(function (global) {
  'use strict';

  var EARTH_YEARS_PER_MILLER_HOUR = 7;

  function parsePositiveNumber(raw, label) {
    if (typeof raw === 'number') {
      if (!Number.isFinite(raw) || raw <= 0) throw new RangeError(label + ' must be greater than 0.');
      return raw;
    }
    if (typeof raw !== 'string' || raw.trim() === '') {
      throw new RangeError('Enter ' + label.toLowerCase() + '.');
    }
    var n = Number(raw.trim());
    if (!Number.isFinite(n) || n <= 0) {
      throw new RangeError(label + ' must be a number greater than 0.');
    }
    return n;
  }

  function calculateTimeDilation(rawAge, rawMinutes) {
    var age = parsePositiveNumber(rawAge, 'Your age');
    var minutes = parsePositiveNumber(rawMinutes, 'Minutes on Miller’s planet');

    var earthYearsElapsed = (minutes / 60) * EARTH_YEARS_PER_MILLER_HOUR;
    var visitorYearsElapsed = minutes / (60 * 24 * 365.25);

    return {
      age: age,
      minutes: minutes,
      earthYearsElapsed: earthYearsElapsed,
      visitorAge: age + visitorYearsElapsed,
      friendEarthAge: age + earthYearsElapsed
    };
  }

  var api = {
    EARTH_YEARS_PER_MILLER_HOUR: EARTH_YEARS_PER_MILLER_HOUR,
    parsePositiveNumber: parsePositiveNumber,
    calculateTimeDilation: calculateTimeDilation
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  global.InterstellarLogic = api;
})(typeof window !== 'undefined' ? window : globalThis);
