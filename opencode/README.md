# Binary Calculator

A 16-bit unsigned binary arithmetic calculator and binary↔decimal converter — single-page web app, no frameworks, no build step.

---

## Features

### Calculator (10 operations)
- **Arithmetic:** Add, Subtract, Multiply, Divide (integer floor quotient + remainder)
- **Bitwise:** AND, OR, XOR, NOT (16-bit complement)
- **Shift:** Left Shift, Right Shift (logical/zero-fill)

### Converter
- Binary → Decimal (up to 16 bits)
- Decimal → Binary (0–65535)

---

## How to Use

Open `index.html` in any web browser. No server, no build, no install needed.

```
open index.html
```

---

## File Structure

| File | Purpose |
|------|---------|
| `index.html` | HTML structure, PicoCSS styling (CDN), DOM event wiring |
| `logic.js` | Pure computation — zero DOM interaction, all functions on `window` |
| `tests.js` | Test suite (226 tests), runnable with `node tests.js` |
| `design.md` | Original design specification |
| `review.md` | Code review after implementation |
| `dev_done.md` | Summary of post-review fixes |
| `README.md` | This file |

---

## Architecture Overview

The app is a **two-file SPA**: `logic.js` contains all computation logic with no DOM access, and `index.html` handles all UI via an inline `<script>` block that reads from DOM elements, calls `logic.js` functions, and writes results back to the DOM.

