/* ==========================================================================
   National Mathematics Day 2026 · Static QR Code Generator (SVG + PNG)
   Usage: node scripts/generate-qr.js [--base https://example.com/repo/]
   ========================================================================== */

'use strict';

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const qrcode = require('../shared/js/qrcode.js');
const catalog = require('../shared/js/games-catalog.js');

function parseArgs(argv) {
  let baseUrl = catalog.GITHUB_PAGES_URL;
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === '--base' && argv[i + 1]) {
      baseUrl = argv[i + 1];
      i += 1;
    }
  }
  baseUrl = String(baseUrl).trim();
  if (!baseUrl.endsWith('/')) {
    baseUrl += '/';
  }
  return { baseUrl };
}

function makeQr(text) {
  const qr = qrcode(0, 'M');
  qr.addData(text);
  qr.make();
  return qr;
}

function buildSvg(text, margin = 4) {
  const qr = makeQr(text);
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
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" ` +
    `width="512" height="512" shape-rendering="crispEdges">\n` +
    `<rect width="${total}" height="${total}" fill="#ffffff"/>\n` +
    `<g fill="#111111">${rects.join('')}</g>\n` +
    `</svg>\n`
  );
}

// Pure-Node grayscale PNG encoder (no native modules)
const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) {
      c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    }
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i += 1) {
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const typeBuf = Buffer.from(type, 'ascii');
  const lenBuf = Buffer.alloc(4);
  lenBuf.writeUInt32BE(data.length, 0);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([lenBuf, typeBuf, data, crcBuf]);
}

function buildPng(text, targetSize = 640, margin = 4) {
  const qr = makeQr(text);
  const count = qr.getModuleCount();
  const totalModules = count + margin * 2;
  const scale = Math.max(8, Math.floor(targetSize / totalModules));
  const width = totalModules * scale;
  const height = width;

  // Grayscale (color type 0, 8-bit) scanlines: 1 filter byte + width bytes per row
  const rowStride = 1 + width;
  const raw = Buffer.alloc(rowStride * height, 255);

  for (let y = 0; y < height; y += 1) {
    const rowStart = y * rowStride;
    raw[rowStart] = 0; // filter type 0 (None)
    const modR = Math.floor(y / scale) - margin;
    if (modR < 0 || modR >= count) continue;

    for (let modC = 0; modC < count; modC += 1) {
      if (qr.isDark(modR, modC)) {
        const xStart = (modC + margin) * scale;
        raw.fill(17, rowStart + 1 + xStart, rowStart + 1 + xStart + scale);
      }
    }
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 0; // color type: grayscale
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const idat = zlib.deflateSync(raw, { level: 9 });

  return Buffer.concat([
    signature,
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', idat),
    pngChunk('IEND', Buffer.alloc(0))
  ]);
}

function main() {
  const { baseUrl } = parseArgs(process.argv.slice(2));
  const rootDir = path.resolve(__dirname, '..');
  const svgDir = path.join(rootDir, 'qr-codes', 'svg');
  const pngDir = path.join(rootDir, 'qr-codes', 'png');

  fs.mkdirSync(svgDir, { recursive: true });
  fs.mkdirSync(pngDir, { recursive: true });

  const entries = [
    { fileBase: '00-all-games-hub', title: 'All 10 Games Hub', url: baseUrl },
    ...catalog.GAMES.map((g) => ({
      fileBase: `${g.number}-${g.slug}`,
      title: g.title,
      url: `${baseUrl}games/${g.slug}/`
    }))
  ];

  for (const item of entries) {
    fs.writeFileSync(path.join(svgDir, `${item.fileBase}.svg`), buildSvg(item.url), 'utf8');
    fs.writeFileSync(path.join(pngDir, `${item.fileBase}.png`), buildPng(item.url));
  }

  console.log(`Generated ${entries.length} SVG and PNG QR codes for ${baseUrl}`);
}

main();
