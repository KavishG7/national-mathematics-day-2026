// Production Cartridge catalog aligned with shared/js/games-catalog.js.
// Preserves exact canonical GitHub Pages URLs and game routes.
(function (global) {
  'use strict';

  var GITHUB_PAGES_URL = 'https://kavishg7.github.io/national-mathematics-day-2026/';

  var QED_CATALOG = [
    {
      id: '01',
      slug: '6174',
      title: 'The Black Hole Number',
      topic: 'Number theory',
      fullTopic: "Number theory (Kaprekar's constant)",
      bootTopic: 'NUMBER THEORY',
      route: 'games/6174/index.html',
      canonicalPath: 'games/6174/',
      cover: 'shared/cartridge/assets/carts/01.webp',
      challenge: 'Pick any four digits (not all the same) — sort, subtract, and watch every number fall into 6174.'
    },
    {
      id: '02',
      slug: 'interstellar-time',
      title: 'Interstellar Time',
      topic: 'Relativity',
      fullTopic: 'Ratios and relativity',
      bootTopic: 'TIME DILATION',
      route: 'games/interstellar-time/index.html',
      canonicalPath: 'games/interstellar-time/',
      cover: 'shared/cartridge/assets/carts/02.webp',
      challenge: 'Spend a few minutes near a supermassive black hole — how old is your best friend when you return to Earth?'
    },
    {
      id: '03',
      slug: 'nim',
      title: 'Last Stone Standing',
      topic: 'Strategy',
      fullTopic: 'Binary and game theory',
      bootTopic: 'NIM',
      route: 'games/nim/index.html',
      canonicalPath: 'games/nim/',
      cover: 'shared/cartridge/assets/carts/03.webp',
      challenge: 'Rows of 3, 5 and 7 stones — outsmart the laptop and take the final stone.'
    },
    {
      id: '04',
      slug: 'hidden-digit',
      title: 'Digit Houdini',
      topic: 'Number magic',
      fullTopic: 'Divisibility by 9',
      bootTopic: 'DIVISIBILITY',
      route: 'games/hidden-digit/index.html',
      canonicalPath: 'games/hidden-digit/',
      cover: 'shared/cartridge/assets/carts/04.webp',
      challenge: 'Hide a single non-zero digit from a subtraction — the laptop still knows which digit you circled.'
    },
    {
      id: '05',
      slug: 'flipped-card',
      title: 'Whodunit Square',
      topic: 'Logic',
      fullTopic: 'Parity',
      bootTopic: 'PARITY',
      route: 'games/flipped-card/index.html',
      canonicalPath: 'games/flipped-card/',
      cover: 'shared/cartridge/assets/carts/05.webp',
      challenge: 'Make any pattern on a 5×5 board, expand it, flip one secret square — the laptop catches it every time.'
    },
    {
      id: '06',
      slug: 'five-cards',
      title: 'Decktactive',
      topic: 'Card magic',
      fullTopic: 'Pigeonhole principle and permutations',
      bootTopic: 'PERMUTATIONS',
      route: 'games/five-cards/index.html',
      canonicalPath: 'games/five-cards/',
      cover: 'shared/cartridge/assets/carts/06.webp',
      challenge: 'Pick any 5 of 52 cards — can four dealt cards tell your partner the hidden fifth?'
    },
    {
      id: '07',
      slug: 'mind-reader',
      title: 'Beat the Oracle',
      topic: 'Prediction',
      fullTopic: 'Probability and pattern prediction',
      bootTopic: 'PREDICTION',
      route: 'games/mind-reader/index.html',
      canonicalPath: 'games/mind-reader/',
      cover: 'shared/cartridge/assets/carts/07.webp',
      challenge: 'Press F or J as randomly as you can — can you keep the laptop under 50% after 100 presses?'
    },
    {
      id: '08',
      slug: '21-cards',
      title: 'Find Me',
      topic: 'Card trick',
      fullTopic: 'Ordering and elimination',
      bootTopic: 'CARD TRICK',
      route: 'games/21-cards/index.html',
      canonicalPath: 'games/21-cards/',
      cover: 'shared/cartridge/assets/carts/08.webp',
      challenge: 'Silently pick 1 of 21 cards — point to its column three times and the laptop finds it.'
    },
    {
      id: '09',
      slug: 'chaos-game',
      title: 'Chaosmos',
      topic: 'Fractals',
      fullTopic: 'Fractals and iterated functions',
      bootTopic: 'FRACTALS',
      route: 'games/chaos-game/index.html',
      canonicalPath: 'games/chaos-game/',
      cover: 'shared/cartridge/assets/carts/09.webp',
      challenge: 'Jump halfway toward a random triangle corner thousands of times — what hidden shape emerges from pure randomness?'
    }
  ];

  global.QED_GITHUB_PAGES_URL = GITHUB_PAGES_URL;
  global.QED_CATALOG = QED_CATALOG;
})(typeof window !== 'undefined' ? window : globalThis);
