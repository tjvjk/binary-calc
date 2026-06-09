# Test Results — Binary Calculator

**Run date:** 2026-06-08  
**Test file:** tests.js  
**Implementation:** logic.js

---

## Console Output

```
--- binaryStringToInt ---
PASS: binaryStringToInt("0") = 0
PASS: binaryStringToInt("1") = 1
PASS: binaryStringToInt("1010") = 10
PASS: binaryStringToInt("00001010") = 10
PASS: binaryStringToInt("1111111111111111") = 65535
PASS: binaryStringToInt("0000000000000000") = 0
PASS: binaryStringToInt("1000000000000000") = 32768
PASS: binaryStringToInt("0000000100000000") = 256
PASS: binaryStringToInt("0000000011111111") = 255

--- intToBinaryString ---
PASS: intToBinaryString(0) = "0000000000000000"
PASS: intToBinaryString(1) = "0000000000000001"
PASS: intToBinaryString(65535) = "1111111111111111"
PASS: intToBinaryString(32768) = "1000000000000000"
PASS: intToBinaryString(10) = "0000000000001010"
PASS: intToBinaryString(1).length = 16
PASS: intToBinaryString(65534).length = 16

--- validate (V1–V11) ---
PASS: V1: empty string "" → "Input must not be empty"
PASS: V2a: "102" contains invalid char → "Input must contain only 0s and 1s"
PASS: V2b: "1a0" contains invalid char
PASS: V2c: " 10" contains space
PASS: V3: 16-char string "1010101010101010" is valid
PASS: V4: 17-char string → "Input must not exceed 16 characters"
PASS: V4b: 18-char string → too long
PASS: V5: "0" is valid
PASS: V6: "1" is valid
PASS: V7: "00001010" (leading zeros) is valid
PASS: V8: "0000" all zeros is valid
PASS: V9: "1111111111111111" (16 ones) is valid
PASS: V10: "   " whitespace-only → "Input must contain only 0s and 1s"
PASS: V11a: null → "Input must be a string"
PASS: V11b: undefined → "Input must be a string"
PASS: V11c: number 42 → "Input must be a string"

--- wrapUint16 ---
PASS: wrapUint16(0) = 0
PASS: wrapUint16(65535) = 65535
PASS: wrapUint16(65536) = 0
PASS: wrapUint16(65537) = 1
PASS: wrapUint16(-1) = 65535
PASS: wrapUint16(-2) = 65534
PASS: wrapUint16(131072) = 0

--- makeResult ---
PASS: makeResult(0) = {binary:"0000000000000000", decimal:0}
PASS: makeResult(1) = {binary:"0000000000000001", decimal:1}
PASS: makeResult(65535) = {binary:"1111111111111111", decimal:65535}
PASS: makeResult(32768) = {binary:"1000000000000000", decimal:32768}

--- add (A1–A3, O1–O4) ---
PASS: A1: add 65535+1 overflow → 0
PASS: A2: add 65535+65535 overflow → 65534
PASS: A3: add 0+0 = 0
PASS: add 3+5 = 8
PASS: add leading zeros: "0011" + "0101" = 8
PASS: add: invalid operand A "" throws "Input must not be empty"
PASS: add: invalid operand B "" throws "Input must not be empty"
PASS: add: operand A "2" throws "Input must contain only 0s and 1s"
PASS: add: operand B too long throws "Input must not exceed 16 characters"

--- subtract (A4–A6) ---
PASS: A4: subtract 0-0 = 0
PASS: A5: subtract 0-1 underflow → 65535
PASS: A6: subtract 1-65535 underflow → 2
PASS: subtract 10-3 = 7
PASS: subtract: invalid A "" throws empty error
PASS: subtract: invalid B "" throws empty error

--- multiply (A7–A10) ---
PASS: A7: multiply 0 * 65535 = 0
PASS: A8: multiply 1 * 255 = 255
PASS: A9: multiply 256*256 overflow → 0
PASS: A10: multiply 255*257 = 65535
PASS: multiply: invalid A "" throws empty error
PASS: multiply: invalid B "2" throws char error

--- divide (A11–A16) ---
PASS: A11: divide 100/1 = 100
PASS: A12: divide 0/255 = 0
PASS: A13a: divide N/0 ("0") throws "Division by zero"
PASS: A13b: divide N/0 ("0000") throws "Division by zero"
PASS: A13c: divide N/0 ("0000000000000000") throws "Division by zero"
PASS: A14: divide 7/2 = 3 (floor)
PASS: A15: divide 65535/65535 = 1
PASS: A16: divide 1/65535 = 0 (floor of fraction)
PASS: divide: invalid A "" throws empty error
PASS: divide: invalid B "" throws empty error

--- bitwiseAnd (B1–B2) ---
PASS: B1: AND 0 & 65535 = 0
PASS: B2: AND 65535 & 12345 = 12345
PASS: AND 1010 & 1100 = 1000
PASS: AND: invalid A "" throws empty
PASS: AND: invalid B "" throws empty

--- bitwiseOr (B3–B4) ---
PASS: B3: OR 0 | 1010 = 1010 (decimal 10)
PASS: B4: OR 65535 | 12345 = 65535
PASS: OR 1010 | 0101 = 1111
PASS: OR: invalid A "" throws empty
PASS: OR: invalid B "" throws empty

--- bitwiseXor (B5–B7) ---
PASS: B5: XOR 65535 ^ 65535 = 0
PASS: B5b: XOR 1010 ^ 1010 = 0
PASS: B6: XOR 1010 ^ 0 = 1010 (decimal 10)
PASS: B7: XOR 10 ^ 65535 = NOT(10) = 65525
PASS: XOR 1010 ^ 0110 = 1100
PASS: XOR: invalid A "" throws empty
PASS: XOR: invalid B "" throws empty

--- bitwiseNot (B8–B12) ---
PASS: B8: NOT(0) = 65535
PASS: B9: NOT(65535) = 0
PASS: B10: NOT(1) = 65534
PASS: B11: NOT with B provided is silently ignored
PASS: B12: NOT with B="" is silently ignored
PASS: NOT with B=undefined is silently ignored
PASS: NOT("0") = 65535
PASS: NOT: invalid A "" throws empty
PASS: NOT: invalid A "2" throws char error

--- leftShift (S1, S3–S5, S9–S12) ---
PASS: S1: leftShift any N << 0 = N unchanged (N=10)
PASS: S3: leftShift 1 << 15 = 32768
PASS: S4: leftShift 1 << 16 = 0
PASS: S5: leftShift N << 17 = 0
PASS: S9: leftShift 65535 << 1 = 65534
PASS: S10: leftShift with B="0" → A unchanged (A=1010, dec 10)
PASS: S11: leftShift with B="0000" → A unchanged (A=1111, dec 15)
PASS: S12: leftShift with B="10000" (16) → 0
PASS: leftShift 1 << 1 = 2
PASS: leftShift: invalid A "" throws empty
PASS: leftShift: invalid B "" throws empty

--- rightShift (S2, S6–S8, S10–S12) ---
PASS: S2: rightShift N >> 0 = N unchanged (N=1010, dec 10)
PASS: S6: rightShift 32768 >> 15 = 1
PASS: S7: rightShift 1 >> 1 = 0
PASS: S8: rightShift N >> 16 = 0
PASS: S10: rightShift with B="0" → A unchanged
PASS: S11: rightShift with B="0000" → A unchanged
PASS: S12: rightShift with B="10000" (16) → 0
PASS: rightShift 65535 >> 1 = 32767 (logical, unsigned)
PASS: rightShift 1010 >> 1 = 5
PASS: rightShift: invalid A "" throws empty
PASS: rightShift: invalid B "" throws empty

--- Output format (O1–O4) ---
PASS: O1: result 0 → binary "0000000000000000", decimal 0
PASS: O2: result 1 → binary "0000000000000001", decimal 1
PASS: O3: result 65535 → binary "1111111111111111", decimal 65535
PASS: O4: result 32768 → binary "1000000000000000", decimal 32768
PASS: output binary always 16 chars for add result

Tests: 127 passed, 0 failed
```

