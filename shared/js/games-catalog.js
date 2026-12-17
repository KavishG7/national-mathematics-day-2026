/* ==========================================================================
   National Mathematics Day 2026 · Shared Games Catalog
   Single source of truth for hub page, QR sheet, and QR generator script.
   ========================================================================== */

(function (global) {
  'use strict';

  var GITHUB_PAGES_URL = 'https://kavish7715.github.io/national-mathematics-day-2026/';

  var GAMES_CATALOG = [
    {
      number: '01',
      slug: 'five-cards',
      title: 'Five Cards',
      topic: 'Card Magic & Combinatorics',
      challenge: 'Pick any 5 of 52 cards — can four dealt cards tell your partner the hidden fifth?'
    },
    {
      number: '02',
      slug: 'nim',
      title: 'Nim',
      topic: 'Combinatorial Strategy',
      challenge: 'Rows of 3, 5 and 7 stones — outsmart the laptop and take the final stone.'
    },
    {
      number: '03',
      slug: 'mind-reader',
      title: 'Mind Reader',
      topic: 'Probability & Human Randomness',
      challenge: 'Press F or J as randomly as you can — can you keep the laptop under 50% after 100 presses?'
    },
    {
      number: '04',
      slug: 'hidden-digit',
      title: 'Hidden Digit',
      topic: 'Modular Arithmetic',
      challenge: 'Hide a single non-zero digit from a subtraction — the laptop still knows which digit you circled.'
    },
    {
      number: '05',
      slug: '21-cards',
      title: '21 Cards',
      topic: 'Base-3 Positioning',
      challenge: 'Silently pick 1 of 21 cards — point to its column three times and the laptop finds it.'
    },
    {
      number: '06',
      slug: 'flipped-card',
      title: 'Flipped Card',
      topic: 'Error Detection & Parity',
      challenge: 'Make any pattern on a 5×5 board, expand it, flip one secret square — the laptop catches it every time.'
    },
    {
      number: '07',
      slug: 'birthday-magic-square',
      title: 'Birthday Magic Square',
      topic: 'Latin & Magic Squares',
      challenge: 'Turn any birth date into a 4×4 grid where every row, column and diagonal shares the exact same sum.'
    },
    {
      number: '08',
      slug: 'coin-bet',
      title: 'Coin Bet (Penney)',
      topic: 'Non-Transitive Probability',
      challenge: 'Pick any 3-flip pattern of Heads and Tails — why does going second let the laptop win almost every time?'
    },
    {
      number: '09',
      slug: 'monty-hall',
      title: 'Monty Hall',
      topic: 'Conditional Probability',
      challenge: 'Three doors, one prize, one revealed empty door — should you stay with your first choice or switch?'
    },
    {
      number: '10',
      slug: 'cube-root',
      title: 'Cube Root',
      topic: 'Mental Calculation',
      challenge: 'See a 6-digit perfect cube — can you name its 2-digit cube root in seconds?'
    },
    {
      number: '11',
      slug: 'lightning-sum',
      title: 'Lightning Sum',
      topic: 'Algebra & Sequences',
      challenge: 'Pick two starting numbers, generate ten Fibonacci-style terms — can you add all ten faster than the laptop?'
    },
    {
      number: '12',
      slug: '6174',
      title: '6174',
      topic: 'Number Theory · Kaprekar',
      challenge: 'Pick any four digits (not all the same) — sort, subtract, and watch every number fall into 6174.'
    },
    {
      number: '13',
      slug: 'interstellar-time',
      title: 'Interstellar Time',
      topic: 'Relativity & Proportional Scaling',
      challenge: 'Spend a few minutes near a supermassive black hole — how old is your best friend when you return to Earth?'
    },
    {
      number: '14',
      slug: 'chaos-game',
      title: 'Chaos Game',
      topic: 'Fractals & Dynamical Systems',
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
