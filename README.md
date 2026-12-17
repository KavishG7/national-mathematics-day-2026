# National Mathematics Day 2026 — SESTECH Stall Games

Interactive mathematics games built for **School of Emerging Science and Technology (SESTECH), Gujarat University** for **National Mathematics Day 2026** (22 December 2026).

All 14 games run **100% offline** (local fonts, styles, scripts, and assets) and work on both stall laptops and mobile phones via QR code.

## Games Included (`games/`)

| Game | Folder | Topic |
| :--- | :--- | :--- |
| Five Cards | `games/five-cards/index.html` | Pigeonhole Principle & permutations |
| Nim | `games/nim/index.html` | Binary Nim-sum (XOR) strategy |
| Mind Reader | `games/mind-reader/index.html` | 4-press Markov prediction |
| Hidden Digit | `games/hidden-digit/index.html` | Casting out nines (mod 9) |
| 21 Cards | `games/21-cards/index.html` | Base-3 positioning |
| Flipped Card | `games/flipped-card/index.html` | 2D even-parity error detection |
| Birthday Magic Square | `games/birthday-magic-square/index.html` | Ramanujan 4×4 magic square formula |
| Coin Bet (Penney) | `games/coin-bet/index.html` | Non-transitive coin probabilities |
| Monty Hall | `games/monty-hall/index.html` | Conditional probability |
| Cube Root | `games/cube-root/index.html` | Mental 2-digit cube root shortcut |
| Lightning Sum | `games/lightning-sum/index.html` | Fibonacci 10-term sum identity |
| 6174 | `games/6174/index.html` | Kaprekar's constant |
| Interstellar Time | `games/interstellar-time/index.html` | Gravitational time dilation |
| Chaos Game | `games/chaos-game/index.html` | Iterated Function Systems & Sierpiński triangle |

Shared **National Mathematics Day 2026** page: `shared/national-mathematics-day.html`.

## How to Run Each Site

### Option A: Open Directly (No Server Needed)
Double-click any `games/<name>/index.html` file to open it directly in Chrome, Edge, or Firefox. All fonts (`shared/fonts/`) and scripts load locally without internet access.

### Option B: Online Hosting (GitHub Pages)
- **Live Hub (All 14 Games)**: `https://kavish7715.github.io/national-mathematics-day-2026/`
- **Printable QR Sheet**: `https://kavish7715.github.io/national-mathematics-day-2026/qr-codes.html`
- **Standalone QR Files**: `qr-codes/png/` and `qr-codes/svg/` contain pre-generated QR codes for the hub and each individual game. To regenerate them for a custom domain or local Wi-Fi URL:

```powershell
node scripts/generate-qr.js --base http://192.168.1.10:8080/
```

### Option C: Local Wi-Fi Fallback (Zero Internet Needed)
Double-click `serve-stall.bat` (or run `.\serve-stall.ps1` in PowerShell). It detects your laptop's Wi-Fi IPv4 address, prints the phone URLs + local QR sheet link, and starts a static server on port `8080`.

## Running Unit Tests

All game logic is separated into pure functions in `games/<name>/logic.js` with automated tests in `games/<name>/logic.test.js`. Run all 14 suites with Node.js:

```powershell
node --test games\*\logic.test.js
```

## Detailed Mathematical Guide
See [docs/games-mathematics-guide.md](docs/games-mathematics-guide.md) for full steps, proofs, and "Learn the secret" editorial notes for all 14 games.
