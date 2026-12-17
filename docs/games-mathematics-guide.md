# National Mathematics Day 2026 — Games Reference, Logic & "Learn the Secret" Review

This document summarizes the **steps**, **mathematical logic**, and **proofs/reasoning** for all **14 games** built for SESTECH, Gujarat University (National Mathematics Day 2026), based on mathematical literature research and verified against the implemented logic in `games/*/logic.js`.

After each game, a dedicated **Recommendation for "Learn the Secret"** section advises whether to keep the current stall-ready explanation as-is (derived from `reference/maths-magic.html` and our interactive step-by-step walkthroughs) or add specific details for professors and students.

---

## 1. Five Cards (`games/five-cards/`)
*Also known as Fitch Cheney's Five-Card Trick.*

### Steps
1. A visitor picks any **5 cards** from a standard 52-card deck.
2. The helper (laptop) finds **two cards of the same suit** and chooses one as the **first card shown** and the other as the **hidden card**, such that the hidden card is **1 to 6 ranks clockwise ahead** of the shown card (`A` follows `K`).
3. The remaining **3 cards** are ordered from lowest to highest (`Low < Middle < High`), breaking rank ties by suit order `♣ < ♦ < ♥ < ♠`.
4. Those 3 cards are dealt in one of 6 permutations encoding the offset `1..6`:
   - `LMH = 1`, `LHM = 2`, `MLH = 3`, `MHL = 4`, `HLM = 5`, `HML = 6`.
5. The partner (human magician) sees the 4 dealt cards, names the 5th card, and presses **Reveal hidden card**.

### Mathematical Logic & Proof
- **Pigeonhole Principle:** With 5 cards ("pigeons") and 4 suits ("pigeonholes"), at least 2 cards must share a suit.
- **Modular Arithmetic (Clock of 13):** On a 13-rank circle (`A, 2, …, K, A`), two distinct ranks `r₁` and `r₂` have clockwise distances `d₁ = (r₂ − r₁) mod 13` and `d₂ = 13 − d₁`. Since `d₁ + d₂ = 13`, one of them is always in `{1, 2, 3, 4, 5, 6}`.
- **Permutations (`3! = 6`):** Three distinct ordered cards have `3! = 6` arrangements, matching the 6 possible clockwise distances with zero ambiguity.

### Recommendation for "Learn the Secret"
- **Verdict: Keep as-is.** Our current section already includes the Pigeonhole Principle, the 13-rank modular clock diagram, the `LMH..HML` table, the suit tie-breaker `♣ < ♦ < ♥ < ♠`, and an interactive 4-step walkthrough that can even inspect the visitor's own last dealt hand. Adding more text would slow down stall visitors.

---

## 2. Nim (`games/nim/`)

### Steps
1. Start with three rows of **3, 5, and 7** stones.
2. Choose who goes first (visitor or laptop).
3. On each turn, take **one or more stones from a single row**; whoever takes the **last stone** wins.
4. The laptop computes the bitwise **XOR** (`Nim-sum`) of the row sizes: if non-zero, it reduces a row to make `XOR = 0`; if already `0`, it takes 1 stone from the largest row.

### Mathematical Logic & Proof (Bouton's Theorem, 1901)
- **Binary XOR (`⊕`):** Write row sizes in binary (`3 = 011₂`, `5 = 101₂`, `7 = 111₂`) and add columns without carry (`011 ⊕ 101 ⊕ 111 = 001 ≠ 0`).
- **Two Fundamental Properties:**
  1. From any position with `Nim-sum = 0`, *every* legal move changes one row, altering at least one bit column and forcing `Nim-sum ≠ 0`.
  2. From any position with `Nim-sum = S ≠ 0`, pick a row whose binary size has a `1` in the highest set bit of `S` and replace that row `P` with `P ⊕ S < P`, restoring `Nim-sum = 0`.
