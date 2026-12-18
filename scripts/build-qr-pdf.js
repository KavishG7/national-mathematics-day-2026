/* ==========================================================================
   National Mathematics Day 2026 · Build Printable/Shareable QR Cards HTML
   Generates qr-codes/all-games-qr-cards.html with name, crisp description,
   and scannable SVG QR code for all 10 games.
   ========================================================================== */

'use strict';

const fs = require('fs');
const path = require('path');

const qrcode = require('../shared/js/qrcode.js');
const catalog = require('../shared/js/games-catalog.js');

const DESCRIPTIONS = {
  '6174':
    'Pick any four-digit number (not all identical), arrange its digits largest minus smallest, and repeat. Watch every number fall into 6174 within seven steps.',
  'interstellar-time':
    'Spend a few minutes on a planet near a giant black hole where one hour equals seven Earth years, and see how much older your friends become.',
  'nim':
    'Start with rows of 3, 5, and 7 stones and take turns removing stones from any one row. Can you force the laptop to leave you the final stone?',
  'hidden-digit':
    'Shuffle a multi-digit number, subtract the smaller from the larger, circle one non-zero digit, and enter the rest — the laptop reveals your secret digit.',
  'flipped-card':
    'Build any pattern on a 5×5 grid, let the laptop add a parity border, then secretly flip one square — it pinpoints your exact move instantly.',
  'five-cards':
    'Pick any 5 cards from a 52-card deck. Four cards appear in a special order — can you and your partner deduce the hidden fifth card?',
  'mind-reader':
    'Press F or J 100 times as randomly as you can while the laptop learns your hidden habits. Keep its prediction accuracy under 50% to win.',
  '21-cards':
    'Silently choose 1 of 21 cards and point to its column three times. After three deals, the laptop reveals your exact card at position 11.',
  'chaos-game':
    'Start anywhere and jump halfway toward a randomly chosen triangle corner thousands of times — watch pure randomness weave a crisp Sierpiński triangle.'
};

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildQrSvg(text, margin = 4) {
  const qr = qrcode(0, 'M');
  qr.addData(text);
  qr.make();
  const count = qr.getModuleCount();
  const total = count + margin * 2;
  const rects = [];
  for (let r = 0; r < count; r += 1) {
    for (let c = 0; c < count; c += 1) {
      if (qr.isDark(r, c)) {
        rects.push(`<rect x="${c + margin}" y="${r + margin}" width="1" height="1"/>`);
      }
    }
  }
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" shape-rendering="crispEdges">` +
    `<rect width="${total}" height="${total}" fill="#ffffff"/>` +
    `<g fill="#111111">${rects.join('')}</g>` +
    `</svg>`
  );
}

function chunk(arr, size) {
  const out = [];
  for (let i = 0; i < arr.length; i += size) {
    out.push(arr.slice(i, i + size));
  }
  return out;
}

