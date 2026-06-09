# Binary Calculator Web App — Design Document

## 1. Architecture Overview

The application is a **single-page web application (SPA)** composed of exactly two files:

| File | Responsibility |
|------|---------------|
| `index.html` | HTML structure, PicoCSS styling (via CDN), DOM element definitions, inline `<script>` block that wires UI events to functions in `logic.js` |
| `logic.js` | Pure computation logic. Zero DOM interaction. All functions are attached to the global `window` object so `index.html` can call them directly. No ES modules, no bundler, no framework. |

### Dependency

- **[PicoCSS](https://picocss.com/)** loaded from CDN (`https://cdn.jsdelivr.net/npm/@picocss/pico@2/css/pico.min.css`) for basic, semantic styling. PicoCSS auto-styles semantic HTML elements (forms, buttons, tables, etc.) without extra classes.

### File Loading Order

```html
<!-- In index.html <head> -->
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@picocss/pico@2/css/pico.min.css">

<!-- Before closing </body> -->
<script src="logic.js"></script>
<script>
  // Inline event-wiring script
</script>
```

---

## 2. User Interface Layout

The page has a single-column, centered layout (PicoCSS `.container` class). It is split into two distinct sections:

### Section A: Binary Arithmetic Calculator

```
┌──────────────────────────────────────────────┐
│  🧮 Binary Calculator                         │
│  ─────────────────────────────────────────── │
│                                                │
│  Operand A   [  10101100  ]  (max 16 bits)    │
│  Operand B   [  00110011  ]  (max 16 bits)    │
│                                                │
│  Operation   [  Add ▼  ]                      │
│  Shift By    [   1     ]  (only for shifts)    │
│                                                │
│  [ = Calculate ]                               │
│                                                │
│  ── Result ─────────────────────────────────  │
│  Binary:    [ display output here ]            │
│  Decimal:   [ display output here ]            │
│  ────────────────────────────────────────────  │
│  Status:     [ "OK" / error message ]          │
└──────────────────────────────────────────────┘
```

**Key UI elements (with `id` attributes for DOM access):**

| Element | `id` | Type | Notes |
|---------|------|------|-------|
| Operand A input | `operand-a` | `<input type="text">` | Accepts `0` and `1` only. `maxlength="16"`. `placeholder="e.g. 1010"` |
| Operand B input | `operand-b` | `<input type="text">` | Same constraints as Operand A |
| Operation select | `operation` | `<select>` | Dropdown of all supported operations |
| Shift-by input | `shift-by` | `<input type="number">` | Visible only when shift operation selected. `min="0" max="15" value="1"` |
| Calculate button | `calc-btn` | `<button>` | Triggers computation |
| Result binary output | `result-binary` | `<output>` or read-only `<input>` | Displays binary result |
| Result decimal output | `result-decimal` | `<output>` or read-only `<input>` | Displays decimal result |
| Status message | `status-msg` | `<small>` or `<p>` | Shows success indicator or error text |

### Section B: Binary ↔ Decimal Converter

```
┌──────────────────────────────────────────────┐
│  🔄 Binary ↔ Decimal Converter               │
│  ─────────────────────────────────────────── │
│                                                │
│  Binary:   [  input   ]  →  Decimal: [ output ]│
│  Decimal:  [  input   ]  →  Binary:  [ output ]│
│                                                │
│  [  Convert  ]                                 │
│  Status:     [ "OK" / error message ]          │
└──────────────────────────────────────────────┘
```

**Key UI elements:**

| Element | `id` | Type | Notes |
|---------|------|------|-------|
| Binary input | `conv-binary` | `<input type="text">` | `maxlength="16"` |
| Binary→Decimal output | `conv-dec-out` | `<output>` / read-only `<input>` | |
| Decimal input | `conv-decimal` | `<input type="number">` | `min="0" max="65535"` |
| Decimal→Binary output | `conv-bin-out` | `<output>` / read-only `<input>` | |
| Convert button | `conv-btn` | `<button>` | Triggers both conversions at once |
| Converter status | `conv-status` | `<small>` / `<p>` | |

---

## 3. Supported Operations

### 3.1 Arithmetic Operations

| Operation | Select value | Logic | Notes |
|-----------|-------------|-------|-------|
| Addition | `"add"` | `a + b` | Result clamped to 16-bit (0–65535) |
| Subtraction | `"subtract"` | `a - b` | Error if result < 0 (unsigned) |
| Multiplication | `"multiply"` | `a × b` | Error if result > 65535 |
| Division | `"divide"` | `a ÷ b` | Returns quotient (floor). Error on divide-by-zero. Optionally also display remainder. |

### 3.2 Bitwise Operations

| Operation | Select value | Logic | Notes |
|-----------|-------------|-------|-------|
| AND | `"and"` | `a & b` | Bitwise AND of two 16-bit values |
| OR | `"or"` | `a \| b` | Bitwise OR |
| XOR | `"xor"` | `a ^ b` | Bitwise XOR |
| NOT | `"not"` | `~a & 0xFFFF` | Operates on Operand A only. Operand B is ignored. Result is 16-bit bitwise complement. |
| Left Shift | `"shift-left"` | `a << n` | Shift Operand A left by `n` bits (n from `shift-by` input). Result masked to 16-bit. |
| Right Shift | `"shift-right"` | `a >>> n` | Logical (zero-fill) right shift of Operand A by `n` bits. |

### 3.3 Conversion Operations (Section B)

| Direction | Logic |
|-----------|-------|
| Binary → Decimal | `parseInt(binStr, 2)` |
| Decimal → Binary | `decNum.toString(2)` — padded to display full width (but no forced zero-padding; show natural length) |

---

## 4. Data Flow

### 4.1 Calculate Flow (Section A)

```
User types binary strings into Operand A and Operand B
         │
         ▼
User selects an operation from <select>
         │
         ▼
User clicks [= Calculate]
         │
         ▼
  ┌──────────────────────────────────────┐
  │ 1. Read values from DOM:             │
  │    a = operand-a.value.trim()        │
  │    b = operand-b.value.trim()        │
  │    op = operation.value              │
  │    shift = shift-by.value (if shift) │
  │                                      │
  │ 2. Call calculate(a, b, op, shift)   │
  │    from logic.js                     │
  │                                      │
  │ 3. Inside calculate():               │
  │    a. Validate a and b are valid     │
  │       binary strings                 │
  │    b. Convert binary → decimal int   │
  │    c. Check 16-bit bounds            │
  │    d. Perform selected operation     │
  │    e. Check result constraints       │
  │    f. Convert result → binary string │
  │    g. Return result object           │
  │                                      │
  │ 4. Back in index.html event handler: │
  │    - If result.success:              │
  │        Update result-binary.value    │
  │        Update result-decimal.value   │
  │        Set status-msg to "OK"        │
  │    - If !result.success:             │
  │        Clear result fields           │
  │        Set status-msg to error text  │
  └──────────────────────────────────────┘
```

### 4.2 Converter Flow (Section B)

```
User enters value in either Binary field OR Decimal field
         │
         ▼
User clicks [Convert]
         │
         ▼
  ┌──────────────────────────────────────┐
  │ 1. Read binary input value           │
  │    If non-empty:                     │
  │      Call binaryToDecimal(binStr)    │
  │      Write result to conv-dec-out    │
  │    If error: show in conv-status     │
  │                                      │
  │ 2. Read decimal input value          │
  │    If non-empty:                     │
  │      Call decimalToBinary(decStr)    │
  │      Write result to conv-bin-out    │
  │    If error: show in conv-status     │
  └──────────────────────────────────────┘
```

**Key design principle:** `logic.js` never touches the DOM. All DOM read/write happens inside the inline `<script>` in `index.html`. This keeps `logic.js` testable and reusable.

---

## 5. Algorithm Details

### 5.1 Binary String → Decimal Integer Conversion

All binary inputs are strings like `"1010"` or `"00001111"`. Conversion is done via JavaScript's built-in `parseInt`:

```js
const decimal = parseInt(binaryStr, 2);
```

Leading zeros are allowed (e.g., `"00001010"` → `10`). Empty string is invalid.

### 5.2 Operation Computation

All operations are performed on the **decimal integer** representation (JavaScript `Number`) using standard arithmetic/bitwise operators:

```js
let result;
switch (operation) {
  case 'add':        result = a + b; break;
  case 'subtract':   result = a - b; break;
  case 'multiply':   result = a * b; break;
  case 'divide':     result = Math.floor(a / b); break;  // integer division
  case 'and':        result = a & b; break;
  case 'or':         result = a | b; break;
  case 'xor':        result = a ^ b; break;
  case 'not':        result = (~a) & 0xFFFF; break;
  case 'shift-left':  result = (a << shiftBy) & 0xFFFF; break;
  case 'shift-right': result = a >>> shiftBy; break;  // zero-fill right shift
}
```

### 5.3 Decimal → Binary String Conversion

```js
const binaryStr = result.toString(2);
```

For NOT and shift operations, the 16-bit mask (`& 0xFFFF`) ensures the result stays as a 16-bit unsigned number before converting to binary. The binary output may be fewer than 16 digits (no zero-padding unless explicitly requested). Leading zeros are stripped naturally by `toString(2)`.

### 5.4 16-Bit Unsigned Constraint

- **Valid range for inputs:** 0 through 65535 (inclusive), i.e., binary strings up to 16 bits long.
- **Valid range for results:** 0 through 65535 (inclusive).
- **Overflow handing for arithmetic:**
  - Addition: if `a + b > 65535` → overflow error
  - Subtraction: if `a - b < 0` → negative result error
  - Multiplication: if `a * b > 65535` → overflow error
- **Bitwise operations:** naturally stay within 16-bit range due to `& 0xFFFF` masking.

---

## 6. Error Handling

### 6.1 Error Cases

| # | Condition | Error Message | Logic Affected |
|---|-----------|---------------|----------------|
| E1 | Operand A is empty | `"Operand A is empty"` | All arithmetic & bitwise |
| E2 | Operand B is empty | `"Operand B is empty"` | All except NOT |
| E3 | Operand A contains non-binary characters | `"Operand A contains invalid binary characters"` | All |
| E4 | Operand B contains non-binary characters | `"Operand B contains invalid binary characters"` | All except NOT |
| E5 | Operand A exceeds 16-bit range (> 65535) | `"Operand A exceeds 16-bit range (0–65535)"` | All |
| E6 | Operand B exceeds 16-bit range | `"Operand B exceeds 16-bit range (0–65535)"` | All except NOT |
| E7 | Binary input is longer than 16 characters | `"Binary input must be 16 characters or fewer"` | All |
| E8 | Division by zero | `"Cannot divide by zero"` | Division |
| E9 | Subtraction result is negative | `"Result is negative (unsigned only)"` | Subtraction |
| E10 | Result exceeds 16-bit range (overflow) | `"Result overflow: exceeds 16-bit range"` | Addition, Multiplication |
| E11 | Invalid shift amount (not a number, < 0, or > 15) | `"Shift amount must be 0–15"` | Left/Right Shift |
| E12 | Unrecognized operation | `"Unknown operation: '{op}'"` | All |
| E13 | Converter: invalid binary input | `"Invalid binary input for conversion"` | binToDec |
| E14 | Converter: invalid decimal input (not a number, negative, > 65535) | `"Decimal must be 0–65535"` | decToBin |

### 6.2 Validation Order

The `calculate()` function validates inputs in this order and returns on the **first** error encountered:

1. Check operation is recognized → E12
2. If not NOT: check B is non-empty → E2
3. If not NOT: check B has only `0`/`1` chars → E4
4. If not NOT: check B length ≤ 16 → E7
5. If not NOT: check B ≤ 65535 → E6
6. Check A is non-empty → E1
7. Check A has only `0`/`1` chars → E3
8. Check A length ≤ 16 → E7
9. Check A ≤ 65535 → E5
10. For shift: validate shift-by → E11
11. Perform computation
12. For division: check b !== 0 → E8
13. Check result ≥ 0 → E9
14. Check result ≤ 65535 → E10

### 6.3 Error Object Shape

Whenever an error occurs, functions return:

```js
{ success: false, binary: null, decimal: null, error: "Error message string" }
```

Successful results return:

```js
{ success: true, binary: "1101", decimal: 13, error: null }
```

For division, include an additional `remainder` field:

```js
{ success: true, binary: "11", decimal: 3, remainder: 1, error: null }
```

---

## 7. Public API — `logic.js` Function Signatures

All functions are defined as global-scope functions (attached to `window`) so that `index.html` can call them without any import/export syntax.

### 7.1 Core Calculation

```js
/**
 * Performs a binary arithmetic or bitwise operation.
 * 
 * @param {string} operandA - Binary string for operand A (e.g., "1010")
 * @param {string} operandB - Binary string for operand B (e.g., "0011")
 * @param {string} operation - Operation identifier:
 *        "add" | "subtract" | "multiply" | "divide" |
 *        "and" | "or" | "xor" | "not" |
 *        "shift-left" | "shift-right"
 * @param {number|string} [shiftBy=0] - Number of bit positions to shift (only for shift ops)
 * 
 * @returns {{
 *   success: boolean,
 *   binary: string|null,
 *   decimal: number|null,
 *   remainder: number|undefined,
 *   error: string|null
 * }}
 */
function calculate(operandA, operandB, operation, shiftBy)
```

### 7.2 Validation Functions

```js
/**
 * Checks if a string is a valid binary representation.
 * Returns true for strings containing only '0' and '1' (non-empty).
 * 
 * @param {string} str
 * @returns {boolean}
 */
function isValidBinary(str)

/**
 * Checks if a number is within the 16-bit unsigned range [0, 65535].
 * 
 * @param {number} num
 * @returns {boolean}
 */
function isWithin16Bit(num)

/**
 * Validates a binary string: non-empty, only 0/1, ≤ 16 chars, ≤ 65535.
 * Returns an error string if invalid, or null if valid.
 * 
 * @param {string} str
 * @param {string} label - Human-readable label for error messages (e.g., "Operand A")
 * @returns {string|null} - Error message or null
 */
function validateBinaryInput(str, label)
```

### 7.3 Converter Functions

```js
/**
 * Converts a binary string to a decimal number string.
 * 
 * @param {string} binaryStr - Binary string (e.g., "1111")
 * @returns {{ success: boolean, decimal: number|null, error: string|null }}
 */
function binaryToDecimal(binaryStr)

/**
 * Converts a decimal number (or numeric string) to a binary string.
 * 
 * @param {string|number} decimalInput - Decimal value (e.g., 15 or "15")
 * @returns {{ success: boolean, binary: string|null, error: string|null }}
 */
function decimalToBinary(decimalInput)
```

### 7.4 Individual Operation Functions (Optional but Recommended)

These are the internal building blocks that `calculate()` delegates to. Making them public allows independent testing and potential reuse:

```js
function addBinary(a, b)       // → { success, binary, decimal, error }
function subtractBinary(a, b)  // → { success, binary, decimal, error }
function multiplyBinary(a, b)  // → { success, binary, decimal, error }
function divideBinary(a, b)    // → { success, binary, decimal, remainder?, error }
function andBinary(a, b)       // → { success, binary, decimal, error }
function orBinary(a, b)        // → { success, binary, decimal, error }
function xorBinary(a, b)       // → { success, binary, decimal, error }
function notBinary(a)          // → { success, binary, decimal, error }
function shiftLeftBinary(a, n) // → { success, binary, decimal, error }
function shiftRightBinary(a, n)// → { success, binary, decimal, error }
```

Each of these takes already-validated decimal integers (`a`, `b`, `n`) and returns the result object. This separation keeps `calculate()` clean:

```
calculate() → validates inputs → calls specific op function → returns result
```

### 7.5 Complete Exported API Summary

```js
// Exposed on window:
window.calculate
window.isValidBinary
window.isWithin16Bit
window.validateBinaryInput
window.binaryToDecimal
window.decimalToBinary

// Optional individual operations (also exposed):
window.addBinary
window.subtractBinary
window.multiplyBinary
window.divideBinary
window.andBinary
window.orBinary
window.xorBinary
window.notBinary
window.shiftLeftBinary
window.shiftRightBinary
```

---

## 8. `index.html` — DOM Event Wiring Specification

### 8.1 HTML Structure (Minimal Skeleton)

```html
<!DOCTYPE html>
<html lang="en" data-theme="light">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Binary Calculator</title>
  <link rel="stylesheet"
        href="https://cdn.jsdelivr.net/npm/@picocss/pico@2/css/pico.min.css">
</head>
<body>
  <main class="container">

    <!-- Section A: Calculator -->
    <section>
      <h2>Binary Calculator</h2>
      <!-- form with inputs as specified in layout section -->
    </section>

    <hr>

    <!-- Section B: Converter -->
    <section>
      <h2>Binary ↔ Decimal Converter</h2>
      <!-- form with inputs as specified in layout section -->
    </section>

  </main>

  <script src="logic.js"></script>
  <script>
    // Inline event wiring (see 8.2 below)
  </script>
</body>
</html>
```

### 8.2 Event Listeners

The inline `<script>` block at the bottom of `index.html` should contain:

```js
// ── SECTION A: Calculator ──────────────────────────────

document.getElementById('calc-btn').addEventListener('click', function () {
  const a = document.getElementById('operand-a').value.trim();
  const b = document.getElementById('operand-b').value.trim();
  const op = document.getElementById('operation').value;
  const shift = document.getElementById('shift-by').value;

  // If operation is NOT or shift, operand B may be ignored — 
  // but we still pass it; calculate() handles ignoring it.
  const result = window.calculate(a, b, op, shift);

  if (result.success) {
    document.getElementById('result-binary').value = result.binary;
    document.getElementById('result-decimal').value = String(result.decimal);
    if (result.remainder !== undefined) {
      // Optionally display remainder in status or a dedicated field
    }
    document.getElementById('status-msg').textContent = 'OK';
    document.getElementById('status-msg').className = 'success';
  } else {
    document.getElementById('result-binary').value = '';
    document.getElementById('result-decimal').value = '';
    document.getElementById('status-msg').textContent = result.error;
    document.getElementById('status-msg').className = 'error';
  }
});

// ── Show/hide shift-by input based on operation ─────────

document.getElementById('operation').addEventListener('change', function () {
  const op = this.value;
  const shiftGroup = document.getElementById('shift-group');
  if (op === 'shift-left' || op === 'shift-right') {
    shiftGroup.style.display = 'block';
  } else {
    shiftGroup.style.display = 'none';
  }
});

// ── SECTION B: Converter ────────────────────────────────

document.getElementById('conv-btn').addEventListener('click', function () {
  const binInput = document.getElementById('conv-binary').value.trim();
  const decInput = document.getElementById('conv-decimal').value.trim();
  let hasError = false;

  // Binary → Decimal
  if (binInput !== '') {
    const result = window.binaryToDecimal(binInput);
    if (result.success) {
      document.getElementById('conv-dec-out').value = String(result.decimal);
    } else {
      document.getElementById('conv-dec-out').value = '';
      document.getElementById('conv-status').textContent = result.error;
      hasError = true;
    }
  } else {
    document.getElementById('conv-dec-out').value = '';
  }

  // Decimal → Binary
  if (decInput !== '') {
    const result = window.decimalToBinary(decInput);
    if (result.success) {
      document.getElementById('conv-bin-out').value = result.binary;
    } else {
      document.getElementById('conv-bin-out').value = '';
      document.getElementById('conv-status').textContent = result.error;
      hasError = true;
    }
  } else {
    document.getElementById('conv-bin-out').value = '';
  }

  if (!hasError) {
    document.getElementById('conv-status').textContent = 'OK';
  }
});
```

### 8.3 Input Validation on Keystroke (Optional Enhancement)

To improve UX, add `input` event listeners on the binary fields that strip or reject non-binary characters in real time:

```js
document.querySelectorAll('input[data-binary]').forEach(function (input) {
  input.addEventListener('input', function () {
    // Remove any character that is not 0 or 1
    this.value = this.value.replace(/[^01]/g, '');
    // Enforce max 16 characters
    if (this.value.length > 16) {
      this.value = this.value.slice(0, 16);
    }
  });
});
```

Add `data-binary` attribute to `#operand-a`, `#operand-b`, and `#conv-binary` inputs.

---

## 9. Edge Cases to Test

### Input Validation

| # | Test Case | Expected Outcome |
|---|-----------|-----------------|
| T1 | Empty Operand A with valid Operand B and "add" | Error: "Operand A is empty" |
| T2 | Empty Operand B with valid Operand A and "add" | Error: "Operand B is empty" |
| T3 | Operand A = `"102"` (contains non-binary char) | Error: invalid binary characters |
| T4 | Operand A = `"abc"` | Error: invalid binary characters |
| T5 | Operand A = `""` (empty string or only spaces) | Error: empty input |
| T6 | Operand A = `"11111111111111111"` (17 bits) | Error: exceeds 16 characters |
| T7 | Operand A = `"1111111111111111"` (16 ones = 65535) | Valid (boundary) |
| T8 | Operand A = `"10000000000000000"` (17 bits, value 65536) | Error: exceeds range |

### Arithmetic

| # | Test Case | Expected Outcome |
|---|-----------|-----------------|
| T9 | `"0001"` + `"0001"` → `"10"`, decimal `2` | Pass |
| T10 | `"1111111111111111"` + `"1"` → overflow | Error: overflow |
| T11 | `"1010"` - `"0011"` → `"111"`, decimal `7` | Pass |
| T12 | `"0011"` - `"1010"` → negative | Error: negative result |
| T13 | `"1010"` × `"0011"` → `"11110"`, decimal `30` | Pass |
| T14 | `"1000000000000000"` × `"10"` → overflow | Error: overflow |
| T15 | `"1010"` ÷ `"0011"` → quotient `"11"` (3), remainder `1` | Pass |
| T16 | `"1010"` ÷ `"0"` | Error: divide by zero |
| T17 | `"1"` ÷ `"10"` → quotient `"0"` (0), remainder `1` | Pass (floor division) |

### Bitwise Operations

| # | Test Case | Expected Outcome |
|---|-----------|-----------------|
| T18 | `"1100"` AND `"1010"` → `"1000"`, decimal `8` | Pass |
| T19 | `"1100"` OR `"1010"` → `"1110"`, decimal `14` | Pass |
| T20 | `"1100"` XOR `"1010"` → `"110"`, decimal `6` | Pass |
| T21 | NOT `"0000000000001010"` → `"1111111111110101"`, decimal `65525` | Pass (16-bit complement) |
| T22 | `"0000000000000001"` L-shift `3` → `"1000"`, decimal `8` | Pass |
| T23 | `"1000000000000000"` L-shift `1` → `"0"`, decimal `0` (MSB shifts out due to mask) | Pass (16-bit overflow wraps) |
| T24 | `"10000000"` R-shift `4` → `"1000"`, decimal `8` | Pass |
| T25 | Shift count = `0` | Valid (no change to operand) |
| T26 | Shift count = `16` | Error: shift amount must be 0–15 |

### NOT Operation Specifics

| # | Test Case | Expected Outcome |
|---|-----------|-----------------|
| T27 | NOT with Operand B empty | Still works; B is ignored |
| T28 | NOT with Operand B non-empty | Still works; B is ignored |

### Converter

| # | Test Case | Expected Outcome |
|---|-----------|-----------------|
| T29 | Binary `"1111"` → Decimal `15` | Pass |
| T30 | Binary `"0000"` → Decimal `0` | Pass |
| T31 | Binary `"abcd"` → error | Error: invalid binary |
| T32 | Binary `"1111111111111111"` → Decimal `65535` | Pass (boundary) |
| T33 | Decimal `15` → Binary `"1111"` | Pass |
| T34 | Decimal `0` → Binary `"0"` | Pass |
| T35 | Decimal `65535` → Binary `"1111111111111111"` | Pass |
| T36 | Decimal `65536` → error | Error: exceeds range |
| T37 | Decimal `-1` → error | Error: must be 0–65535 |
| T38 | Decimal `3.5` → error or truncation | Error: not an integer |
| T39 | Both converter inputs empty → click Convert | No errors, no outputs |
| T40 | Only one converter input filled | Only that conversion runs |

### Edge/Boundary Cases

| # | Test Case | Expected Outcome |
|---|-----------|-----------------|
| T41 | Operand A = `"0"`, Operand B = `"0"`, any op | Result `0` or handled correctly |
| T42 | Leading zeros: `"00001010"` + `"00000010"` | Correctly parsed as 10 + 2 = 12 |
| T43 | Very long leading zeros: `"0000000000000000"` | Parsed as 0 |
| T44 | Negative shift amount (via devtools or manual input circumvention) | Error: invalid shift |
| T45 | Whitespace around input: `"  1010  "` | Trimmed before processing |

---

## 10. Implementation Notes for the Developer Agent

### 10.1 File Placement

Both files go in the project root:

```
/Users/dm/indiehacking/binary-calc-2/
├── index.html
└── logic.js
```

### 10.2 PicoCSS Version

Use PicoCSS v2 (latest stable at time of writing):

```
https://cdn.jsdelivr.net/npm/@picocss/pico@2/css/pico.min.css
```

### 10.3 Styling Conventions

- Use semantic PicoCSS elements: `<input>`, `<select>`, `<button>`, `<output>`, `<fieldset>`, `<legend>`, `<small>`, `<mark>` for status.
- Group related inputs in `<fieldset>` tags for PicoCSS automatic styling.
- Use `<article>` or `<section>` for the two major sections.
- Use a horizontal rule `<hr>` between the two sections.
- Use PicoCSS grid or simple `<div>` layouts — no external CSS file needed.

### 10.4 JavaScript Conventions

- Use `'use strict';` at the top of `logic.js`.
- Prefer `const` and `let` over `var`.
- All functions on `window` object or declared at top scope.
- No external JS dependencies.
- No `console.log` statements in final code (dev-only).
- Use JSDoc comments for all public functions.

### 10.5 Result Display Format

- Binary results: show as-is from `toString(2)` (no forced padding to 16 bits, except for NOT which should show 16 bits because the complement of a small number produces leading 1s).
- Decimal results: show as plain integer (e.g., `13` not `13.0`).
- Division: display quotient in the main result fields; display remainder in the status message or a separate `<output>` element with id `result-remainder`.

### 10.6 NOT Operation Special Behavior

When the user selects "NOT" from the dropdown:
- The Operand B input should be visually disabled or greyed out (via JavaScript when operation changes).
- The `calculate()` function ignores the `operandB` parameter when operation is `"not"`.
- NOT of `"1010"` should produce `"1111111111110101"` (16-bit complement), not just `"0101"` — this is the 16-bit bitwise NOT: `(~value) & 0xFFFF`.

### 10.7 Shift Operation Display

When the user selects "shift-left" or "shift-right":
- The shift-by input group becomes visible.
- The shift-by input defaults to `1`, with `min="0"` and `max="15"`.
- Results are masked to 16-bit (`& 0xFFFF` for left shift, `>>>` for right shift which is naturally within range).

---

## 11. Summary of Constraints

| Constraint | Value |
|-----------|-------|
| Maximum input bits | 16 |
| Valid decimal range | 0 – 65,535 |
| Output format | Binary string (no forced padding except NOT) + decimal integer |
| Division | Integer (floor) quotient + remainder |
| Negative results | Not allowed (unsigned arithmetic) |
| Overflow handling | Error returned, no silent wrapping (except for shift/bitwise ops which mask naturally) |
| File count | Exactly 2 files: `index.html` + `logic.js` |
| CSS | PicoCSS from CDN only |