- **`logic.js`** – all functions attached to the global `window` object. Returns structured result objects `{ success, binary, decimal, error }`. Works in both browser (via `window`) and Node.js (via `globalThis`).
- **`index.html`** – loads `logic.js` via `<script src="logic.js">`, then wires click/change event listeners in an inline `<script>` block. Uses [PicoCSS v2](https://picocss.com/) from CDN for styling — no custom CSS file.

```
User input → DOM (index.html) → logic.js function → result object → DOM update (index.html)
```

---

## Supported Operations

| Operation | Select Value | Description | Example |
|-----------|-------------|-------------|---------|
| Add | `add` | Unsigned 16-bit addition | `1010 + 0110 = 10000` (10+6=16) |
| Subtract | `subtract` | Unsigned subtraction (rejects negatives) | `1010 − 0011 = 111` (10−3=7) |
| Multiply | `multiply` | Unsigned multiplication | `1010 × 0011 = 11110` (10×3=30) |
| Divide | `divide` | Integer floor division + remainder | `1010 ÷ 0011 = 11 rem 1` (10÷3=3r1) |
| AND | `and` | Bitwise AND | `1100 AND 1010 = 1000` (12&10=8) |
| OR | `or` | Bitwise OR | `1100 OR 1010 = 1110` (12\|10=14) |
| XOR | `xor` | Bitwise XOR | `1100 XOR 1010 = 110` (12^10=6) |
| NOT | `not` | 16-bit bitwise NOT (B ignored) | `NOT 0000000000001010 = 1111111111110101` (~10&0xFFFF=65525) |
| Left Shift | `shift-left` | Shift Operand A left by n bits (0–15), masked to 16-bit | `0001 << 3 = 1000` (1<<3=8) |
| Right Shift | `shift-right` | Logical (zero-fill) right shift by n bits (0–15) | `10000000 >> 4 = 1000` (128>>>4=8) |

### Converter Operations

| Direction | Example |
|-----------|---------|
| Binary → Decimal | `1111` → `15` |
| Decimal → Binary | `15` → `1111` |

---

## Constraints

- **16-bit unsigned only** — valid input/output range: `0` to `65535` (binary strings ≤ 16 characters)
- **Integer division** — quotient is floor (`Math.floor(a / b)`), remainder available separately
- **No negative results** — subtraction that would produce a negative returns an error
- **No silent overflow** — addition/multiplication exceeding 65535 returns an error
- **Binary inputs** only accept `0` and `1` characters; live-input filtering strips anything else
- **Shift amount** must be 0–15
- **NOT result** always shown as 16 bits (zero-padded); all other results show natural length

---

## Error Handling

The app returns structured errors with human-readable messages for the following cases:

| Code | Condition | Message |
|------|-----------|---------|
| E1 | Operand A is empty | `Operand A is empty` |
| E2 | Operand B is empty (except NOT/shift) | `Operand B is empty` |
| E3 | Operand A has non-binary characters | `Operand A contains invalid binary characters` |
| E4 | Operand B has non-binary characters | `Operand B contains invalid binary characters` |
| E7 | Binary input longer than 16 chars | `Binary input must be 16 characters or fewer` |
| E5/E6 | Value exceeds 65535 (defensive) | `Operand A/B exceeds 16-bit range (0–65535)` |
| E8 | Division by zero | `Cannot divide by zero` |
| E9 | Negative subtraction result | `Result is negative (unsigned only)` |
| E10 | Addition/multiplication overflow | `Result overflow: exceeds 16-bit range` |
| E11 | Invalid shift amount | `Shift amount must be 0–15` |
| E12 | Unknown operation | `Unknown operation: '…'` |
| E13 | Converter: invalid binary | `Invalid binary input for conversion` |
| E14 | Converter: decimal out of range | `Decimal must be 0–65535` |

Errors are displayed in the status line below each section. Success shows `OK`.

---

## Testing

Run the test suite with Node.js:

```bash
node tests.js
```

Output:

```
Passed: 226
Failed: 0
Total:  226

All tests PASSED!
```

The test suite covers:
- All 14 error cases (E1–E14)
- All 10 operations with multiple edge cases
- Boundary values (0, 65535, overflow)
- NOT 16-bit padding verification
- Shift masking behavior
- Converter validation (rejects floats, negatives, out-of-range decimals)
- Whitespace trimming (DOM layer)
- Leading zeros
- Result object shapes

---

## Design Decisions

**Two files, no framework.** The entire app is `index.html` + `logic.js`. No React, Vue, webpack, npm, or build step. This keeps the code trivially testable (logic.js runs in Node.js via `globalThis`), instantly deployable (just open `index.html`), and easy to understand.

**PicoCSS from CDN.** Semantic HTML elements (`<input>`, `<select>`, `<button>`, `<fieldset>`, `<article>`) are auto-styled by PicoCSS v2 with zero custom classes. The only inline CSS is minimal: toggling visibility of the shift-by and remainder groups, and setting monospace fonts on result fields. No external CSS file.

**Pure logic layer.** `logic.js` never touches the DOM. All functions return plain objects. All DOM reads and writes happen in the inline `<script>` inside `index.html`. This separation means `logic.js` is fully testable without a browser.

**Global scope (no ES modules).** Functions are attached to `window` (browser) or `globalThis` (Node) with an IIFE wrapper. This avoids module systems while staying compatible with all environments. A `BinaryCalc` namespace object is also provided.

**`'use strict'` + ES5-compatible.** Uses `var`, no arrow functions, polyfill-safe `isInteger`/`isFinite` helpers, and an IIFE to prevent global pollution.

**Live input filtering.** Binary text fields strip non-`0`/`1` characters on every keystroke and enforce the 16-character limit in real time. The Shift By field appears/disappears based on the selected operation. Operand B is disabled for NOT and shift operations since those ignore it.

---

## Known Limitations

1. **Custom `parseBinary` instead of `parseInt(str, 2)`.** The implementation uses a hand-written bitwise loop rather than the built-in `parseInt`. Both produce identical results for all valid inputs, but the custom function is a deviation from the original design spec. Kept for robustness in older JS engines and full self-containment.

2. **Operand range checks (E5, E6) are unreachable dead code.** Any binary string longer than 16 characters triggers the length check (E7) before the value-range check (E5/E6) can fire, and a ≤16-character binary string can never exceed 65535. These checks are retained as defense-in-depth.

3. **NOT operation pads to exactly 16 bits; all other operations use natural-length output.** This means `NOT 0000000000001010` → `1111111111110101` (16 chars) while `1 + 1` → `10` (2 chars). This is intentional per the design spec.

4. **No keyboard shortcut for Calculate/Convert.** Only button clicks trigger computation. Pressing Enter inside an input will not calculate — it may submit the form depending on browser behavior (there are no `<form>` elements, so nothing happens).