function main() {
  const rootDir = path.resolve(__dirname, '..');
  const baseUrl = catalog.GITHUB_PAGES_URL;
  const pages = chunk(catalog.GAMES, 4);

  const pagesHtml = pages.map((group, pageIdx) => {
    const cardsHtml = group.map((g) => {
      const url = `${baseUrl}games/${g.slug}/`;
      const desc = DESCRIPTIONS[g.slug] || g.challenge;
      return `
        <article class="qr-card">
          <div class="qr-card__meta">
            <span class="badge-num">#${escapeHtml(g.number)}</span>
            <span class="badge-topic">${escapeHtml(g.topic)}</span>
          </div>
          <h2 class="qr-card__title">${escapeHtml(g.title)}</h2>
          <p class="qr-card__desc">${escapeHtml(desc)}</p>
          <div class="qr-card__qr">
            ${buildQrSvg(url)}
          </div>
          <p class="qr-card__url">${escapeHtml(url)}</p>
        </article>`;
    }).join('\n');

    return `
      <section class="sheet-page">
        <header class="sheet-header">
          <div>
            <span class="sheet-eyebrow">National Mathematics Day 2026</span>
            <h1 class="sheet-title">Maths Magic &amp; Paradoxes · Game QR Cards</h1>
          </div>
          <span class="sheet-page-num">Page ${pageIdx + 1} of ${pages.length}</span>
        </header>
        <div class="cards-grid">
          ${cardsHtml}
        </div>
      </section>`;
  }).join('\n');

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>All Games QR Cards · National Mathematics Day 2026</title>
  <link rel="stylesheet" href="../shared/css/fonts.css">
  <style>
    @page {
      size: A4 portrait;
      margin: 10mm;
    }

    * {
      box-sizing: border-box;
    }

    html, body {
      margin: 0;
      padding: 0;
      background: #FFFFFF;
      color: #1A1A1A;
      font-family: 'Inter', system-ui, -apple-system, 'Segoe UI', sans-serif;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }

    .sheet-page {
      width: 100%;
      max-width: 190mm;
      margin: 0 auto;
      padding: 2mm 0;
      display: flex;
      flex-direction: column;
      page-break-after: always;
      break-after: page;
    }

    .sheet-page:last-child {
      page-break-after: auto;
      break-after: auto;
    }

    .sheet-header {
      display: flex;
      align-items: flex-end;
      justify-content: space-between;
      border-bottom: 2px solid #8B1A1A;
      padding-bottom: 4mm;
      margin-bottom: 5mm;
    }

    .sheet-eyebrow {
      display: block;
      font-size: 9pt;
      font-weight: 700;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      color: #8B1A1A;
      margin-bottom: 1mm;
    }

    .sheet-title {
      margin: 0;
      font-family: 'Playfair Display', Georgia, serif;
      font-size: 16pt;
      font-weight: 700;
      color: #0F2440;
      line-height: 1.15;
    }

    .sheet-page-num {
      font-family: 'JetBrains Mono', monospace;
      font-size: 9pt;
      color: #5A6577;
      font-weight: 600;
    }

    .cards-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 5mm;
      width: 100%;
      align-content: start;
    }

    .qr-card {
      background: #FFFFFF;
      border: 1px solid #DFDDD8;
      border-radius: 12px;
      padding: 4.5mm;
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      height: 118mm;
      min-width: 0;
      justify-content: space-between;
    }

    .qr-card__meta {
      width: 100%;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
    }

    .badge-num {
      font-family: 'JetBrains Mono', monospace;
      font-size: 8.5pt;
      font-weight: 700;
      color: #8B1A1A;
      background: rgba(139, 26, 26, 0.09);
      padding: 2px 8px;
      border-radius: 999px;
      flex-shrink: 0;
    }

    .badge-topic {
      font-size: 7.3pt;
      font-weight: 600;
      color: #17365D;
      background: rgba(23, 54, 93, 0.08);
      padding: 2px 7px;
      border-radius: 999px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      max-width: 82%;
    }

    .qr-card__title {
      margin: 2mm 0 1mm;
      font-family: 'Playfair Display', Georgia, serif;
      font-size: 14.5pt;
      font-weight: 700;
      color: #0F2440;
      line-height: 1.2;
    }

    .qr-card__desc {
      margin: 0 0 2mm;
      font-size: 9.2pt;
      line-height: 1.42;
      color: #424B5A;
      max-width: 44ch;
    }

    .qr-card__qr {
      width: 47mm;
      height: 47mm;
      padding: 2mm;
      background: #FFFFFF;
      border: 1px solid #E5E3DE;
      border-radius: 8px;
    }

    .qr-card__qr svg {
      width: 100%;
      height: 100%;
      display: block;
    }

    .qr-card__url {
      margin: 1.5mm 0 0;
      font-family: 'JetBrains Mono', monospace;
      font-size: 5.5pt;
      color: #6B7280;
      max-width: 100%;
      overflow-wrap: anywhere;
    }

    @media screen {
      body {
        padding: 8mm 0;
      }
      .sheet-page {
        background: #FAF9F7;
        padding: 8mm;
        margin-bottom: 10mm;
        box-shadow: 0 6px 24px rgba(15, 36, 64, 0.1);
        border-radius: 8px;
      }
    }
  </style>
</head>
<body>
  ${pagesHtml}
</body>
</html>
`;

  const outPath = path.join(rootDir, 'qr-codes', 'all-games-qr-cards.html');
  fs.writeFileSync(outPath, html, 'utf8');
  console.log('Wrote', outPath);
}

main();
