# National Mathematics Day 2026 — SESTECH Stall Games

Interactive mathematics games built for **School of Emerging Science and Technology (SESTECH), Gujarat University** for **National Mathematics Day 2026** (22 December 2026).

All 10 games run **100% offline** (local fonts, styles, scripts, and assets) and work on both stall laptops and mobile phones via QR code.

## Games Included (`games/`)

| # | Game | Plain Name | Folder | Topic |
| :--- | :--- | :--- | :--- | :--- |
| 1 | The Black Hole Number | 6174 | `games/6174/index.html` | Number theory (Kaprekar's constant) |
| 2 | Interstellar Time | Time dilation calculator | `games/interstellar-time/index.html` | Ratios and relativity |
| 3 | Birthday Magic Square | 4×4 magic square | `games/birthday-magic-square/index.html` | Magic squares (Ramanujan's construction) |
| 4 | Last Stone Standing | Nim | `games/nim/index.html` | Binary and game theory |
| 5 | Digit Houdini | Hidden digit trick | `games/hidden-digit/index.html` | Divisibility by 9 |
| 6 | Whodunit Square | Flipped card trick | `games/flipped-card/index.html` | Parity |
| 7 | Decktactive | Five-card trick | `games/five-cards/index.html` | Pigeonhole principle and permutations |
| 8 | Beat the Oracle | Mind reader | `games/mind-reader/index.html` | Probability and pattern prediction |
| 9 | Find Me | 21-card trick | `games/21-cards/index.html` | Ordering and elimination |
| 10 | Chaosmos | Chaos game | `games/chaos-game/index.html` | Fractals and iterated functions |

Shared **National Mathematics Day 2026** page: `shared/national-mathematics-day.html`.

## How to Run Each Site

### Option A: Open Directly (No Server Needed)
Double-click any `games/<name>/index.html` file to open it directly in Chrome, Edge, or Firefox. All fonts (`shared/fonts/`) and scripts load locally without internet access.

### Option B: Online Hosting (GitHub Pages)
- **Live Hub (All 10 Games)**: `https://kavishg7.github.io/national-mathematics-day-2026/`
- **Printable QR Sheet**: `https://kavishg7.github.io/national-mathematics-day-2026/qr-codes.html`
- **Standalone QR Files**: `qr-codes/png/` and `qr-codes/svg/` contain pre-generated QR codes for the hub and each individual game. To regenerate them for a custom domain or local Wi-Fi URL:

```powershell
node scripts/generate-qr.js --base http://192.168.1.10:8080/
```

### Option C: Local Wi-Fi Fallback (Zero Internet Needed)
Double-click `serve-stall.bat` (or run `.\serve-stall.ps1` in PowerShell). It detects your laptop's Wi-Fi IPv4 address, prints the phone URLs + local QR sheet link, and starts a static server on port `8080`.

## Running Unit Tests

All game logic is separated into pure functions in `games/<name>/logic.js` with automated tests in `games/<name>/logic.test.js`. Run all 10 suites with Node.js:

```powershell
node --test games\*\logic.test.js
```

## Detailed Mathematical Guide
See [docs/games-mathematics-guide.md](docs/games-mathematics-guide.md) for full steps, proofs, and "Learn the secret" editorial notes for all 10 games.
