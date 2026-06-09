'use strict';

/**
 * Converts a valid binary string to an unsigned integer.
 * Uses only bit shifting and bitwise OR — no parseInt.
 *
 * @param {string} binStr - A validated binary string (1–16 chars, only '0'/'1').
 * @returns {number} - Integer value in [0, 65535].
 */
function binaryStringToInt(binStr) {
  let result = 0;
  for (let i = 0; i < binStr.length; i++) {
    result = (result << 1) | (binStr[i] === '1' ? 1 : 0);
  }
  // Mask to 16-bit unsigned to be safe
  return result & 0xFFFF;
}

/**
 * Converts an unsigned integer to a 16-character zero-padded binary string.
 * Uses only bitwise operators — no toString(2).
 *
 * @param {number} n - An integer in [0, 65535].
 * @returns {string} - Exactly 16-character binary string.
 */
function intToBinaryString(n) {
  let bits = '';
  for (let i = 15; i >= 0; i--) {
    bits += ((n >> i) & 1) ? '1' : '0';
  }
  return bits;
}

/**
 * Validates a single binary string operand.
 * Returns null on success, or a descriptive error message string on failure.
 *
 * @param {string} value - The raw input string to validate.
 * @returns {string|null} - null if valid, error message string if invalid.
 */
function validate(value) {
  if (typeof value !== 'string') {
    return 'Input must be a string';
  }
  if (value.length === 0) {
    return 'Input must not be empty';
  }
  if (value.length > 16) {
    return 'Input must not exceed 16 characters';
  }
  for (let i = 0; i < value.length; i++) {
    const ch = value[i];
    if (ch !== '0' && ch !== '1') {
      return 'Input must contain only 0s and 1s';
    }
  }
  return null;
}

/**
 * Wraps a raw integer result to the 16-bit unsigned range [0, 65535].
 *
 * @param {number} n - Any integer (may be negative or > 65535).
 * @returns {number} - Integer in [0, 65535].
 */
function wrapUint16(n) {
  return ((n % 65536) + 65536) % 65536;
}

/**
 * Packages a numeric result into the standard output object.
 *
 * @param {number} n - An integer in [0, 65535].
 * @returns {{ binary: string, decimal: number }}
 */
function makeResult(n) {
  return {
    binary: intToBinaryString(n),
    decimal: n,
  };
}

/**
 * Validates operand and throws if invalid.
 * @param {string} value
 * @param {string} name - e.g. 'Operand A' for error context (not part of spec message)
 */
function requireValid(value) {
  const err = validate(value);
  if (err !== null) {
    throw new Error(err);
  }
}

// ── Arithmetic ────────────────────────────────────────────────────────────────

/**
 * Adds two binary string operands. Overflow wraps mod 65536.
 *
 * @param {string} a
 * @param {string} b
 * @returns {{ binary: string, decimal: number }}
 */
function add(a, b) {
  requireValid(a);
  requireValid(b);
  const ia = binaryStringToInt(a);
  const ib = binaryStringToInt(b);
  return makeResult(wrapUint16(ia + ib));
}

/**
 * Subtracts operand B from operand A. Underflow wraps mod 65536.
 *
 * @param {string} a
 * @param {string} b
 * @returns {{ binary: string, decimal: number }}
 */
function subtract(a, b) {
  requireValid(a);
  requireValid(b);
  const ia = binaryStringToInt(a);
  const ib = binaryStringToInt(b);
  return makeResult(wrapUint16(ia - ib));
}

/**
 * Multiplies two binary string operands. Overflow wraps mod 65536.
 *
 * @param {string} a
 * @param {string} b
 * @returns {{ binary: string, decimal: number }}
 */
function multiply(a, b) {
  requireValid(a);
  requireValid(b);
  const ia = binaryStringToInt(a);
  const ib = binaryStringToInt(b);
  return makeResult(wrapUint16(ia * ib));
}

/**
 * Divides operand A by operand B using integer (floor) division.
 *
 * @param {string} a
 * @param {string} b
 * @returns {{ binary: string, decimal: number }}
 * @throws {Error} If either operand is invalid, or if B is zero.
 */
function divide(a, b) {
  requireValid(a);
  requireValid(b);
  const ia = binaryStringToInt(a);
  const ib = binaryStringToInt(b);
  if (ib === 0) {
    throw new Error('Division by zero');
  }
  return makeResult(Math.floor(ia / ib));
}

// ── Bitwise ───────────────────────────────────────────────────────────────────

/**
 * Computes the bitwise AND of operands A and B.
 *
 * @param {string} a
 * @param {string} b
 * @returns {{ binary: string, decimal: number }}
 */
function bitwiseAnd(a, b) {
  requireValid(a);
  requireValid(b);
  const ia = binaryStringToInt(a);
  const ib = binaryStringToInt(b);
  return makeResult((ia & ib) & 0xFFFF);
}

/**
 * Computes the bitwise OR of operands A and B.
 *
 * @param {string} a
 * @param {string} b
 * @returns {{ binary: string, decimal: number }}
 */
function bitwiseOr(a, b) {
  requireValid(a);
  requireValid(b);
  const ia = binaryStringToInt(a);
  const ib = binaryStringToInt(b);
  return makeResult((ia | ib) & 0xFFFF);
}

/**
 * Computes the bitwise XOR of operands A and B.
 *
 * @param {string} a
 * @param {string} b
 * @returns {{ binary: string, decimal: number }}
 */
function bitwiseXor(a, b) {
  requireValid(a);
  requireValid(b);
  const ia = binaryStringToInt(a);
  const ib = binaryStringToInt(b);
  return makeResult((ia ^ ib) & 0xFFFF);
}

/**
 * Computes the 16-bit bitwise NOT of operand A.
 * Operand B is ignored entirely.
 *
 * @param {string} a
 * @param {string} [b] - Ignored.
 * @returns {{ binary: string, decimal: number }}
 */
function bitwiseNot(a, b) {
  requireValid(a);
  const ia = binaryStringToInt(a);
  return makeResult((~ia) & 0xFFFF);
}

// ── Shift ─────────────────────────────────────────────────────────────────────

/**
 * Shifts operand A left by N positions (N = integer value of operand B).
 * Result is mod 65536. If N >= 16, result is 0.
 *
 * @param {string} a
 * @param {string} b
 * @returns {{ binary: string, decimal: number }}
 */
function leftShift(a, b) {
  requireValid(a);
  requireValid(b);
  const ia = binaryStringToInt(a);
  const n = binaryStringToInt(b);
  if (n >= 16) {
    return makeResult(0);
  }
  return makeResult(wrapUint16(ia << n));
}

/**
 * Logically shifts operand A right by N positions (N = integer value of operand B).
 * Vacated high-order bits are 0. If N >= 16, result is 0.
 *
 * @param {string} a
 * @param {string} b
 * @returns {{ binary: string, decimal: number }}
 */
function rightShift(a, b) {
  requireValid(a);
  requireValid(b);
  const ia = binaryStringToInt(a);
  const n = binaryStringToInt(b);
  if (n >= 16) {
    return makeResult(0);
  }
  // Use unsigned right shift (>>>) to guarantee logical shift behaviour
  return makeResult((ia >>> n) & 0xFFFF);
}

// ── Exports ───────────────────────────────────────────────────────────────────

if (typeof module !== 'undefined') {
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
}
