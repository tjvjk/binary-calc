'use strict';

(function () {
  // ── Private Helpers ────────────────────────────────────────

  /**
   * Convert a validated binary string to a number using bitwise ops only.
   * @param {string} str - Non-empty string of '0'/'1' chars, ≤ 16 chars
   * @returns {number}
   */
  function parseBinary(str) {
    var result = 0;
    for (var i = 0; i < str.length; i++) {
      // '0' is charCode 48 (0x30), '1' is 49 (0x31)
      // (ch & 1) gives 0 for '0', 1 for '1'
      result = (result << 1) | (str.charCodeAt(i) & 1);
    }
    return result;
  }

  /**
   * Convert a number to a binary string using bitwise ops only.
   * @param {number} num - Non-negative integer
   * @param {number} [padTo] - Optional fixed width (e.g., 16 for NOT)
   * @returns {string}
   */
  function formatBinary(num, padTo) {
    if (num === 0) {
      return padTo ? repeatChar('0', padTo) : '0';
    }
    var bits = '';
    var n = num;
    while (n > 0) {
      bits = ((n & 1) ? '1' : '0') + bits;
      n = n >>> 1;
    }
    if (padTo && bits.length < padTo) {
      bits = repeatChar('0', padTo - bits.length) + bits;
    }
    return bits;
  }

  /** Repeat a single character n times. */
  function repeatChar(ch, n) {
    var result = '';
    for (var i = 0; i < n; i++) {
      result += ch;
    }
    return result;
  }

  // ── Public API ─────────────────────────────────────────────

  /**
   * Checks if a string is a valid binary representation.
   * Returns true for strings containing only '0' and '1' (non-empty).
   *
   * @param {string} str
   * @returns {boolean}
   */
  function isValidBinary(str) {
    if (typeof str !== 'string' || str.length === 0) return false;
    for (var i = 0; i < str.length; i++) {
      var ch = str.charCodeAt(i);
      if (ch !== 48 && ch !== 49) return false; // '0' = 48, '1' = 49
    }
    return true;
  }

  /**
   * Checks if a number is within the 16-bit unsigned range [0, 65535].
   *
   * @param {number} num
   * @returns {boolean}
   */
  function isWithin16Bit(num) {
    return typeof num === 'number' && isInteger(num) && num >= 0 && num <= 0xFFFF;
  }

  /** Polyfill-safe integer check (no Number.isInteger dependency). */
  function isInteger(num) {
    return typeof num === 'number' && isFinite(num) && Math.floor(num) === num;
  }

  /** Polyfill-safe finite check. */
  function isFinite(num) {
    return typeof num === 'number' && num !== Infinity && num !== -Infinity && num === num;
  }

  /**
   * Validates a binary string: non-empty, only 0/1, ≤ 16 chars, ≤ 65535.
   * Returns an error string if invalid, or null if valid.
   *
   * @param {string} str
   * @param {string} label - Human-readable label for error messages (e.g., "Operand A")
   * @returns {string|null} - Error message or null
   */
  function validateBinaryInput(str, label) {
    if (typeof str !== 'string' || str.length === 0) {
      return label + ' is empty';
    }
    if (!isValidBinary(str)) {
      return label + ' contains invalid binary characters';
    }
    if (str.length > 16) {
      return 'Binary input must be 16 characters or fewer';
    }
    var val = parseBinary(str);
    if (val > 0xFFFF) {
      return label + ' exceeds 16-bit range (0–65535)';
    }
    return null;
  }

  /**
   * Converts a binary string to a decimal number.
   *
   * @param {string} binaryStr - Binary string (e.g., "1111")
   * @returns {{ success: boolean, decimal: number|null, error: string|null }}
   */
  function binaryToDecimal(binaryStr) {
    if (typeof binaryStr !== 'string' || binaryStr.length === 0) {
      return { success: false, decimal: null, error: 'Invalid binary input for conversion' };
    }
    if (!isValidBinary(binaryStr)) {
      return { success: false, decimal: null, error: 'Invalid binary input for conversion' };
    }
    if (binaryStr.length > 16) {
      return { success: false, decimal: null, error: 'Invalid binary input for conversion' };
    }
    var val = parseBinary(binaryStr);
    if (val > 0xFFFF) {
      return { success: false, decimal: null, error: 'Invalid binary input for conversion' };
    }
    return { success: true, decimal: val, error: null };
  }

  /**
   * Converts a decimal number (or numeric string) to a binary string.
   *
   * @param {string|number} decimalInput - Decimal value (e.g., 15 or "15")
   * @returns {{ success: boolean, binary: string|null, error: string|null }}
   */
  function decimalToBinary(decimalInput) {
    var num;

    if (typeof decimalInput === 'number') {
      num = decimalInput;
    } else if (typeof decimalInput === 'string') {
      var trimmed = decimalInput.trim();
      if (trimmed === '' || !/^\d+$/.test(trimmed)) {
        return { success: false, binary: null, error: 'Decimal must be 0–65535' };
      }
      // Convert explicitly — reject non-integer strings
      num = Number(trimmed);
      if (!isInteger(num) || String(num) !== trimmed) {
        return { success: false, binary: null, error: 'Decimal must be 0–65535' };
      }
    } else {
      return { success: false, binary: null, error: 'Decimal must be 0–65535' };
    }

    if (!isWithin16Bit(num)) {
      return { success: false, binary: null, error: 'Decimal must be 0–65535' };
    }

    return { success: true, binary: formatBinary(num), error: null };
  }

  // ── Individual Operation Functions ─────────────────────────

  /**
   * Binary addition of two validated decimal integers.
   * @param {number} a
   * @param {number} b
   * @returns {{ success: boolean, binary: string|null, decimal: number|null, error: string|null }}
   */
  function addBinary(a, b) {
    var sum = a + b;
    if (sum > 0xFFFF) {
      return { success: false, binary: null, decimal: null, error: 'Result overflow: exceeds 16-bit range' };
    }
    return { success: true, binary: formatBinary(sum), decimal: sum, error: null };
  }

  /**
   * Binary subtraction of two validated decimal integers.
   * @param {number} a
   * @param {number} b
   * @returns {{ success: boolean, binary: string|null, decimal: number|null, error: string|null }}
   */
  function subtractBinary(a, b) {
    if (a < b) {
      return { success: false, binary: null, decimal: null, error: 'Result is negative (unsigned only)' };
    }
    var result = a - b;
    return { success: true, binary: formatBinary(result), decimal: result, error: null };
  }

  /**
   * Binary multiplication of two validated decimal integers.
   * @param {number} a
   * @param {number} b
   * @returns {{ success: boolean, binary: string|null, decimal: number|null, error: string|null }}
   */
  function multiplyBinary(a, b) {
    var result = a * b;
    if (result > 0xFFFF) {
      return { success: false, binary: null, decimal: null, error: 'Result overflow: exceeds 16-bit range' };
    }
    return { success: true, binary: formatBinary(result), decimal: result, error: null };
  }

  /**
   * Binary division (integer floor) of two validated decimal integers.
   * @param {number} a
   * @param {number} b
   * @returns {{ success: boolean, binary: string|null, decimal: number|null, remainder: number|undefined, error: string|null }}
   */
  function divideBinary(a, b) {
    if (b === 0) {
      return { success: false, binary: null, decimal: null, remainder: undefined, error: 'Cannot divide by zero' };
    }
    var quotient = Math.floor(a / b);
    var remainder = a - quotient * b;
    return { success: true, binary: formatBinary(quotient), decimal: quotient, remainder: remainder, error: null };
  }

  /**
   * Bitwise AND of two validated decimal integers.
   * @param {number} a
   * @param {number} b
   * @returns {{ success: boolean, binary: string|null, decimal: number|null, error: string|null }}
   */
  function andBinary(a, b) {
    var result = a & b;
    return { success: true, binary: formatBinary(result), decimal: result, error: null };
  }

  /**
   * Bitwise OR of two validated decimal integers.
   * @param {number} a
   * @param {number} b
   * @returns {{ success: boolean, binary: string|null, decimal: number|null, error: string|null }}
   */
  function orBinary(a, b) {
    var result = a | b;
    return { success: true, binary: formatBinary(result), decimal: result, error: null };
  }

  /**
   * Bitwise XOR of two validated decimal integers.
   * @param {number} a
   * @param {number} b
   * @returns {{ success: boolean, binary: string|null, decimal: number|null, error: string|null }}
   */
  function xorBinary(a, b) {
    var result = a ^ b;
    return { success: true, binary: formatBinary(result), decimal: result, error: null };
  }

  /**
   * 16-bit bitwise NOT of a validated decimal integer.
   * Result is always displayed as 16 bits.
   * @param {number} a
   * @returns {{ success: boolean, binary: string|null, decimal: number|null, error: string|null }}
   */
  function notBinary(a) {
    var result = (~a) & 0xFFFF;
    return { success: true, binary: formatBinary(result, 16), decimal: result, error: null };
  }

  /**
   * Left shift of a validated decimal integer by n bits (0–15).
   * Result is masked to 16 bits.
   * @param {number} a
   * @param {number} n
   * @returns {{ success: boolean, binary: string|null, decimal: number|null, error: string|null }}
   */
  function shiftLeftBinary(a, n) {
    var result = (a << n) & 0xFFFF;
    return { success: true, binary: formatBinary(result), decimal: result, error: null };
  }

  /**
   * Logical (zero-fill) right shift of a validated decimal integer by n bits (0–15).
   * @param {number} a
   * @param {number} n
   * @returns {{ success: boolean, binary: string|null, decimal: number|null, error: string|null }}
   */
  function shiftRightBinary(a, n) {
    var result = a >>> n;
    return { success: true, binary: formatBinary(result), decimal: result, error: null };
  }

  // ── Core Calculate Function ────────────────────────────────

  /** Set of recognised operation identifiers. */
  var VALID_OPS = {
    'add': true,
    'subtract': true,
    'multiply': true,
    'divide': true,
    'and': true,
    'or': true,
    'xor': true,
    'not': true,
    'shift-left': true,
    'shift-right': true
  };

  /**
   * Performs a binary arithmetic or bitwise operation.
   *
   * Validation order matches design specification  §6.2:
   *   1.  Unknown operation → E12
   *   2.  (non-NOT) B empty → E2
   *   3.  (non-NOT) B invalid chars → E4
   *   4.  (non-NOT) B length > 16 → E7
   *   5.  (non-NOT) B value > 65535 → E6
   *   6.  A empty → E1
   *   7.  A invalid chars → E3
   *   8.  A length > 16 → E7
   *   9.  A value > 65535 → E5
   *  10.  (shift) shift-by invalid → E11
   *  11.  Compute (delegates to operation function)
   *        - Division by zero → E8 (inside divideBinary)
   *        - Negative result → E9 (inside subtractBinary)
   *        - Overflow → E10 (inside addBinary / multiplyBinary)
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
  function calculate(operandA, operandB, operation, shiftBy) {
    // 1. Check operation is recognised → E12
    if (!Object.prototype.hasOwnProperty.call(VALID_OPS, operation)) {
      return {
        success: false,
        binary: null,
        decimal: null,
        error: "Unknown operation: '" + operation + "'"
      };
    }

    var isNot = (operation === 'not');
    var isShift = (operation === 'shift-left' || operation === 'shift-right');
    var skipB = isNot || isShift;
    var bValue, aValue;

    // ── Validate Operand B (skipped for NOT and shift operations) ──
    if (!skipB) {
      // 2. B empty → E2
      if (typeof operandB !== 'string' || operandB.length === 0) {
        return { success: false, binary: null, decimal: null, error: 'Operand B is empty' };
      }
      // 3. B invalid chars → E4
      if (!isValidBinary(operandB)) {
        return { success: false, binary: null, decimal: null, error: 'Operand B contains invalid binary characters' };
      }
      // 4. B length > 16 → E7
      if (operandB.length > 16) {
        return { success: false, binary: null, decimal: null, error: 'Binary input must be 16 characters or fewer' };
      }
      bValue = parseBinary(operandB);
      // 5. B > 65535 → E6
      if (bValue > 0xFFFF) {
        return { success: false, binary: null, decimal: null, error: 'Operand B exceeds 16-bit range (0–65535)' };
      }
    }

    // ── Validate Operand A ──
    // 6. A empty → E1
    if (typeof operandA !== 'string' || operandA.length === 0) {
      return { success: false, binary: null, decimal: null, error: 'Operand A is empty' };
    }
    // 7. A invalid chars → E3
    if (!isValidBinary(operandA)) {
      return { success: false, binary: null, decimal: null, error: 'Operand A contains invalid binary characters' };
    }
    // 8. A length > 16 → E7
    if (operandA.length > 16) {
      return { success: false, binary: null, decimal: null, error: 'Binary input must be 16 characters or fewer' };
    }
    aValue = parseBinary(operandA);
    // 9. A > 65535 → E5
    if (aValue > 0xFFFF) {
      return { success: false, binary: null, decimal: null, error: 'Operand A exceeds 16-bit range (0–65535)' };
    }

    // ── Validate shift-by (shift ops only) → E11 ──
    var shiftNum = 0;
    if (isShift) {
      if (typeof shiftBy === 'string') {
        var s = shiftBy.trim();
        if (s === '' || !/^\d+$/.test(s)) {
          return { success: false, binary: null, decimal: null, error: 'Shift amount must be 0–15' };
        }
        shiftNum = Number(s);
      } else if (typeof shiftBy === 'number') {
        shiftNum = shiftBy;
      } else {
        return { success: false, binary: null, decimal: null, error: 'Shift amount must be 0–15' };
      }
      if (!isInteger(shiftNum) || shiftNum < 0 || shiftNum > 15) {
        return { success: false, binary: null, decimal: null, error: 'Shift amount must be 0–15' };
      }
    }

    // ── Delegate to operation function ──
    // (E8, E9, E10 are handled inside the individual functions)
    switch (operation) {
      case 'add':         return addBinary(aValue, bValue);
      case 'subtract':    return subtractBinary(aValue, bValue);
      case 'multiply':    return multiplyBinary(aValue, bValue);
      case 'divide':      return divideBinary(aValue, bValue);
      case 'and':         return andBinary(aValue, bValue);
      case 'or':          return orBinary(aValue, bValue);
      case 'xor':         return xorBinary(aValue, bValue);
      case 'not':         return notBinary(aValue);
      case 'shift-left':  return shiftLeftBinary(aValue, shiftNum);
      case 'shift-right': return shiftRightBinary(aValue, shiftNum);
      /* istanbul ignore next */
      default:
        return { success: false, binary: null, decimal: null, error: "Unknown operation: '" + operation + "'" };
    }
  }

  // ── Expose on global object (window in browser, globalThis in Node) ──

  var root = typeof window !== 'undefined' ? window : globalThis;

  root.calculate = calculate;
  root.isValidBinary = isValidBinary;
  root.isWithin16Bit = isWithin16Bit;
  root.validateBinaryInput = validateBinaryInput;
  root.binaryToDecimal = binaryToDecimal;
  root.decimalToBinary = decimalToBinary;
  root.addBinary = addBinary;
  root.subtractBinary = subtractBinary;
  root.multiplyBinary = multiplyBinary;
  root.divideBinary = divideBinary;
  root.andBinary = andBinary;
  root.orBinary = orBinary;
  root.xorBinary = xorBinary;
  root.notBinary = notBinary;
  root.shiftLeftBinary = shiftLeftBinary;
  root.shiftRightBinary = shiftRightBinary;

  // Also expose as a convenience namespace
  root.BinaryCalc = {
    calculate: calculate,
    isValidBinary: isValidBinary,
    isWithin16Bit: isWithin16Bit,
    validateBinaryInput: validateBinaryInput,
    binaryToDecimal: binaryToDecimal,
    decimalToBinary: decimalToBinary,
    addBinary: addBinary,
    subtractBinary: subtractBinary,
    multiplyBinary: multiplyBinary,
    divideBinary: divideBinary,
    andBinary: andBinary,
    orBinary: orBinary,
    xorBinary: xorBinary,
    notBinary: notBinary,
    shiftLeftBinary: shiftLeftBinary,
    shiftRightBinary: shiftRightBinary
  };
})();
