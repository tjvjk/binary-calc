# Binary Calculator — Design Specification

**Version:** 1.0  
**Date:** 2026-06-08  
**Audience:** All agents (logic implementer, UI implementer, tester)

---

## 1. Supported Operations

### 1.1 Binary Arithmetic

| Name | Symbol | Description |
|------|--------|-------------|
| Add | `+` | Adds two 16-bit unsigned integers. Result wraps around mod 65536 on overflow. |
| Subtract | `-` | Subtracts the second operand from the first. Result wraps around mod 65536 on underflow (i.e., underflow produces a large positive number via mod). |
| Multiply | `*` | Multiplies two 16-bit unsigned integers. Result wraps around mod 65536 on overflow. |
| Divide | `/` | Integer division (floor) of the first operand by the second. Division by zero is an error, not a numeric result. Remainder is discarded. |

### 1.2 Bitwise Operations

| Name | Symbol | Description |
|------|--------|-------------|
| AND | `&` | Bitwise AND of corresponding bits of both operands. |
| OR | `\|` | Bitwise OR of corresponding bits of both operands. |
| XOR | `^` | Bitwise XOR (exclusive OR) of corresponding bits of both operands. |
| NOT | `~` | Bitwise NOT (one's complement) of a single operand, computed over 16 bits. All 0 bits become 1, all 1 bits become 0. NOT is a unary operation — only operand A is used; operand B is ignored. |

### 1.3 Shift Operations

| Name | Symbol | Description |
|------|--------|-------------|
| Left Shift | `<<` | Shifts operand A left by N bit positions, where N is the decimal value of operand B. Vacated low-order bits are filled with 0. Result is truncated to 16 bits (mod 65536). |
| Right Shift | `>>` | Logical right shift of operand A by N positions (N is the decimal value of operand B). Vacated high-order bits are filled with 0 (unsigned shift). Result is truncated to 16 bits. |

---

## 2. Input Format

### 2.1 Accepted Values

- Operands are **binary strings** composed exclusively of the characters `0` and `1`.
- Minimum length: **1 character** (i.e., `"0"` and `"1"` are valid).
- Maximum length: **16 characters**.
- Leading zeros are permitted and must not cause errors (e.g., `"0001010"` is valid and equals `"1010"`).
- The empty string `""` is invalid.
- Any character other than `0` or `1` makes the input invalid.
- Whitespace anywhere in the string makes the input invalid.

### 2.2 Operand Usage by Operation

| Operation | Operand A | Operand B |
|-----------|-----------|-----------|
| Add | required | required |
| Subtract | required | required |
| Multiply | required | required |
| Divide | required (dividend) | required (divisor) |
| AND | required | required |
| OR | required | required |
| XOR | required | required |
| NOT | required | ignored (may be empty or absent) |
| Left Shift | required (value) | required (shift amount) |
| Right Shift | required (value) | required (shift amount) |

For operations where operand B is listed as "required", providing an empty or invalid operand B must produce a validation error.

---

## 3. Output Format

Every successful operation returns a plain JavaScript object with exactly two fields:

```js
{
  binary: string,   // result as a binary string, zero-padded to exactly 16 characters
  decimal: number   // result as an unsigned integer (0–65535)
}
```

### 3.1 Rules

- `binary` is always exactly 16 characters long, padded on the left with `0` characters.
- `decimal` is always a non-negative integer in the range `[0, 65535]`.
- Example: the result of adding `"0011"` and `"0101"` (3 + 5 = 8) is:
  ```js
  { binary: "0000000000001000", decimal: 8 }
  ```

---

## 4. Function Signatures — logic.js

All functions are pure (no side effects, no global state). The file exports each function individually.

**Constraint:** `parseInt`, `toString(2)`, and `Number()` with a radix argument are forbidden. All binary-to-integer and integer-to-binary conversions must use only bitwise operators and arithmetic.

### 4.1 Helper Functions

```js
/**
 * Converts a valid binary string to an unsigned integer.
 * Uses only bit shifting and bitwise OR — no parseInt.
 *
 * @param {string} binStr - A validated binary string (1–16 chars, only '0'/'1').
 * @returns {number} - Integer value in [0, 65535].
 */
function binaryStringToInt(binStr)
```

```js
/**
 * Converts an unsigned integer to a 16-character zero-padded binary string.
 * Uses only bitwise operators — no toString(2).
 *
 * @param {number} n - An integer in [0, 65535].
 * @returns {string} - Exactly 16-character binary string.
 */
function intToBinaryString(n)
```

```js
/**
 * Validates a single binary string operand.
 * Returns null on success, or a descriptive error message string on failure.
 *
 * Checks:
 *   - Is a string type
 *   - Is not empty
 *   - Contains only '0' and '1' characters
 *   - Is at most 16 characters long
 *
 * @param {string} value - The raw input string to validate.
 * @returns {string|null} - null if valid, error message string if invalid.
 */
function validate(value)
```

```js
/**
 * Wraps a raw integer result to the 16-bit unsigned range [0, 65535].
 * Equivalent to ((n % 65536) + 65536) % 65536 to handle negative values.
 *
 * @param {number} n - Any integer (may be negative or > 65535).
 * @returns {number} - Integer in [0, 65535].
 */
function wrapUint16(n)
```

```js
/**
 * Packages a numeric result into the standard output object.
 *
 * @param {number} n - An integer in [0, 65535].
 * @returns {{ binary: string, decimal: number }}
 */
function makeResult(n)
```

### 4.2 Arithmetic Operation Functions

Each function accepts two binary string operands. All return the standard result object on success, or throw an `Error` with a descriptive message on failure.

```js
/**
 * Adds two binary string operands.
 * Overflow wraps mod 65536.
 *
 * @param {string} a - Binary string operand A.
 * @param {string} b - Binary string operand B.
 * @returns {{ binary: string, decimal: number }}
 * @throws {Error} If either operand is invalid.
 */
function add(a, b)
```

```js
/**
 * Subtracts operand B from operand A.
 * Underflow wraps mod 65536 (result is always non-negative).
 *
 * @param {string} a - Binary string operand A (minuend).
 * @param {string} b - Binary string operand B (subtrahend).
 * @returns {{ binary: string, decimal: number }}
 * @throws {Error} If either operand is invalid.
 */
function subtract(a, b)
```

```js
/**
 * Multiplies two binary string operands.
 * Overflow wraps mod 65536.
 *
 * @param {string} a - Binary string operand A.
 * @param {string} b - Binary string operand B.
 * @returns {{ binary: string, decimal: number }}
 * @throws {Error} If either operand is invalid.
 */
function multiply(a, b)
```

```js
/**
 * Divides operand A by operand B using integer (floor) division.
 * Remainder is discarded.
 *
 * @param {string} a - Binary string operand A (dividend).
 * @param {string} b - Binary string operand B (divisor).
 * @returns {{ binary: string, decimal: number }}
 * @throws {Error} If either operand is invalid, or if B represents zero (division by zero).
 */
function divide(a, b)
```

### 4.3 Bitwise Operation Functions

```js
/**
 * Computes the bitwise AND of operands A and B.
 *
 * @param {string} a - Binary string operand A.
 * @param {string} b - Binary string operand B.
 * @returns {{ binary: string, decimal: number }}
 * @throws {Error} If either operand is invalid.
 */
function bitwiseAnd(a, b)
```

```js
/**
 * Computes the bitwise OR of operands A and B.
 *
 * @param {string} a - Binary string operand A.
 * @param {string} b - Binary string operand B.
 * @returns {{ binary: string, decimal: number }}
 * @throws {Error} If either operand is invalid.
 */
function bitwiseOr(a, b)
```

```js
/**
 * Computes the bitwise XOR of operands A and B.
 *
 * @param {string} a - Binary string operand A.
 * @param {string} b - Binary string operand B.
 * @returns {{ binary: string, decimal: number }}
 * @throws {Error} If either operand is invalid.
 */
function bitwiseXor(a, b)
```

```js
/**
 * Computes the 16-bit bitwise NOT of operand A.
 * Operand B is not used and must not cause an error even if empty or absent.
 * The NOT is performed over all 16 bits: each bit is flipped.
 * NOT(0) = 65535, NOT(65535) = 0.
 *
 * @param {string} a - Binary string operand A.
 * @param {string} [b] - Ignored. May be undefined, null, or any value.
 * @returns {{ binary: string, decimal: number }}
 * @throws {Error} If operand A is invalid.
 */
function bitwiseNot(a, b)
```

### 4.4 Shift Operation Functions

For shift operations, operand B is interpreted as a binary string whose decimal value N is the shift amount. If N >= 16, shifting left produces 0 (all bits shifted out). Shifting right by N >= 16 also produces 0.

```js
/**
 * Shifts operand A left by N positions, where N is the integer value of operand B.
 * Bits shifted beyond the 16th position are discarded.
 * Result is mod 65536 (i.e., zero-padded on the right, high bits dropped).
 * If N = 0, the result equals A unchanged.
 * If N >= 16, the result is 0.
 *
 * @param {string} a - Binary string operand A (value to shift).
 * @param {string} b - Binary string operand B (shift amount as binary number).
 * @returns {{ binary: string, decimal: number }}
 * @throws {Error} If either operand is invalid.
 */
function leftShift(a, b)
```

```js
/**
 * Logically shifts operand A right by N positions, where N is the integer value of operand B.
 * Vacated high-order bits are filled with 0 (unsigned / logical shift).
 * If N = 0, the result equals A unchanged.
 * If N >= 16, the result is 0.
 *
 * @param {string} a - Binary string operand A (value to shift).
 * @param {string} b - Binary string operand B (shift amount as binary number).
 * @returns {{ binary: string, decimal: number }}
 * @throws {Error} If either operand is invalid.
 */
function rightShift(a, b)
```

### 4.5 Exports

```js
module.exports = {
  binaryStringToInt,
  intToBinaryString,
  validate,
  wrapUint16,
  makeResult,
  add,
  subtract,
  multiply,
  divide,
  bitwiseAnd,
  bitwiseOr,
  bitwiseXor,
  bitwiseNot,
  leftShift,
  rightShift,
};
```

---

## 5. Constraints

### 5.1 Numeric Domain

- All operands represent **16-bit unsigned integers**: values in the range **[0, 65535]**.
- There are no negative numbers. Subtraction underflow wraps around (e.g., 0 - 1 = 65535).

### 5.2 Overflow / Underflow

| Situation | Rule |
|-----------|------|
| Arithmetic result > 65535 | Wrap: result = rawResult % 65536 |
| Arithmetic result < 0 | Wrap: result = ((rawResult % 65536) + 65536) % 65536 |
| Shift left by N, result > 65535 | Same wrap: mod 65536 |
| Shift right result | Always fits in 16 bits; no wrap needed |
| Bitwise AND / OR / XOR | JavaScript bitwise ops on 32-bit signed integers; mask result with `& 0xFFFF` to get 16-bit unsigned |
| Bitwise NOT | JavaScript `~n` flips all 32 bits (produces a negative number); mask result with `& 0xFFFF` |

### 5.3 Division by Zero

- When operand B has the value `0` (e.g., `"0"`, `"0000"`, or any all-zero binary string), `divide` must throw an `Error` with the message `"Division by zero"`.
- This is the only arithmetic operation that can produce an error from valid input values (as opposed to invalid format).

### 5.4 NOT Operation — Detail

- NOT operates only on operand A. Operand B field in the UI may be left blank; the logic function must not validate or use operand B.
- `bitwiseNot("0000000000000000")` → `{ binary: "1111111111111111", decimal: 65535 }`
- `bitwiseNot("1111111111111111")` → `{ binary: "0000000000000000", decimal: 0 }`
- `bitwiseNot("0000000000000001")` → `{ binary: "1111111111111110", decimal: 65534 }`

### 5.5 Shift Amount

- Shift amount N (value of operand B) is an unsigned integer derived from the binary string operand B.
- N may legally exceed 15. If N >= 16, the result is 0 for both left and right shifts.
- N = 0 is valid and returns operand A unchanged.

---

## 6. Edge Cases

The following edge cases must be handled correctly by both the logic layer and the test suite. The UI must also surface appropriate error messages where applicable.

### 6.1 Input Validation Edge Cases

| # | Case | Expected behavior |
|---|------|-------------------|
| V1 | Empty string `""` for any required operand | Validation error: "Input must not be empty" |
| V2 | Input contains characters other than 0/1 (e.g., `"102"`, `"1a0"`, `" 10"`) | Validation error: "Input must contain only 0s and 1s" |
| V3 | Input is exactly 16 characters | Valid |
| V4 | Input is 17 or more characters | Validation error: "Input must not exceed 16 characters" |
| V5 | Input is `"0"` | Valid; numeric value is 0 |
| V6 | Input is `"1"` | Valid; numeric value is 1 |
| V7 | Input with leading zeros, e.g., `"00001010"` | Valid; treated as the value 10 |
| V8 | Input with all zeros, e.g., `"0000"` | Valid; numeric value is 0 |
| V9 | Input with all ones (16 chars): `"1111111111111111"` | Valid; numeric value is 65535 |
| V10 | Whitespace-only input `"   "` | Validation error: "Input must contain only 0s and 1s" |
| V11 | Non-string type passed to validate (null, undefined, number) | Validation error: "Input must be a string" |

### 6.2 Arithmetic Edge Cases

| # | Case | Expected behavior |
|---|------|-------------------|
| A1 | Add: 65535 + 1 | Overflow → 0 (`{ binary: "0000000000000000", decimal: 0 }`) |
| A2 | Add: 65535 + 65535 | Overflow → 65534 |
| A3 | Add: 0 + 0 | Result is 0 |
| A4 | Subtract: 0 - 0 | Result is 0 |
| A5 | Subtract: 0 - 1 | Underflow → 65535 |
| A6 | Subtract: 1 - 65535 | Underflow → 2 (i.e., (1 - 65535 + 65536) % 65536 = 2) |
| A7 | Multiply: 0 * anything | Result is 0 |
| A8 | Multiply: 1 * N | Result is N |
| A9 | Multiply: 256 * 256 | 65536 → overflow → 0 |
| A10 | Multiply: 255 * 257 | 65535; no overflow |
| A11 | Divide: N / 1 | Result is N |
| A12 | Divide: 0 / N (N != 0) | Result is 0 |
| A13 | Divide: N / 0 (any N) | Error: "Division by zero" |
| A14 | Divide: 7 / 2 | Result is 3 (integer floor division) |
| A15 | Divide: 65535 / 65535 | Result is 1 |
| A16 | Divide: 1 / 65535 | Result is 0 (floor of a fractional value) |

### 6.3 Bitwise Edge Cases

| # | Case | Expected behavior |
|---|------|-------------------|
| B1 | AND: 0 & anything | Result is 0 |
| B2 | AND: 65535 & N | Result is N |
| B3 | OR: 0 \| N | Result is N |
| B4 | OR: 65535 \| N | Result is 65535 |
| B5 | XOR: N ^ N | Result is 0 (any value XOR'd with itself) |
| B6 | XOR: N ^ 0 | Result is N |
| B7 | XOR: N ^ 65535 | Result is bitwise NOT of N (all 16 bits flipped) |
| B8 | NOT: NOT(0) | Result is 65535 |
| B9 | NOT: NOT(65535) | Result is 0 |
| B10 | NOT: NOT(1) | Result is 65534 |
| B11 | NOT: operand B provided | Operand B is silently ignored; no error |
| B12 | NOT: operand B is empty string | No error; operand B is not validated for NOT |

### 6.4 Shift Edge Cases

| # | Case | Expected behavior |
|---|------|-------------------|
| S1 | Left shift: N << 0 | Result is N unchanged |
| S2 | Right shift: N >> 0 | Result is N unchanged |
| S3 | Left shift: 1 << 15 | Result is 32768 (`1000000000000000`) |
| S4 | Left shift: 1 << 16 | Result is 0 (all bits shifted out) |
| S5 | Left shift: N << 17 (or any shift >= 16) | Result is 0 |
| S6 | Right shift: 32768 >> 15 | Result is 1 |
| S7 | Right shift: 1 >> 1 | Result is 0 |
| S8 | Right shift: N >> 16 (or any shift >= 16) | Result is 0 |
| S9 | Left shift overflow: 65535 << 1 | 65535 * 2 = 131070 → mod 65536 = 65534 |
| S10 | Shift by operand B = "0" | Result is operand A unchanged |
| S11 | Shift by operand B = all zeros (e.g., "0000") | N = 0; result is operand A unchanged |
| S12 | Shift amount B whose decimal value = 16 | Result is 0 (binary "10000" = 16 >= 16) |

### 6.5 Output Format Edge Cases

| # | Case | Expected behavior |
|---|------|-------------------|
| O1 | Result is 0 | `binary` is `"0000000000000000"`, `decimal` is `0` |
| O2 | Result is 1 | `binary` is `"0000000000000001"`, `decimal` is `1` |
| O3 | Result is 65535 | `binary` is `"1111111111111111"`, `decimal` is `65535` |
| O4 | Result is 32768 | `binary` is `"1000000000000000"`, `decimal` is `32768` |

---

## 7. UI Specification — index.html

The UI is a single HTML page. It requires no build tools, no frameworks, and no external dependencies. All JavaScript is in logic.js (pure logic) and a separate inline or linked script for UI wiring. CSS may be inline or in a linked stylesheet.

### 7.1 Overall Layout

The page is centered on-screen. It contains a single calculator panel with:

1. A title: "Binary Calculator"
2. An input section for operands
3. An operation selector
4. A "Calculate" button
5. A result display area
6. An error message display area

### 7.2 Input Section

**Operand A field**

- Label: "Operand A"
- An `<input type="text">` element with `id="operandA"`
- Placeholder text: `e.g. 1010`
- `maxlength="16"` attribute must be set

**Operand B field**

- Label: "Operand B"
- An `<input type="text">` element with `id="operandB"`
- Placeholder text: `e.g. 0101`
- `maxlength="16"` attribute must be set
- This field must be **visually disabled** (grayed out, `disabled` attribute set) when the NOT operation is selected, because NOT is unary.
- When switching away from NOT to any other operation, operand B must be re-enabled.

### 7.3 Operation Selector

- A `<select>` element with `id="operation"`
- Options (value → display label):

| `value` attribute | Display text |
|-------------------|--------------|
| `add` | Add (+) |
| `subtract` | Subtract (−) |
| `multiply` | Multiply (×) |
| `divide` | Divide (÷) |
| `and` | AND (&) |
| `or` | OR (\|) |
| `xor` | XOR (^) |
| `not` | NOT (~) |
| `leftShift` | Left Shift (<<) |
| `rightShift` | Right Shift (>>) |

- When the page loads, `add` is the default selected option.
- Changing the selection to `not` must immediately disable the operand B input.
- Changing the selection away from `not` must immediately re-enable the operand B input.

### 7.4 Calculate Button

- A `<button>` element with `id="calculateBtn"`
- Label text: "Calculate"
- Clicking this button triggers the calculation.
- The button must also be activated by pressing Enter while focus is in either input field.

### 7.5 Result Display Area

- A `<div>` with `id="result"` that is **hidden** (CSS `display: none`) until a successful calculation has been performed.
- When a result is available, the div becomes visible and shows two lines:
  - "Binary: " followed by the 16-bit binary string result
  - "Decimal: " followed by the decimal integer result
- The binary string must be displayed in a **monospace font**.
- When a new calculation is started (button clicked), the result area is hidden again until the new result is ready.

### 7.6 Error Message Display

- A `<div>` with `id="error"` that is **hidden** (CSS `display: none`) when there is no error.
- When a validation error or a runtime error (division by zero) occurs:
  - The error div becomes visible.
  - It displays the error message string.
  - The result div is hidden.
- When a successful calculation is completed:
  - The error div is hidden.
  - The result div is shown.
- Error styling: red text or red border to visually distinguish from results.

### 7.7 Operation Grouping (Recommended Visual Structure)

For usability, operations may be optionally grouped within the `<select>` using `<optgroup>` elements:

```html
<optgroup label="Arithmetic">
  <option value="add">Add (+)</option>
  <option value="subtract">Subtract (−)</option>
  <option value="multiply">Multiply (×)</option>
  <option value="divide">Divide (÷)</option>
</optgroup>
<optgroup label="Bitwise">
  <option value="and">AND (&amp;)</option>
  <option value="or">OR (|)</option>
  <option value="xor">XOR (^)</option>
  <option value="not">NOT (~)</option>
</optgroup>
<optgroup label="Shift">
  <option value="leftShift">Left Shift (&lt;&lt;)</option>
  <option value="rightShift">Right Shift (&gt;&gt;)</option>
</optgroup>
```

### 7.8 UI Behavior Summary

| Trigger | Action |
|---------|--------|
| Page load | Operand B enabled, operation = "add", result hidden, error hidden |
| User selects "NOT (~)" | Operand B disabled (grayed out), its value is irrelevant |
| User selects any other operation | Operand B enabled |
| User clicks "Calculate" (or presses Enter) | Validate inputs, run operation, show result or error |
| Successful calculation | Result div shown with binary and decimal; error div hidden |
| Failed calculation (any error) | Error div shown with message; result div hidden |
| User modifies input after an error | Error and result remain visible until next Calculate press |

### 7.9 Accessibility Requirements

- All `<input>` elements must have associated `<label>` elements using matching `for` and `id` attributes.
- The `<select>` element must have a visible label ("Operation").
- Error messages must be readable by screen readers: the `#error` div should have `role="alert"` so it is announced when it becomes visible.

---

## 8. File Structure

```
binary-calc/
  index.html    — UI (HTML + CSS + minimal wiring JS)
  logic.js      — Pure calculation functions (no DOM access)
  design.md     — This document
```

`logic.js` must not access `document`, `window`, or any DOM API. `index.html` may load `logic.js` via a `<script src="logic.js">` tag.

---

## 9. Error Message Reference

The following exact error messages must be used where specified, so that tests can match them by string.

| Situation | Error message |
|-----------|---------------|
| Input is not a string type | `"Input must be a string"` |
| Input is an empty string | `"Input must not be empty"` |
| Input contains invalid characters | `"Input must contain only 0s and 1s"` |
| Input exceeds 16 characters | `"Input must not exceed 16 characters"` |
| Division by zero | `"Division by zero"` |

Validation errors thrown from `validate()` are propagated as `Error` objects from the operation functions. The UI catches these and displays `error.message`.

---

*End of specification.*
