/* ==========================================================================
   National Mathematics Day 2026 · Shared Games Catalog
   Single source of truth for hub page, QR sheet, and QR generator script.
   ========================================================================== */

(function (global) {
  'use strict';

  var GITHUB_PAGES_URL = 'https://kavishg7.github.io/national-mathematics-day-2026/';

  var GAMES_CATALOG = [
    {
      number: '01',
      slug: '6174',
      title: 'The Black Hole Number',
      topic: "Number theory (Kaprekar's constant)",
      challenge: 'Pick any four digits (not all the same) — sort, subtract, and watch every number fall into 6174.'
    },
    {
      number: '02',
      slug: 'interstellar-time',
      title: 'Interstellar Time',
      topic: 'Ratios and relativity',
      challenge: 'Spend a few minutes near a supermassive black hole — how old is your best friend when you return to Earth?'
    },
    {
      number: '03',
      slug: 'birthday-magic-square',
      title: 'Birthday Magic Square',
      topic: "Magic squares (Ramanujan's construction)",
      challenge: 'Turn any birth date into a 4×4 grid where every row, column and diagonal shares the exact same sum.'
    },
    {
      number: '04',
      slug: 'nim',
      title: 'Last Stone Standing',
      topic: 'Binary and game theory',
      challenge: 'Rows of 3, 5 and 7 stones — outsmart the laptop and take the final stone.'
    },
    {
      number: '05',
      slug: 'hidden-digit',
      title: 'Digit Houdini',
      topic: 'Divisibility by 9',
      challenge: 'Hide a single non-zero digit from a subtraction — the laptop still knows which digit you circled.'
    },
    {
      number: '06',
      slug: 'flipped-card',
      title: 'Whodunit Square',
      topic: 'Parity',
      challenge: 'Make any pattern on a 5×5 board, expand it, flip one secret square — the laptop catches it every time.'
    },
    {
      number: '07',
      slug: 'five-cards',
      title: 'Decktactive',
      topic: 'Pigeonhole principle and permutations',
      challenge: 'Pick any 5 of 52 cards — can four dealt cards tell your partner the hidden fifth?'
    },
    {
      number: '08',
      slug: 'mind-reader',
      title: 'Beat the Oracle',
      topic: 'Probability and pattern prediction',
      challenge: 'Press F or J as randomly as you can — can you keep the laptop under 50% after 100 presses?'
    },
    {
      number: '09',
      slug: '21-cards',
      title: 'Find Me',
      topic: 'Ordering and elimination',
      challenge: 'Silently pick 1 of 21 cards — point to its column three times and the laptop finds it.'
    },
    {
      number: '10',
      slug: 'chaos-game',
      title: 'Chaosmos',
      topic: 'Fractals and iterated functions',
      challenge: 'Jump halfway toward a random triangle corner thousands of times — what hidden shape emerges from pure randomness?'
    }
  ];

  var api = {
    GITHUB_PAGES_URL: GITHUB_PAGES_URL,
    GAMES: GAMES_CATALOG
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  global.MathsDayCatalog = api;
})(typeof window !== 'undefined' ? window : globalThis);
