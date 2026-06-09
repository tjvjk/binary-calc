# Binary Calculator

A self-contained browser app that performs arithmetic, bitwise, and shift operations on 16-bit unsigned binary numbers. Enter operands as binary strings (e.g. `1010`), pick an operation, and see the result in both binary and decimal. No build tools, no dependencies — just two files.

## How to open

1. Make sure `index.html` and `logic.js` are in the same folder.
2. Open `index.html` in any modern browser (Chrome, Firefox, Safari, Edge).
3. No server needed — open it directly from your filesystem.

## Supported operations

| Operation | Symbol | Operand A | Operand B | Result (binary) | Result (decimal) |
|-----------|--------|-----------|-----------|-----------------|-----------------|
| Add | `+` | `0000000000001010` (10) | `0000000000000110` (6) | `0000000000010000` | 16 |
| Subtract | `−` | `0000000000001010` (10) | `0000000000000110` (6) | `0000000000000100` | 4 |
| Multiply | `×` | `0000000000000101` (5) | `0000000000000011` (3) | `0000000000001111` | 15 |
| Divide | `÷` | `0000000000001010` (10) | `0000000000000011` (3) | `0000000000000011` | 3 |
| AND | `&` | `0000000000001111` (15) | `0000000000000101` (5) | `0000000000000101` | 5 |
| OR | `\|` | `0000000000001010` (10) | `0000000000000101` (5) | `0000000000001111` | 15 |
| XOR | `^` | `0000000000001111` (15) | `0000000000000101` (5) | `0000000000001010` | 10 |
| NOT | `~` | `0000000000000001` (1) | *(ignored)* | `1111111111111110` | 65534 |
| Left Shift | `<<` | `0000000000000001` (1) | `0000000000000011` (3) | `0000000000001000` | 8 |
| Right Shift | `>>` | `0000000000001000` (8) | `0000000000000011` (3) | `0000000000000001` | 1 |

> For shift operations, Operand B is the shift amount expressed as a binary number. For example, to shift left by 3 positions, enter `11` (binary for 3) in Operand B.

## Input rules

- Binary strings only: characters `0` and `1`.
- Minimum length: 1 character (`0` and `1` are valid).
- Maximum length: 16 characters.
- Leading zeros are allowed (`00001010` equals `1010`).
- Whitespace and any non-binary characters are rejected.
- **NOT** requires only Operand A; the Operand B field is automatically disabled when NOT is selected.
- All other operations require both Operand A and Operand B.

## Error messages

| Message | When it appears |
|---------|----------------|
| `Input must be a string` | A non-string value is passed to validation |
| `Input must not be empty` | A required operand field is left empty |
| `Input must contain only 0s and 1s` | Input contains letters, spaces, or other characters |
| `Input must not exceed 16 characters` | Input is longer than 16 characters |
| `Division by zero` | Operand B is all zeros (e.g. `0`, `0000`) when using Divide |

## Known limitations

- **16-bit unsigned only**: values are in the range 0–65535. Overflow and underflow wrap around (e.g. 65535 + 1 = 0).
- **Integer division**: remainders are discarded (7 ÷ 2 = 3, not 3.5).
- **No floating point**: all values are whole numbers.
- **Shift amounts ≥ 16** produce 0 (all bits shifted out).
- **NOT operates on 16 bits**: NOT of `1` is 65534, not just flipping the single input bit.
- Requires a browser that supports ES6 (all modern browsers qualify; no IE11).

## Test coverage

127 tests passing, covering all edge cases from the spec (validation V1–V11, arithmetic A1–A16, bitwise B1–B12, shift S1–S12, output format O1–O4).

Run tests with: `node tests.js`