- **Starting Position `[3, 5, 7]`:** Since `XOR = 1`, the first player wins *only with perfect play*, and every winning opening move removes **exactly 1 stone** (leaving `[2, 5, 7]`, `[3, 4, 7]`, or `[3, 5, 6]`).

### Recommendation for "Learn the Secret"
- **Verdict: Keep as-is (optional 1-line attribution).** Our current section already has the binary parity table, the exact `[3, 5, 7]` opening explanation, and the Sprague–Grundy connection. At most, you could add a brief mention of **Charles Bouton (1901)** if professors ask for the historical origin.

---

## 3. Mind Reader (`games/mind-reader/`)
*Inspired by Claude Shannon's 1950 Bell Labs "Mind-Reading Machine" and D. W. Hagelbarger's SEER.*

### Steps
1. The visitor presses **F** or **J** as randomly as possible for 100 presses.
2. Before each press is recorded, the laptop looks at the **previous 4 presses** (`2⁴ = 16` possible contexts) and checks whether **F** or **J** followed that 4-letter window more often in the past.
3. On a tie (or unseen window), the laptop guesses `F` or `J` uniformly at random.
4. Only after scoring hit/miss does the laptop update the count for that 4-press window.
5. Staying strictly **under 50% accuracy after 100 presses** beats the laptop.

### Mathematical Logic & Proof
- **4-Gram Markov Predictor:** By the law of large numbers, a truly memoryless fair coin (`P(F) = P(J) = 0.5`) yields an expected accuracy of `50%` regardless of the predictor.
- **Human Cognitive Bias:** Humans consistently under-produce long streaks (e.g., `FFFF`), over-alternate (`FJFJ`), and respond to recent errors—creating strong conditional dependencies across 4-step windows that typically push prediction accuracy to `55%–70%`.

### Recommendation for "Learn the Secret"
- **Verdict: Keep as-is.** The current explanation covers the 4-press window (`16` contexts), random tie-breaking, why coin-flipping averages `50%`, the sliding-window stepper, and Shannon's 1950 machine cleanly.

---

## 4. Hidden Digit (`games/hidden-digit/`)

### Steps
1. Write any number with **4 or more digits** (e.g., `7412`).
2. Shuffle its digits to form a second number (`1247`) and subtract the smaller from the larger (`7412 − 1247 = 6165`).
3. Circle any digit **except `0`** (`6`) and enter the remaining digits (`165`).
4. The laptop sums the remaining digits (`1 + 6 + 5 = 12`) and subtracts from the next multiple of 9 (`18 − 12 = 6`).

### Mathematical Logic & Proof (Casting Out Nines)
- In base 10, `10ᵏ ≡ 1 (mod 9)` for all `k ≥ 0`. Hence every integer `x` satisfies `x ≡ S(x) (mod 9)`, where `S(x)` is its digit sum.
- Shuffling digits preserves the digit sum: `S(x) = S(y)`, so `x − y ≡ S(x) − S(y) ≡ 0 (mod 9)`.
- Thus the difference is always divisible by `9`, and its digit sum is a multiple of `9`. Knowing all digits except one non-zero digit uniquely determines the missing digit in `{1..9}`. (`0` is excluded because `0 ≡ 9 (mod 9)`.)

### Recommendation for "Learn the Secret"
- **Verdict: Keep as-is.** The current section clearly shows `10 ≡ 1 (mod 9)`, explains why `0` is disallowed, walks through `7412 − 1247 = 6165`, and connects it to ISBN/IBAN/Luhn check digits.

---

## 5. 21 Cards (`games/21-cards/`)
*Analyzed by Joseph Diez Gergonne in 1813.*

### Steps
1. Deal 21 distinct cards row-by-row into **3 columns of 7 cards**.
2. Ask the visitor to mentally pick one card and point to its column.
3. Gather the 3 columns placing the chosen column **in the middle**, and repeat for **3 deals**.
4. The chosen card is always the **11th card** (0-based index `10`).