---

## Analysis

No failures were recorded. All 127 tests passed on the first run. Key observations:

- **Helpers (binaryStringToInt, intToBinaryString, wrapUint16, makeResult):** Correct for all boundary values (0, 1, 32768, 65535, 65536, negative inputs). The implementations use only bitwise operators and arithmetic as required by the spec — no `parseInt` or `toString(2)`.
- **validate (V1–V11):** All five error message strings match the exact strings specified in design.md section 9. Type checking (V11), empty string (V1), length overflow (V4), invalid characters including whitespace (V2, V10), and boundary lengths (V3, V5, V6) all behave correctly.
- **Arithmetic (A1–A16):** Overflow wrap on add/multiply, underflow wrap on subtract, floor division, and the division-by-zero error (including all-zero binary strings like "0000") are all handled correctly.
- **Bitwise (B1–B12):** AND, OR, XOR boundary cases pass. NOT correctly uses `(~ia) & 0xFFFF` to constrain the JS 32-bit signed result to 16-bit unsigned. Operand B is silently ignored for NOT regardless of whether it is a valid string, empty string, or undefined.
- **Shifts (S1–S12):** Both left and right shift handle N=0 (identity), N=15 (boundary), N=16 (returns 0), N>16 (returns 0), and overflow wrapping on left-shift correctly. Right shift uses `>>>` (unsigned/logical) so high bits are always filled with 0.
- **Output format (O1–O4):** All results return exactly-16-character zero-padded binary strings.

---

## Overall Verdict

**PASS** — 127 passed, 0 failed. The implementation is fully compliant with design.md.