### Mathematical Logic & Proof
- **Contraction Mapping:** Placing the chosen 7-card column in the middle maps a card at 0-based index `i ∈ {0..20}` to `f(i) = 7 + ⌊i / 3⌋`.
- **Convergence in 3 Steps:**
  - Start: `[0, 20]`
  - After Deal 1: `[7 + ⌊0/3⌋, 7 + ⌊20/3⌋] = [7, 13]` (7 positions)
  - After Deal 2: `[7 + ⌊7/3⌋, 7 + ⌊13/3⌋] = [9, 11]` (3 positions)
  - After Deal 3: `[7 + ⌊9/3⌋, 7 + ⌊11/3⌋] = [10, 10]` (unique fixed point: index `10`, the 11th card!).
- In ternary (base 3), `3³ = 27 > 21`, so 3 choices specify a unique card via radix-style positioning.

### Recommendation for "Learn the Secret"
- **Verdict: Keep as-is (optional 1-line addition).** Our current section already has `i ↦ 7 + ⌊i/3⌋`, base-3 radix sort, and the shrinking-band dots (`21 → 7 → 3 → 1`). Optionally you could add the historical year **(Joseph Diez Gergonne, 1813)** and explicitly show the three intervals `[0..20] → [7..13] → [9..11] → [10]`.

---

## 6. Flipped Card (`games/flipped-card/`)
*Popularized by CS Unplugged as the Card Flip Magic Trick.*

### Steps
1. Visitor sets any dark/light pattern on a **5×5** grid.
2. Laptop adds a **6th column** and **6th row** so every row and column of the resulting **6×6** grid contains an **even** number of dark squares.
3. Visitor flips **one** square anywhere on the 6×6 board (even on the 6th row or 6th column).
4. Laptop scans the rows and columns: exactly one row and one column now have an **odd** count of dark squares, pinpointing the flipped cell.

### Mathematical Logic & Proof (2D Even Parity Code)
- Each border bit is the XOR parity of its 5 data cells; the bottom-right corner `(5, 5)` equals the XOR of row 5 *and* the XOR of column 5 (both equal the XOR of all 25 data bits).
- Flipping one cell `(r, c)` flips the parity of row `r` and column `c` simultaneously from even (`0`) to odd (`1`), leaving every other row and column even.
- This is a single-error-correcting **two-dimensional parity code** (distance `d = 4` when combined with corner parity, capable of locating any 1-bit error).

### Recommendation for "Learn the Secret"
- **Verdict: Keep as-is.** The current explanation, 3-step parity walkthrough, and ECC RAM / QR code link are crisp and ideally paced for a stall.

---

## 7. Birthday Magic Square (`games/birthday-magic-square/`)

### Steps
1. Take any date `DD-MM-CCYY` as four numbers `a = DD`, `b = MM`, `c = CC`, `d = YY` on row 1.
2. Fill rows 2–4 using fixed offsets:
   - Row 1: `a, b, c, d`
   - Row 2: `d+1, c−1, b−3, a+3`
   - Row 3: `b−2, a+2, d+2, c−2`
   - Row 4: `c+1, d−1, a+1, b−1`
3. Every row, column, and main diagonal totals `a + b + c + d`. (For Ramanujan's `22-12-1887`, the magic sum is `139`.)

### Mathematical Logic & Proof
- The underlying symbols `(a, b, c, d)` form a 4×4 grid where each variable appears **once in every row, column, and diagonal**.
- The integer offsets in every row, column, and diagonal sum to **0** (e.g., Row 2: `+1 − 1 − 3 + 3 = 0`, Column 1: `0 + 1 − 2 + 1 = 0`, Main diagonal: `0 − 1 + 2 − 1 = 0`).
- **Extra symmetries:** The 4 corners (`a + d + c+1 + b−1`), the center 2×2 block (`c−1 + b−3 + a+2 + d+2`), and all four 2×2 corner quadrants also sum to `a + b + c + d`!

### Recommendation for "Learn the Secret"
- **Verdict: Optional small addition.** The current section is great and warns honestly about negative/zero entries for early months (`b ≤ 3`). Adding one bullet noting that **the 4 corners, center 2×2, and all four 2×2 quadrants also sum to the magic total** is a neat delight for visiting maths professors.

---

## 8. Coin Bet (Penney) (`games/coin-bet/`)
*Invented by Walter Penney in 1969.*

### Steps
1. Player 1 picks a 3-toss sequence `ABC` of Heads (`H`) and Tails (`T`).
2. Player 2 (laptop) chooses `not(B) A B` (opposite of Player 1's 2nd toss, followed by Player 1's 1st and 2nd tosses).
3. Flip a fair coin repeatedly until one 3-toss pattern appears.

### Mathematical Logic & Proof
- **Markov Chain & Prefix Overlap:** Player 2's pattern ends with `AB`, which overlaps the first two tosses of Player 1's `ABC`. Unless Player 1 hits immediately at the very start or gets an unintercepted suffix, `not(B)AB` appears **one toss before** `ABC` can complete.
- **Exact Win Probabilities (Player 2 vs Player 1):**
  - `THH` vs `HHH`: **7/8 (87.5%)**
  - `HTT` vs `TTT`: **7/8 (87.5%)**
  - `THH` vs `HHT`: **3/4 (75.0%)**
  - `HHT` vs `HTT`: **2/3 (66.7%)**
  - `TTH` vs `THT`: **2/3 (66.7%)** (note: `HTH` vs `THT` is symmetric at `50%`, whereas `TTH` wins `2/3`!)
  - `HHT` vs `HTH`: **2/3 (66.7%)**
  - `TTH` vs `THH`: **2/3 (66.7%)**
  - `HTT` vs `TTH`: **3/4 (75.0%)**
- **Non-transitivity:** `HHT` beats `HTT`, `HTT` beats `TTH`, `TTH` beats `THH`, and `THH` beats `HHT` — a closed cycle like Rock–Paper–Scissors.

### Recommendation for "Learn the Secret"
- **Verdict: Worth one small addition.** Our section already explains the `not(B)AB` overlap rule, the `66.7%–87.5%` odds range, and the non-transitive cycle. Adding the compact **8-row odds table** above into "Learn the secret" makes it easy for students to verify why `HHH` loses `87.5%` while `HTH` loses `66.7%`.

---

## 9. Monty Hall (`games/monty-hall/`)

### Steps
1. Behind 3 doors are 1 prize and 2 empty doors (goats).
2. Visitor picks Door 1.
3. Host (who knows where the prize is) opens one of the other two doors that is guaranteed to be empty.
4. Visitor chooses to **Stay** with Door 1 or **Switch** to the other closed door.

### Mathematical Logic & Proof (Bayes' Theorem)
- Prior probabilities: `P(C₁) = P(C₂) = P(C₃) = 1/3`.
- Suppose visitor picks Door 1 and host opens empty Door 3 (`M₃`):
  - `P(M₃ | C₁) = 1/2` (host may open Door 2 or Door 3)
  - `P(M₃ | C₂) = 1` (host *must* open Door 3)
  - `P(M₃ | C₃) = 0` (host cannot open the prize door)
- By Bayes' Theorem:
  - `P(C₂ | M₃) = (1 · 1/3) / (1/6 + 1/3 + 0) = (1/3) / (1/2) = 2/3`.
  - `P(C₁ | M₃) = 1/3`.
- Switching wins **2/3 (66.7%)** of the time; staying wins **1/3 (33.3%)**.

### Recommendation for "Learn the Secret"
- **Verdict: Optional "Bayes' Theorem" note.** Our current intuitive proof ("right 1/3 initially -> switching wins whenever first pick was wrong = 2/3") is crystal clear for visitors. Adding a compact 3-line Bayes' formula box below it is a great touch for statistics/CS professors without hurting readability.

---

## 10. Cube Root (`games/cube-root/`)

### Steps
1. Given the exact cube of a 2-digit number `11..99` (e.g., `175,616`).
2. Read the **very last digit** (`6`) to get the root's ones digit (`6`).
3. Drop the last 3 digits (`175`) and pick the largest integer cube `≤ 175` (`5³ = 125 ≤ 175 < 216 = 6³`) to get the tens digit (`5` -> `56`).

### Mathematical Logic & Proof
- Expand `(10t + u)³ = 1000t³ + 300t²u + 30tu² + u³`.
- **Ones digit:** Every term except `u³` is a multiple of `10`, so `(10t + u)³ ≡ u³ (mod 10)`. Because `gcd(3, φ(10)) = gcd(3, 4) = 1`, cubing is a bijection on `{0..9}` mod 10 (`0,1,4,5,6,9` stay fixed; `2↔8`, `3↔7`).
- **Tens digit:** `1000t³ ≤ (10t + u)³ < 1000(t + 1)³`. Dividing by `1000` (dropping the last 3 digits) guarantees `t³ ≤ ⌊N / 1000⌋ < (t + 1)³`, uniquely identifying `t`.

### Recommendation for "Learn the Secret"
- **Verdict: Optional 1-line addition.** Adding the explicit binomial expansion `(10t + u)³ = 1000t³ + 300t²u + 30tu² + u³` directly answers *why* we drop the last 3 digits and why only `u³` affects the final digit.

---

## 11. Lightning Sum (`games/lightning-sum/`)

### Steps
1. Visitor picks any two starting numbers `x` and `y`.
2. Build 10 terms by adding the previous two terms (`tₙ = tₙ₋₁ + tₙ₋₂`).
3. Multiply the **7th term** by **11** to get the exact total of all 10 terms instantly.

### Mathematical Logic & Proof
- Express all 10 terms linearly in `x` and `y`:
  - `t₁ = x`, `t₂ = y`, `t₃ = x+y`, `t₄ = x+2y`, `t₅ = 2x+3y`, `t₆ = 3x+5y`, **`t₇ = 5x+8y`**, `t₈ = 8x+13y`, `t₉ = 13x+21y`, `t₁₀ = 21x+34y`.
- Sum of `x`-coefficients: `1 + 0 + 1 + 1 + 2 + 3 + 5 + 8 + 13 + 21 = 55`.
- Sum of `y`-coefficients: `0 + 1 + 1 + 2 + 3 + 5 + 8 + 13 + 21 + 34 = 88`.
- Total `= 55x + 88y = 11(5x + 8y) = 11 × t₇`.

### Recommendation for "Learn the Secret"
- **Verdict: Keep as-is.** The current 3-step algebraic walkthrough already displays all 10 symbolic terms and factors out `55x + 88y = 11(5x + 8y)` clearly.

---

## 12. 6174 (`games/6174/`)
*Discovered by D. R. Kaprekar in 1949.*

### Steps
1. Choose any 4-digit string (`0001`–`9998`) where not all 4 digits are equal.
2. Sort digits descending (`desc`) and ascending (`asc`, keeping leading zeros).
3. Compute `desc − asc`, pad to 4 digits, and repeat until reaching `6174`.

### Mathematical Logic & Proof
- Let digits be `d ≥ c ≥ b ≥ a`. Subtracting gives:
  `999(d − a) + 90(c − b)`.
- Notice the result depends *only* on the two digit gaps `(d − a) ∈ {1..9}` and `(c − b) ∈ {0..9}` (only 55 valid gap pairs, all multiples of 9).
- Mapping the finite directed graph of all 9,990 valid 4-digit numbers shows **every path converges to the unique fixed point `6174` (`7641 − 1467 = 6174`) in at most 7 steps**.

### Recommendation for "Learn the Secret"
- **Verdict: Keep as-is.** The current section covers D. R. Kaprekar (1949), the `999(d−a) + 90(c−b)` reduction to 55 gap states, the 7-step bound, and the `3524` walkthrough cleanly.

---

## 13. Interstellar Time (`games/interstellar-time/`)
*Physics calculated by Kip Thorne for the film Interstellar (2014).*

### Steps
1. Enter your age (equal to a friend's age on Earth) and the number of minutes `m` spent on Miller's planet.
2. Compute Earth years elapsed as `(m / 60) × 7`.
3. Add those years to your Earth friend's age while your own age advances by only `m` minutes.

### Mathematical Logic & Proof
- In General Relativity, proper time `dτ` near a massive body ticks slower than coordinate time `dt` far away; near a non-rotating Schwarzschild black hole `dτ / dt = √(1 − r_s / r)`.
- To sustain a stable orbit with a time-dilation factor of `~61,320×` (`1 hour = 7 Earth years`) without tidal destruction ("spaghettification"), Kip Thorne modeled Gargantua as a **100-million-solar-mass Kerr black hole** spinning near the theoretical maximum (`~99.999999999994%` of max angular momentum), dragging spacetime with the planet.

### Recommendation for "Learn the Secret"
- **Verdict: Optional 2-line physics enrichment.** Adding **Kip Thorne's** name and mentioning why Gargantua must be a **fast-spinning 100-million-solar-mass Kerr black hole** (to keep a close orbit stable without tearing the planet apart) will delight physics and engineering professors while keeping the Play view simple.

---

## 14. Chaos Game (`games/chaos-game/`)
*Formalized via Iterated Function Systems (IFS) by Michael Barnsley (1988).*

### Steps
1. Fix three triangle vertices `V₁, V₂, V₃` and any starting point `P₀`.
2. Repeatedly pick one vertex `V_k` uniformly at random (`p = 1/3`) and plot the midpoint `Pₙ₊₁ = (Pₙ + V_k) / 2`.
3. After several thousand jumps, the **Sierpiński triangle** appears.

### Mathematical Logic & Proof
- Each jump applies one of three **contraction mappings** `f_k(x) = (x + V_k) / 2` with contraction ratio `r = 1/2`.
- Under the **Hutchinson operator** `W(A) = f₁(A) ∪ f₂(A) ∪ f₃(A)` on non-empty compact subsets with the Hausdorff metric, the **Banach Fixed-Point Theorem** guarantees a unique compact attractor `A*` (`W(A*) = A*`), which is the Sierpiński triangle (Hausdorff dimension `log₂ 3 ≈ 1.585`).
- By **ergodic theory / symbolic dynamics** (Barnsley's Chaos Game Theorem), random sampling of `f₁, f₂, f₃` visits a dense orbit on `A*` with probability `1` (after the first few transient jumps if `P₀ ∉ A*`).

### Recommendation for "Learn the Secret"
- **Verdict: Optional 1-line attribution.** Our section already explains contraction mappings, the empty central triangle, Hausdorff dimension `log₂ 3 ≈ 1.585`, and fractal antennas. Naming **Michael Barnsley** and the **Banach Fixed-Point Theorem** adds crisp academic rigor for professors.

---

## Overall Editorial Summary
- **Keep the current structure across all 14 games:** Every game's **Learn the secret** section is deliberately concise for a busy 2-metre exhibition stall and phone QR visitors, while matching the core logic in `reference/maths-magic.html`.
- **High-value optional upgrades (if you want extra depth for professors):**
  1. **Coin Bet:** Add the 8-row probability table (`66.7%`–`87.5%`).
  2. **Monty Hall:** Add the 3-line Bayes' Theorem derivation alongside the intuitive `1/3` vs `2/3` proof.
  3. **Cube Root:** Add the binomial expansion `(10t + u)³ = 1000t³ + 300t²u + 30tu² + u³`.
  4. **Interstellar Time:** Mention Kip Thorne's 100M-solar-mass spinning Kerr black hole explanation.
  5. **Birthday Magic Square:** Mention the 4 corners, center 2×2, and 2×2 quadrants also summing to `139` / `a+b+c+d`.
  6. **Nim / 21 Cards / Chaos Game:** Add brief historical citations (Bouton 1901, Gergonne 1813, Barnsley & Banach Fixed-Point Theorem).
