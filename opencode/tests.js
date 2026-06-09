'use strict';

// ═══════════════════════════════════════════════════════════
//  Test Harness
// ═══════════════════════════════════════════════════════════

var passed = 0;
var failed = 0;
var failures = [];

function test(name, fn) {
  try {
    fn();
    passed++;
    console.log('PASS: ' + name);
  } catch (e) {
    failed++;
    failures.push({ name: name, error: e.message });
    console.log('FAIL: ' + name + ' — ' + e.message);
  }
}

function assertEqual(actual, expected, msg) {
  if (actual !== expected) {
    throw new Error(msg || ('Expected ' + JSON.stringify(expected) + ', got ' + JSON.stringify(actual)));
  }
}

function assertTrue(actual, msg) {
  if (actual !== true) {
    throw new Error(msg || ('Expected true, got ' + JSON.stringify(actual)));
  }
}

function assertFalse(actual, msg) {
  if (actual !== false) {
    throw new Error(msg || ('Expected false, got ' + JSON.stringify(actual)));
  }
}

function assertType(actual, expectedType, msg) {
  if (typeof actual !== expectedType) {
    throw new Error(msg || ('Expected type ' + expectedType + ', got ' + (typeof actual)));
  }
}

// ═══════════════════════════════════════════════════════════
//  Load logic.js — create mock window so IIFE attaches there
// ═══════════════════════════════════════════════════════════

global.window = {};

var fs = require('fs');
var path = require('path');
var logicCode = fs.readFileSync(path.join(__dirname, 'logic.js'), 'utf8');
eval(logicCode);

// Grab references from window
var calc        = window.calculate;
var isValidBin  = window.isValidBinary;
var isWithin16  = window.isWithin16Bit;
var validateBin = window.validateBinaryInput;
var binToDec    = window.binaryToDecimal;
var decToBin    = window.decimalToBinary;
var addBin      = window.addBinary;
var subBin      = window.subtractBinary;
var mulBin      = window.multiplyBinary;
var divBin      = window.divideBinary;
var andBin      = window.andBinary;
var orBin       = window.orBinary;
var xorBin      = window.xorBinary;
var notBin      = window.notBinary;
var shlBin      = window.shiftLeftBinary;
var shrBin      = window.shiftRightBinary;
var BC          = window.BinaryCalc;


// ═══════════════════════════════════════════════════════════
//  1. Verify All Exports on window
// ═══════════════════════════════════════════════════════════

console.log('\n=== 1. Verifying Exports on window ===');

test('window.calculate is function', function () {
  assertType(window.calculate, 'function');
});
test('window.isValidBinary is function', function () {
  assertType(window.isValidBinary, 'function');
});
test('window.isWithin16Bit is function', function () {
  assertType(window.isWithin16Bit, 'function');
});
test('window.validateBinaryInput is function', function () {
  assertType(window.validateBinaryInput, 'function');
});
test('window.binaryToDecimal is function', function () {
  assertType(window.binaryToDecimal, 'function');
});
test('window.decimalToBinary is function', function () {
  assertType(window.decimalToBinary, 'function');
});
test('window.addBinary is function', function () {
  assertType(window.addBinary, 'function');
});
test('window.subtractBinary is function', function () {
  assertType(window.subtractBinary, 'function');
});
test('window.multiplyBinary is function', function () {
  assertType(window.multiplyBinary, 'function');
});
test('window.divideBinary is function', function () {
  assertType(window.divideBinary, 'function');
});
test('window.andBinary is function', function () {
  assertType(window.andBinary, 'function');
});
test('window.orBinary is function', function () {
  assertType(window.orBinary, 'function');
});
test('window.xorBinary is function', function () {
  assertType(window.xorBinary, 'function');
});
test('window.notBinary is function', function () {
  assertType(window.notBinary, 'function');
});
test('window.shiftLeftBinary is function', function () {
  assertType(window.shiftLeftBinary, 'function');
});
test('window.shiftRightBinary is function', function () {
  assertType(window.shiftRightBinary, 'function');
});
test('window.BinaryCalc namespace exists (object)', function () {
  assertType(window.BinaryCalc, 'object');
});

var BCNames = ['calculate','isValidBinary','isWithin16Bit','validateBinaryInput',
               'binaryToDecimal','decimalToBinary',
               'addBinary','subtractBinary','multiplyBinary','divideBinary',
               'andBinary','orBinary','xorBinary','notBinary',
               'shiftLeftBinary','shiftRightBinary'];

test('BinaryCalc namespace has all 16 functions', function () {
  for (var i = 0; i < BCNames.length; i++) {
    assertType(window.BinaryCalc[BCNames[i]], 'function',
               'BinaryCalc.' + BCNames[i] + ' missing or not a function');
  }
});


// ═══════════════════════════════════════════════════════════
//  2. isValidBinary
// ═══════════════════════════════════════════════════════════

console.log('\n=== 2. isValidBinary ===');

test('isValidBinary("1010") -> true', function () {
  assertTrue(isValidBin('1010'));
});
test('isValidBinary("0") -> true', function () {
  assertTrue(isValidBin('0'));
});
test('isValidBinary("1") -> true', function () {
  assertTrue(isValidBin('1'));
});
test('isValidBinary("0000") -> true', function () {
  assertTrue(isValidBin('0000'));
});
test('isValidBinary("1111111111111111") -> true (16 ones)', function () {
  assertTrue(isValidBin('1111111111111111'));
});
test('isValidBinary("") -> false (empty)', function () {
  assertFalse(isValidBin(''));
});
test('isValidBinary("102") -> false (contains 2)', function () {
  assertFalse(isValidBin('102'));
});
test('isValidBinary("abc") -> false', function () {
  assertFalse(isValidBin('abc'));
});
test('isValidBinary("10 10") -> false (space)', function () {
  assertFalse(isValidBin('10 10'));
});
test('isValidBinary("10a0") -> false (letter)', function () {
  assertFalse(isValidBin('10a0'));
});
test('isValidBinary("  1010  ") -> false (whitespace)', function () {
  assertFalse(isValidBin('  1010  '));
});
test('isValidBinary(1010) -> false (number, not string)', function () {
  assertFalse(isValidBin(1010));
});
test('isValidBinary(null) -> false', function () {
  assertFalse(isValidBin(null));
});
test('isValidBinary(undefined) -> false', function () {
  assertFalse(isValidBin(undefined));
});
test('isValidBinary("2") -> false', function () {
  assertFalse(isValidBin('2'));
});


// ═══════════════════════════════════════════════════════════
//  3. isWithin16Bit
// ═══════════════════════════════════════════════════════════

console.log('\n=== 3. isWithin16Bit ===');

test('isWithin16Bit(0) -> true', function () {
  assertTrue(isWithin16(0));
});
test('isWithin16Bit(1) -> true', function () {
  assertTrue(isWithin16(1));
});
test('isWithin16Bit(32768) -> true', function () {
  assertTrue(isWithin16(32768));
});
test('isWithin16Bit(65535) -> true (max boundary)', function () {
  assertTrue(isWithin16(65535));
});
test('isWithin16Bit(65536) -> false (exceeds)', function () {
  assertFalse(isWithin16(65536));
});
test('isWithin16Bit(-1) -> false (negative)', function () {
  assertFalse(isWithin16(-1));
});
test('isWithin16Bit(3.5) -> false (not integer)', function () {
  assertFalse(isWithin16(3.5));
});
test('isWithin16Bit(NaN) -> false', function () {
  assertFalse(isWithin16(NaN));
});
test('isWithin16Bit(Infinity) -> false', function () {
  assertFalse(isWithin16(Infinity));
});
test('isWithin16Bit(-Infinity) -> false', function () {
  assertFalse(isWithin16(-Infinity));
});
test('isWithin16Bit("0") -> false (string)', function () {
  assertFalse(isWithin16('0'));
});
test('isWithin16Bit(null) -> false', function () {
  assertFalse(isWithin16(null));
});
test('isWithin16Bit(undefined) -> false', function () {
  assertFalse(isWithin16(undefined));
});


// ═══════════════════════════════════════════════════════════
//  4. validateBinaryInput
// ═══════════════════════════════════════════════════════════

console.log('\n=== 4. validateBinaryInput ===');

test('validateBinaryInput("1010","Operand A") -> null (valid)', function () {
  assertEqual(validateBin('1010', 'Operand A'), null);
});
test('validateBinaryInput("0","Op") -> null', function () {
  assertEqual(validateBin('0', 'Op'), null);
});
test('validateBinaryInput("1111111111111111","X") -> null (boundary)', function () {
  assertEqual(validateBin('1111111111111111', 'X'), null);
});
test('validateBinaryInput("0000000000000000","X") -> null (16 zeros)', function () {
  assertEqual(validateBin('0000000000000000', 'X'), null);
});
test('validateBinaryInput("","Operand A") -> "Operand A is empty" (E1)', function () {
  assertEqual(validateBin('', 'Operand A'), 'Operand A is empty');
});
test('validateBinaryInput("","Operand B") -> "Operand B is empty" (E2)', function () {
  assertEqual(validateBin('', 'Operand B'), 'Operand B is empty');
});
test('validateBinaryInput("102","X") -> "X contains invalid binary characters" (E3/E4)', function () {
  assertEqual(validateBin('102', 'X'), 'X contains invalid binary characters');
});
test('validateBinaryInput("abc","Field") -> "Field contains invalid binary characters"', function () {
  assertEqual(validateBin('abc', 'Field'), 'Field contains invalid binary characters');
});
test('validateBinaryInput("11111111111111111","Op") -> length error (E7, 17 chars)', function () {
  assertEqual(validateBin('11111111111111111', 'Op'), 'Binary input must be 16 characters or fewer');
});
test('validateBinaryInput(null,"Foo") -> "Foo is empty" (non-string)', function () {
  assertEqual(validateBin(null, 'Foo'), 'Foo is empty');
});
test('validateBinaryInput(undefined,"Bar") -> "Bar is empty"', function () {
  assertEqual(validateBin(undefined, 'Bar'), 'Bar is empty');
});
test('validateBinaryInput E5 unreachable: 16-char binary never exceeds 65535', function () {
  // 16 chars of 1's = 65535, which passes; 17 chars triggers E7 first
  assertEqual(validateBin('1111111111111111', 'X'), null);
  assertEqual(validateBin('11111111111111111', 'X'), 'Binary input must be 16 characters or fewer');
});


// ═══════════════════════════════════════════════════════════
//  5. binaryToDecimal  (T29-T32 + extras)
// ═══════════════════════════════════════════════════════════

console.log('\n=== 5. binaryToDecimal ===');

// T29
test('T29: binaryToDecimal("1111") -> success, decimal 15', function () {
  var r = binToDec('1111');
  assertTrue(r.success, 'Expected success');
  assertEqual(r.decimal, 15);
  assertEqual(r.error, null);
});
// T30
test('T30: binaryToDecimal("0000") -> success, decimal 0', function () {
  var r = binToDec('0000');
  assertTrue(r.success);
  assertEqual(r.decimal, 0);
});
// T31
test('T31: binaryToDecimal("abcd") -> error (E13: invalid binary)', function () {
  var r = binToDec('abcd');
  assertFalse(r.success);
  assertEqual(r.decimal, null);
  assertEqual(r.error, 'Invalid binary input for conversion');
});
// T32
test('T32: binaryToDecimal("1111111111111111") -> success, decimal 65535', function () {
  var r = binToDec('1111111111111111');
  assertTrue(r.success);
  assertEqual(r.decimal, 65535);
});

test('binaryToDecimal("0") -> success, decimal 0', function () {
  var r = binToDec('0');
  assertTrue(r.success);
  assertEqual(r.decimal, 0);
});
test('binaryToDecimal("1") -> success, decimal 1', function () {
  var r = binToDec('1');
  assertTrue(r.success);
  assertEqual(r.decimal, 1);
});
test('binaryToDecimal("") -> error (empty)', function () {
  var r = binToDec('');
  assertFalse(r.success);
  assertEqual(r.error, 'Invalid binary input for conversion');
});
test('binaryToDecimal("11111111111111111") -> error (17 chars)', function () {
  var r = binToDec('11111111111111111');
  assertFalse(r.success);
  assertEqual(r.error, 'Invalid binary input for conversion');
});
test('binaryToDecimal("102") -> error (non-binary)', function () {
  var r = binToDec('102');
  assertFalse(r.success);
  assertEqual(r.error, 'Invalid binary input for conversion');
});
test('binaryToDecimal(null) -> error (not a string)', function () {
  var r = binToDec(null);
  assertFalse(r.success);
  assertEqual(r.error, 'Invalid binary input for conversion');
});
test('binaryToDecimal("  1010  ") -> error (spaces = E13)', function () {
  var r = binToDec('  1010  ');
  assertFalse(r.success);
  assertEqual(r.error, 'Invalid binary input for conversion');
});


// ═══════════════════════════════════════════════════════════
//  6. decimalToBinary  (T33-T38 + extras)
// ═══════════════════════════════════════════════════════════

console.log('\n=== 6. decimalToBinary ===');

// T33
test('T33: decimalToBinary(15) -> success, binary "1111"', function () {
  var r = decToBin(15);
  assertTrue(r.success);
  assertEqual(r.binary, '1111');
  assertEqual(r.error, null);
});
// T34
test('T34: decimalToBinary(0) -> success, binary "0"', function () {
  var r = decToBin(0);
  assertTrue(r.success);
  assertEqual(r.binary, '0');
});
// T35
test('T35: decimalToBinary(65535) -> success, binary "1111111111111111"', function () {
  var r = decToBin(65535);
  assertTrue(r.success);
  assertEqual(r.binary, '1111111111111111');
});
// T36
test('T36: decimalToBinary(65536) -> error (E14: exceeds range)', function () {
  var r = decToBin(65536);
  assertFalse(r.success);
  assertEqual(r.binary, null);
  assertEqual(r.error, 'Decimal must be 0–65535');
});
// T37
test('T37: decimalToBinary(-1) -> error (negative)', function () {
  var r = decToBin(-1);
  assertFalse(r.success);
  assertEqual(r.binary, null);
  assertEqual(r.error, 'Decimal must be 0–65535');
});
// T38
test('T38: decimalToBinary(3.5) -> error (not an integer)', function () {
  var r = decToBin(3.5);
  assertFalse(r.success);
  assertEqual(r.binary, null);
  assertEqual(r.error, 'Decimal must be 0–65535');
});

test('decimalToBinary("15") -> success, binary "1111"', function () {
  var r = decToBin('15');
  assertTrue(r.success);
  assertEqual(r.binary, '1111');
});
test('decimalToBinary("0") -> success, binary "0"', function () {
  var r = decToBin('0');
  assertTrue(r.success);
  assertEqual(r.binary, '0');
});
test('decimalToBinary("65535") -> success, binary all 1s', function () {
  var r = decToBin('65535');
  assertTrue(r.success);
  assertEqual(r.binary, '1111111111111111');
});
test('decimalToBinary("65536") -> error via string', function () {
  var r = decToBin('65536');
  assertFalse(r.success);
  assertEqual(r.error, 'Decimal must be 0–65535');
});
test('decimalToBinary("-1") -> error (string negative)', function () {
  var r = decToBin('-1');
  assertFalse(r.success);
  assertEqual(r.error, 'Decimal must be 0–65535');
});
test('decimalToBinary("3.5") -> error (string float)', function () {
  var r = decToBin('3.5');
  assertFalse(r.success);
  assertEqual(r.error, 'Decimal must be 0–65535');
});
test('decimalToBinary("") -> error (empty string)', function () {
  var r = decToBin('');
  assertFalse(r.success);
  assertEqual(r.error, 'Decimal must be 0–65535');
});
test('decimalToBinary("abc") -> error (non-numeric)', function () {
  var r = decToBin('abc');
  assertFalse(r.success);
  assertEqual(r.error, 'Decimal must be 0–65535');
});
test('decimalToBinary(null) -> error', function () {
  var r = decToBin(null);
  assertFalse(r.success);
  assertEqual(r.error, 'Decimal must be 0–65535');
});
test('decimalToBinary("  15  ") -> success (function trims whitespace)', function () {
  var r = decToBin('  15  ');
  assertTrue(r.success);
  assertEqual(r.binary, '1111');
  assertEqual(r.error, null);
});
test('decimalToBinary("007") -> error (leading zeros rejected)', function () {
  var r = decToBin('007');
  assertFalse(r.success);
  assertEqual(r.error, 'Decimal must be 0–65535');
});
test('decimalToBinary(NaN) -> error', function () {
  var r = decToBin(NaN);
  assertFalse(r.success);
  assertEqual(r.error, 'Decimal must be 0–65535');
});


// ═══════════════════════════════════════════════════════════
//  7. Individual Operation Functions
// ═══════════════════════════════════════════════════════════

// ── 7a. addBinary ──
console.log('\n=== 7a. addBinary ===');

test('addBinary(10, 2) -> decimal 12, binary "1100"', function () {
  var r = addBin(10, 2);
  assertTrue(r.success);
  assertEqual(r.binary, '1100');
  assertEqual(r.decimal, 12);
  assertEqual(r.error, null);
});
test('addBinary(0, 0) -> decimal 0, binary "0"', function () {
  var r = addBin(0, 0);
  assertTrue(r.success);
  assertEqual(r.binary, '0');
  assertEqual(r.decimal, 0);
});
test('addBinary(65535, 0) -> boundary ok', function () {
  var r = addBin(65535, 0);
  assertTrue(r.success);
  assertEqual(r.decimal, 65535);
  assertEqual(r.binary, '1111111111111111');
});
test('addBinary(65535, 1) -> overflow (E10)', function () {
  var r = addBin(65535, 1);
  assertFalse(r.success);
  assertEqual(r.binary, null);
  assertEqual(r.decimal, null);
  assertEqual(r.error, 'Result overflow: exceeds 16-bit range');
});
test('addBinary(32768, 32768) -> overflow', function () {
  var r = addBin(32768, 32768);
  assertFalse(r.success);
  assertEqual(r.error, 'Result overflow: exceeds 16-bit range');
});

// ── 7b. subtractBinary ──
console.log('\n=== 7b. subtractBinary ===');

// T11
test('subtractBinary(10, 3) -> decimal 7, binary "111" (T11)', function () {
  var r = subBin(10, 3);
  assertTrue(r.success);
  assertEqual(r.binary, '111');
  assertEqual(r.decimal, 7);
});
test('subtractBinary(10, 10) -> decimal 0, binary "0"', function () {
  var r = subBin(10, 10);
  assertTrue(r.success);
  assertEqual(r.binary, '0');
  assertEqual(r.decimal, 0);
});
// T12 / E9
test('subtractBinary(3, 10) -> negative error (E9/T12)', function () {
  var r = subBin(3, 10);
  assertFalse(r.success);
  assertEqual(r.binary, null);
  assertEqual(r.decimal, null);
  assertEqual(r.error, 'Result is negative (unsigned only)');
});
test('subtractBinary(0, 1) -> negative error', function () {
  var r = subBin(0, 1);
  assertFalse(r.success);
  assertEqual(r.error, 'Result is negative (unsigned only)');
});
test('subtractBinary(65535, 65535) -> decimal 0', function () {
  var r = subBin(65535, 65535);
  assertTrue(r.success);
  assertEqual(r.decimal, 0);
});

// ── 7c. multiplyBinary ──
console.log('\n=== 7c. multiplyBinary ===');

// T13
test('multiplyBinary(10, 3) -> decimal 30, binary "11110" (T13)', function () {
  var r = mulBin(10, 3);
  assertTrue(r.success);
  assertEqual(r.binary, '11110');
  assertEqual(r.decimal, 30);
});
test('multiplyBinary(0, 5) -> decimal 0', function () {
  var r = mulBin(0, 5);
  assertTrue(r.success);
  assertEqual(r.binary, '0');
  assertEqual(r.decimal, 0);
});
// T14
test('multiplyBinary(32768, 2) -> overflow (T14)', function () {
  var r = mulBin(32768, 2);
  assertFalse(r.success);
  assertEqual(r.error, 'Result overflow: exceeds 16-bit range');
});
test('multiplyBinary(256, 256) -> overflow', function () {
  var r = mulBin(256, 256);
  assertFalse(r.success);
  assertEqual(r.error, 'Result overflow: exceeds 16-bit range');
});
test('multiplyBinary(255, 255) -> 65025, within range', function () {
  var r = mulBin(255, 255);
  assertTrue(r.success);
  assertEqual(r.decimal, 65025);
});

// ── 7d. divideBinary ──
console.log('\n=== 7d. divideBinary ===');

// T15
test('divideBinary(10, 3) -> quotient 3, remainder 1 (T15)', function () {
  var r = divBin(10, 3);
  assertTrue(r.success);
  assertEqual(r.binary, '11');
  assertEqual(r.decimal, 3);
  assertEqual(r.remainder, 1);
  assertEqual(r.error, null);
});
// T16 / E8
test('divideBinary(10, 0) -> divide by zero error (E8/T16)', function () {
  var r = divBin(10, 0);
  assertFalse(r.success);
  assertEqual(r.binary, null);
  assertEqual(r.decimal, null);
  assertEqual(r.remainder, undefined);
  assertEqual(r.error, 'Cannot divide by zero');
});
// T17
test('divideBinary(1, 2) -> quotient 0, remainder 1 (T17)', function () {
  var r = divBin(1, 2);
  assertTrue(r.success);
  assertEqual(r.binary, '0');
  assertEqual(r.decimal, 0);
  assertEqual(r.remainder, 1);
});
test('divideBinary(0, 5) -> quotient 0, remainder 0', function () {
  var r = divBin(0, 5);
  assertTrue(r.success);
  assertEqual(r.decimal, 0);
  assertEqual(r.remainder, 0);
  assertEqual(r.binary, '0');
});
test('divideBinary(100, 7) -> quotient 14, remainder 2', function () {
  var r = divBin(100, 7);
  assertTrue(r.success);
  assertEqual(r.decimal, 14);
  assertEqual(r.remainder, 2);
});
test('divideBinary(65535, 1) -> quotient 65535, remainder 0', function () {
  var r = divBin(65535, 1);
  assertTrue(r.success);
  assertEqual(r.decimal, 65535);
  assertEqual(r.remainder, 0);
  assertEqual(r.binary, '1111111111111111');
});

// ── 7e. andBinary ──
console.log('\n=== 7e. andBinary ===');

// T18
test('andBinary(12, 10) -> decimal 8, binary "1000" (T18)', function () {
  var r = andBin(12, 10);
  assertTrue(r.success);
  assertEqual(r.binary, '1000');
  assertEqual(r.decimal, 8);
});
test('andBinary(65535, 0) -> decimal 0', function () {
  var r = andBin(65535, 0);
  assertTrue(r.success);
  assertEqual(r.decimal, 0);
  assertEqual(r.binary, '0');
});
test('andBinary(65535, 65535) -> decimal 65535', function () {
  var r = andBin(65535, 65535);
  assertTrue(r.success);
  assertEqual(r.decimal, 65535);
});
test('andBinary(0xAAAA, 0x5555) -> 0 (no overlapping bits)', function () {
  var r = andBin(0xAAAA, 0x5555);
  assertTrue(r.success);
  assertEqual(r.decimal, 0);
});

// ── 7f. orBinary ──
console.log('\n=== 7f. orBinary ===');

// T19
test('orBinary(12, 10) -> decimal 14, binary "1110" (T19)', function () {
  var r = orBin(12, 10);
  assertTrue(r.success);
  assertEqual(r.binary, '1110');
  assertEqual(r.decimal, 14);
});
test('orBinary(0, 0) -> decimal 0', function () {
  var r = orBin(0, 0);
  assertTrue(r.success);
  assertEqual(r.decimal, 0);
});
test('orBinary(0xAAAA, 0x5555) -> 65535', function () {
  var r = orBin(0xAAAA, 0x5555);
  assertTrue(r.success);
  assertEqual(r.decimal, 65535);
});

// ── 7g. xorBinary ──
console.log('\n=== 7g. xorBinary ===');

// T20
test('xorBinary(12, 10) -> decimal 6, binary "110" (T20)', function () {
  var r = xorBin(12, 10);
  assertTrue(r.success);
  assertEqual(r.binary, '110');
  assertEqual(r.decimal, 6);
});
test('xorBinary(0, 0) -> decimal 0', function () {
  var r = xorBin(0, 0);
  assertTrue(r.success);
  assertEqual(r.decimal, 0);
});
test('xorBinary(65535, 65535) -> decimal 0', function () {
  var r = xorBin(65535, 65535);
  assertTrue(r.success);
  assertEqual(r.decimal, 0);
});
test('xorBinary(0xAAAA, 0x5555) -> 65535', function () {
  var r = xorBin(0xAAAA, 0x5555);
  assertTrue(r.success);
  assertEqual(r.decimal, 65535);
});

// ── 7h. notBinary ──
console.log('\n=== 7h. notBinary ===');

// T21 — NOT must be 16-bit output
test('T21: notBinary(10) -> decimal 65525, binary "1111111111110101" (16 bits)', function () {
  var r = notBin(10);
  assertTrue(r.success);
  assertEqual(r.binary, '1111111111110101');
  assertEqual(r.decimal, 65525);
  assertEqual(r.binary.length, 16, 'NOT result must be exactly 16 bits');
});
test('notBinary(0) -> all 1s, 16 bits', function () {
  var r = notBin(0);
  assertTrue(r.success);
  assertEqual(r.binary, '1111111111111111');
  assertEqual(r.decimal, 65535);
  assertEqual(r.binary.length, 16);
});
test('notBinary(65535) -> all 0s, 16 bits', function () {
  var r = notBin(65535);
  assertTrue(r.success);
  assertEqual(r.binary, '0000000000000000');
  assertEqual(r.decimal, 0);
  assertEqual(r.binary.length, 16);
});
test('notBinary(1) -> 65534, 16 bits', function () {
  var r = notBin(1);
  assertTrue(r.success);
  assertEqual(r.binary, '1111111111111110');
  assertEqual(r.decimal, 65534);
  assertEqual(r.binary.length, 16);
});
test('notBinary(0xAAAA) -> 0x5555 = 21845, 16 bits', function () {
  var r = notBin(0xAAAA);
  assertTrue(r.success);
  assertEqual(r.decimal, 0x5555);
  assertEqual(r.binary, '0101010101010101');
  assertEqual(r.binary.length, 16);
});

// ── 7i. shiftLeftBinary ──
console.log('\n=== 7i. shiftLeftBinary ===');

// T22
test('T22: shiftLeftBinary(1, 3) -> decimal 8, binary "1000"', function () {
  var r = shlBin(1, 3);
  assertTrue(r.success);
  assertEqual(r.binary, '1000');
  assertEqual(r.decimal, 8);
});
// T23 — MSB shifts out, masked to 16-bit
test('T23: shiftLeftBinary(32768, 1) -> decimal 0, binary "0" (MSB falls off)', function () {
  var r = shlBin(32768, 1);
  assertTrue(r.success);
  assertEqual(r.binary, '0');
  assertEqual(r.decimal, 0);
});
// T25 — shift by 0 should be no change
test('shiftLeftBinary(128, 0) -> decimal 128, binary "10000000"', function () {
  var r = shlBin(128, 0);
  assertTrue(r.success);
  assertEqual(r.decimal, 128);
  assertEqual(r.binary, '10000000');
});
test('shiftLeftBinary(1, 15) -> decimal 32768', function () {
  var r = shlBin(1, 15);
  assertTrue(r.success);
  assertEqual(r.decimal, 32768);
  assertEqual(r.binary, '1000000000000000');
});
test('shiftLeftBinary(0xFFFF, 4) -> masked to 65520', function () {
  var r = shlBin(0xFFFF, 4);
  assertTrue(r.success);
  assertEqual(r.decimal, 65520);
});
test('shiftLeftBinary(0, 5) -> 0', function () {
  var r = shlBin(0, 5);
  assertTrue(r.success);
  assertEqual(r.decimal, 0);
  assertEqual(r.binary, '0');
});

// ── 7j. shiftRightBinary ──
console.log('\n=== 7j. shiftRightBinary ===');

// T24
test('T24: shiftRightBinary(128, 4) -> decimal 8, binary "1000"', function () {
  var r = shrBin(128, 4);
  assertTrue(r.success);
  assertEqual(r.binary, '1000');
  assertEqual(r.decimal, 8);
});
test('shiftRightBinary(65535, 15) -> decimal 1, binary "1"', function () {
  var r = shrBin(65535, 15);
  assertTrue(r.success);
  assertEqual(r.decimal, 1);
  assertEqual(r.binary, '1');
});
test('shiftRightBinary(1, 1) -> decimal 0 (bit falls off)', function () {
  var r = shrBin(1, 1);
  assertTrue(r.success);
  assertEqual(r.decimal, 0);
  assertEqual(r.binary, '0');
});
test('shiftRightBinary(128, 0) -> unchanged', function () {
  var r = shrBin(128, 0);
  assertTrue(r.success);
  assertEqual(r.decimal, 128);
  assertEqual(r.binary, '10000000');
});
test('shiftRightBinary(65535, 0) -> unchanged', function () {
  var r = shrBin(65535, 0);
  assertTrue(r.success);
  assertEqual(r.decimal, 65535);
});
test('shiftRightBinary(0, 7) -> 0', function () {
  var r = shrBin(0, 7);
  assertTrue(r.success);
  assertEqual(r.decimal, 0);
  assertEqual(r.binary, '0');
});


// ═══════════════════════════════════════════════════════════
//  8. calculate() — Input Validation (Design T1-T8)
// ═══════════════════════════════════════════════════════════

console.log('\n=== 8. calculate() — Input Validation (T1-T8) ===');

// T1: Empty A with valid B
test('T1: calculate("", "1", "add") -> E1 "Operand A is empty"', function () {
  var r = calc('', '1', 'add');
  assertFalse(r.success);
  assertEqual(r.error, 'Operand A is empty');
});

// T2: Empty B with valid A
test('T2: calculate("1", "", "add") -> E2 "Operand B is empty"', function () {
  var r = calc('1', '', 'add');
  assertFalse(r.success);
  assertEqual(r.error, 'Operand B is empty');
});

// T3: A contains non-binary char '2'
test('T3: calculate("102", "1", "add") -> E3 "Operand A contains invalid binary characters"', function () {
  var r = calc('102', '1', 'add');
  assertFalse(r.success);
  assertEqual(r.error, 'Operand A contains invalid binary characters');
});

// T4: A = "abc"
test('T4: calculate("abc", "1", "add") -> E3 invalid chars', function () {
  var r = calc('abc', '1', 'add');
  assertFalse(r.success);
  assertEqual(r.error, 'Operand A contains invalid binary characters');
});

// T5: A = "" (empty)
test('T5: calculate("", "1", "add") -> E1 "Operand A is empty"', function () {
  var r = calc('', '1', 'add');
  assertFalse(r.success);
  assertEqual(r.error, 'Operand A is empty');
});

// T6: A = 17 ones (17 bits) -> E7
test('T6: calculate("11111111111111111", "0", "add") -> E7 "Binary input must be 16 characters or fewer"', function () {
  var r = calc('11111111111111111', '0', 'add');
  assertFalse(r.success);
  assertEqual(r.error, 'Binary input must be 16 characters or fewer');
});

// T7: A = 16 ones (valid boundary)
test('T7: calculate("1111111111111111", "0", "add") -> success (valid boundary)', function () {
  var r = calc('1111111111111111', '0', 'add');
  assertTrue(r.success, 'Expected success for 16-bit boundary');
  assertEqual(r.decimal, 65535);
  assertEqual(r.binary, '1111111111111111');
});

// T8: A = "10000000000000000" (17 bits, value 65536) -> E7 (length)
test('T8: calculate("10000000000000000", "0", "add") -> E7 length error (17 chars)', function () {
  var r = calc('10000000000000000', '0', 'add');
  assertFalse(r.success);
  assertEqual(r.error, 'Binary input must be 16 characters or fewer');
});

// Validation order: B errors reported before A errors
test('Validation order: both A and B have errors -> B error returned first', function () {
  var r = calc('', '', 'add');
  assertFalse(r.success);
  assertEqual(r.error, 'Operand B is empty', 'B validation happens before A');
});


// ═══════════════════════════════════════════════════════════
//  9. calculate() — Arithmetic (Design T9-T17)
// ═══════════════════════════════════════════════════════════

console.log('\n=== 9. calculate() — Arithmetic (T9-T17) ===');

// T9
test('T9: calculate("0001", "0001", "add") -> success, binary "10", decimal 2', function () {
  var r = calc('0001', '0001', 'add');
  assertTrue(r.success);
  assertEqual(r.binary, '10');
  assertEqual(r.decimal, 2);
});

// T10: overflow
test('T10: calculate("1111111111111111", "1", "add") -> E10 overflow', function () {
  var r = calc('1111111111111111', '1', 'add');
  assertFalse(r.success);
  assertEqual(r.error, 'Result overflow: exceeds 16-bit range');
});

// T11
test('T11: calculate("1010", "0011", "subtract") -> binary "111", decimal 7', function () {
  var r = calc('1010', '0011', 'subtract');
  assertTrue(r.success);
  assertEqual(r.binary, '111');
  assertEqual(r.decimal, 7);
});

// T12
test('T12: calculate("0011", "1010", "subtract") -> E9 negative result', function () {
  var r = calc('0011', '1010', 'subtract');
  assertFalse(r.success);
  assertEqual(r.error, 'Result is negative (unsigned only)');
});

// T13
test('T13: calculate("1010", "0011", "multiply") -> binary "11110", decimal 30', function () {
  var r = calc('1010', '0011', 'multiply');
  assertTrue(r.success);
  assertEqual(r.binary, '11110');
  assertEqual(r.decimal, 30);
});

// T14
test('T14: calculate("1000000000000000", "10", "multiply") -> E10 overflow', function () {
  var r = calc('1000000000000000', '10', 'multiply');
  assertFalse(r.success);
  assertEqual(r.error, 'Result overflow: exceeds 16-bit range');
});

// T15
test('T15: calculate("1010", "0011", "divide") -> quotient binary "11", decimal 3, remainder 1', function () {
  var r = calc('1010', '0011', 'divide');
  assertTrue(r.success);
  assertEqual(r.binary, '11');
  assertEqual(r.decimal, 3);
  assertEqual(r.remainder, 1);
});

// T16
test('T16: calculate("1010", "0", "divide") -> E8 divide by zero', function () {
  var r = calc('1010', '0', 'divide');
  assertFalse(r.success);
  assertEqual(r.error, 'Cannot divide by zero');
});

// T17
test('T17: calculate("1", "10", "divide") -> quotient 0, remainder 1', function () {
  var r = calc('1', '10', 'divide');
  assertTrue(r.success);
  assertEqual(r.binary, '0');
  assertEqual(r.decimal, 0);
  assertEqual(r.remainder, 1);
});


// ═══════════════════════════════════════════════════════════
//  10. calculate() — Bitwise (Design T18-T26)
// ═══════════════════════════════════════════════════════════

console.log('\n=== 10. calculate() — Bitwise (T18-T26) ===');

// T18
test('T18: calculate("1100", "1010", "and") -> binary "1000", decimal 8', function () {
  var r = calc('1100', '1010', 'and');
  assertTrue(r.success);
  assertEqual(r.binary, '1000');
  assertEqual(r.decimal, 8);
});

// T19
test('T19: calculate("1100", "1010", "or") -> binary "1110", decimal 14', function () {
  var r = calc('1100', '1010', 'or');
  assertTrue(r.success);
  assertEqual(r.binary, '1110');
  assertEqual(r.decimal, 14);
});

// T20
test('T20: calculate("1100", "1010", "xor") -> binary "110", decimal 6', function () {
  var r = calc('1100', '1010', 'xor');
  assertTrue(r.success);
  assertEqual(r.binary, '110');
  assertEqual(r.decimal, 6);
});

// T21 — NOT: 16-bit complement
test('T21: calculate("0000000000001010", "", "not") -> binary "1111111111110101", decimal 65525', function () {
  var r = calc('0000000000001010', '', 'not');
  assertTrue(r.success);
  assertEqual(r.binary, '1111111111110101');
  assertEqual(r.decimal, 65525);
  assertEqual(r.binary.length, 16, 'NOT result must be exactly 16 bits');
});

// T22
test('T22: calculate("0000000000000001", "0", "shift-left", 3) -> binary "1000", decimal 8', function () {
  var r = calc('0000000000000001', '0', 'shift-left', 3);
  assertTrue(r.success);
  assertEqual(r.binary, '1000');
  assertEqual(r.decimal, 8);
});

// T23
test('T23: calculate("1000000000000000", "0", "shift-left", 1) -> binary "0", decimal 0', function () {
  var r = calc('1000000000000000', '0', 'shift-left', 1);
  assertTrue(r.success);
  assertEqual(r.binary, '0');
  assertEqual(r.decimal, 0);
});

// T24
test('T24: calculate("10000000", "0", "shift-right", 4) -> binary "1000", decimal 8', function () {
  var r = calc('10000000', '0', 'shift-right', 4);
  assertTrue(r.success);
  assertEqual(r.binary, '1000');
  assertEqual(r.decimal, 8);
});

// T25: shift by 0 — no change
test('T25: calculate("1", "0", "shift-left", 0) -> success, binary "1", decimal 1', function () {
  var r = calc('1', '0', 'shift-left', 0);
  assertTrue(r.success);
  assertEqual(r.binary, '1');
  assertEqual(r.decimal, 1);
});

// T26: shift by 16 — error
test('T26: calculate("1", "0", "shift-left", 16) -> E11 "Shift amount must be 0-15"', function () {
  var r = calc('1', '0', 'shift-left', 16);
  assertFalse(r.success);
  assertEqual(r.error, 'Shift amount must be 0–15');
});


// ═══════════════════════════════════════════════════════════
//  11. calculate() — NOT Specifics (Design T27-T28)
// ═══════════════════════════════════════════════════════════

console.log('\n=== 11. calculate() — NOT Specifics (T27-T28) ===');

// T27: NOT with B empty (should work since B is ignored)
test('T27: calculate("1010", "", "not") -> works, B ignored', function () {
  var r = calc('1010', '', 'not');
  assertTrue(r.success);
  assertEqual(r.decimal, (~10) & 0xFFFF);
  assertEqual(r.binary.length, 16);
});

// T28: NOT with B non-empty (B still ignored)
test('T28: calculate("1010", "11111111", "not") -> works, B ignored', function () {
  var r = calc('1010', '11111111', 'not');
  assertTrue(r.success);
  assertEqual(r.decimal, (~10) & 0xFFFF);
  assertEqual(r.binary.length, 16);
});


// ═══════════════════════════════════════════════════════════
//  12. Edge/Boundary Cases (Design T41-T45)
// ═══════════════════════════════════════════════════════════

console.log('\n=== 12. Edge/Boundary Cases (T41-T45) ===');

// T41: both operands are "0"
test('T41: calculate("0", "0", "add") -> decimal 0, binary "0"', function () {
  var r = calc('0', '0', 'add');
  assertTrue(r.success);
  assertEqual(r.binary, '0');
  assertEqual(r.decimal, 0);
});

// T42: leading zeros
test('T42: calculate("00001010", "00000010", "add") -> 10 + 2 = 12, binary "1100"', function () {
  var r = calc('00001010', '00000010', 'add');
  assertTrue(r.success);
  assertEqual(r.decimal, 12);
  assertEqual(r.binary, '1100');
});

// T43: very long leading zeros (16 zeros)
test('T43: calculate("0000000000000000", "0", "add") -> parsed as 0 + 0 = 0', function () {
  var r = calc('0000000000000000', '0', 'add');
  assertTrue(r.success);
  assertEqual(r.decimal, 0);
  assertEqual(r.binary, '0');
});

// T44: negative shift amount -> E11
test('T44: calculate("1", "0", "shift-left", -1) -> E11 "Shift amount must be 0-15"', function () {
  var r = calc('1', '0', 'shift-left', -1);
  assertFalse(r.success);
  assertEqual(r.error, 'Shift amount must be 0–15');
});

// T45: untrimmed whitespace in inputs
// Design says trimming happens in DOM layer (index.html), not in logic.js.
// So calculate() with untrimmed input returns invalid characters error.
test('T45: calculate("  1010  ", "  0011  ", "add") -> E3/E4 (spaces are non-binary)', function () {
  var r = calc('  1010  ', '  0011  ', 'add');
  assertFalse(r.success);
  // B validated first: "  0011  " contains spaces -> E4
  assertEqual(r.error, 'Operand B contains invalid binary characters',
    'Whitespace not trimmed by logic.js (trimming is DOM layer responsibility)');
});

// T45b: trimmed inputs produce correct result
test('T45b: calculate("1010", "0011", "add") -> correctly computes (caller-trimmed)', function () {
  var r = calc('1010', '0011', 'add');
  assertTrue(r.success);
  assertEqual(r.decimal, 10 + 3);
});


// ═══════════════════════════════════════════════════════════
//  13. Error Cases E1-E14 (explicit verification)
// ═══════════════════════════════════════════════════════════

console.log('\n=== 13. Error Cases E1-E14 ===');

// E1: Operand A is empty
test('E1: calculate("", "1", "add") -> "Operand A is empty"', function () {
  var r = calc('', '1', 'add');
  assertFalse(r.success);
  assertEqual(r.error, 'Operand A is empty');
});

// E2: Operand B is empty (all ops except NOT)
test('E2: calculate("1", "", "add") -> "Operand B is empty"', function () {
  var r = calc('1', '', 'add');
  assertFalse(r.success);
  assertEqual(r.error, 'Operand B is empty');
});

// E3: A contains invalid binary characters
test('E3: calculate("102", "1", "add") -> "Operand A contains invalid binary characters"', function () {
  var r = calc('102', '1', 'add');
  assertFalse(r.success);
  assertEqual(r.error, 'Operand A contains invalid binary characters');
});

// E4: B contains invalid binary characters (except NOT)
test('E4: calculate("1", "102", "add") -> "Operand B contains invalid binary characters"', function () {
  var r = calc('1', '102', 'add');
  assertFalse(r.success);
  assertEqual(r.error, 'Operand B contains invalid binary characters');
});

// E5: A exceeds 16-bit range — unreachable via calculate() because
//     length check (E7) fires first for any string >16 chars,
//     and ≤16 chars can't exceed 65535. Exists as defensive check.
test('E5: defensive check exists but unreachable via calculate() (caught by E7 first)', function () {
  // Verify 17-char string triggers E7, not E5
  var r = calc('11111111111111111', '0', 'add');
  assertFalse(r.success);
  assertEqual(r.error, 'Binary input must be 16 characters or fewer',
    '17 chars triggers E7 (length), never reaches E5');
});

// E6: B exceeds 16-bit range — same as E5, unreachable
test('E6: defensive check exists but unreachable via calculate() (E7 fires first)', function () {
  var r = calc('0', '11111111111111111', 'add');
  assertFalse(r.success);
  assertEqual(r.error, 'Binary input must be 16 characters or fewer');
});

// E7: Binary input too long (>16 chars)
test('E7: calculate("1", "11111111111111111", "add") -> "Binary input must be 16 characters or fewer"', function () {
  var r = calc('1', '11111111111111111', 'add');
  assertFalse(r.success);
  assertEqual(r.error, 'Binary input must be 16 characters or fewer');
});

// E8: Division by zero
test('E8: calculate("1010", "0", "divide") -> "Cannot divide by zero"', function () {
  var r = calc('1010', '0', 'divide');
  assertFalse(r.success);
  assertEqual(r.error, 'Cannot divide by zero');
});

// E9: Subtraction result negative
test('E9: calculate("1", "10", "subtract") -> "Result is negative (unsigned only)"', function () {
  var r = calc('1', '10', 'subtract');
  assertFalse(r.success);
  assertEqual(r.error, 'Result is negative (unsigned only)');
});

// E10: Result overflow
test('E10a: calculate("1111111111111111", "1", "add") -> "Result overflow: exceeds 16-bit range"', function () {
  var r = calc('1111111111111111', '1', 'add');
  assertFalse(r.success);
  assertEqual(r.error, 'Result overflow: exceeds 16-bit range');
});
test('E10b: calculate("1000000000000000", "10", "multiply") -> overflow', function () {
  var r = calc('1000000000000000', '10', 'multiply');
  assertFalse(r.success);
  assertEqual(r.error, 'Result overflow: exceeds 16-bit range');
});

// E11: Invalid shift amount
test('E11a: calculate("1", "0", "shift-left", -1) -> "Shift amount must be 0-15"', function () {
  var r = calc('1', '0', 'shift-left', -1);
  assertFalse(r.success);
  assertEqual(r.error, 'Shift amount must be 0–15');
});
test('E11b: calculate("1", "0", "shift-left", 16) -> "Shift amount must be 0-15"', function () {
  var r = calc('1', '0', 'shift-left', 16);
  assertFalse(r.success);
  assertEqual(r.error, 'Shift amount must be 0–15');
});
test('E11c: calculate("1", "0", "shift-left", "abc") -> "Shift amount must be 0-15"', function () {
  var r = calc('1', '0', 'shift-left', 'abc');
  assertFalse(r.success);
  assertEqual(r.error, 'Shift amount must be 0–15');
});
test('E11d: calculate("1", "0", "shift-left", 3.5) -> "Shift amount must be 0-15"', function () {
  var r = calc('1', '0', 'shift-left', 3.5);
  assertFalse(r.success);
  assertEqual(r.error, 'Shift amount must be 0–15');
});
test('E11e: calculate("1", "0", "shift-left") -> "Shift amount must be 0-15" (missing arg)', function () {
  var r = calc('1', '0', 'shift-left');
  assertFalse(r.success);
  assertEqual(r.error, 'Shift amount must be 0–15');
});

// E12: Unknown operation
test('E12: calculate("1", "1", "foobar") -> "Unknown operation: \'foobar\'"', function () {
  var r = calc('1', '1', 'foobar');
  assertFalse(r.success);
  assertEqual(r.error, "Unknown operation: 'foobar'");
});

// E13: Converter invalid binary input
test('E13: binaryToDecimal("abcd") -> "Invalid binary input for conversion"', function () {
  var r = binToDec('abcd');
  assertFalse(r.success);
  assertEqual(r.error, 'Invalid binary input for conversion');
});

// E14: Converter invalid decimal input
test('E14: decimalToBinary(65536) -> "Decimal must be 0-65535"', function () {
  var r = decToBin(65536);
  assertFalse(r.success);
  assertEqual(r.error, 'Decimal must be 0–65535');
});


// ═══════════════════════════════════════════════════════════
//  14. Additional Comprehensive Tests
// ═══════════════════════════════════════════════════════════

console.log('\n=== 14. Additional Comprehensive Tests ===');

// ── calculate() with all 10 operations ──
test('calculate add: "1010"+"0011" -> 13', function () {
  var r = calc('1010', '0011', 'add');
  assertTrue(r.success);
  assertEqual(r.decimal, 13);
  assertEqual(r.binary, '1101');
});
test('calculate subtract: "1111"-"0011" -> 12', function () {
  var r = calc('1111', '0011', 'subtract');
  assertTrue(r.success);
  assertEqual(r.decimal, 12);
  assertEqual(r.binary, '1100');
});
test('calculate multiply: "101"*"11" -> 15', function () {
  var r = calc('101', '11', 'multiply');
  assertTrue(r.success);
  assertEqual(r.decimal, 15);
  assertEqual(r.binary, '1111');
});
test('calculate divide: "1100"/"11" -> 4 remainder 0', function () {
  var r = calc('1100', '11', 'divide');
  assertTrue(r.success);
  assertEqual(r.decimal, 4);
  assertEqual(r.remainder, 0);
  assertEqual(r.binary, '100');
});
test('calculate AND: "1111" AND "1010" -> 10', function () {
  var r = calc('1111', '1010', 'and');
  assertTrue(r.success);
  assertEqual(r.decimal, 10);
});
test('calculate OR: "1000" OR "0011" -> 11', function () {
  var r = calc('1000', '0011', 'or');
  assertTrue(r.success);
  assertEqual(r.decimal, 11);
});
test('calculate XOR: "1111" XOR "1010" -> 5', function () {
  var r = calc('1111', '1010', 'xor');
  assertTrue(r.success);
  assertEqual(r.decimal, 5);
});
test('calculate NOT: "0" -> 65535, 16 bits', function () {
  var r = calc('0', '0', 'not');
  assertTrue(r.success);
  assertEqual(r.decimal, 65535);
  assertEqual(r.binary.length, 16);
});
test('calculate shift-left: "1" << 4 -> 16', function () {
  var r = calc('1', '0', 'shift-left', 4);
  assertTrue(r.success);
  assertEqual(r.decimal, 16);
  assertEqual(r.binary, '10000');
});
test('calculate shift-right: "10000" >> 2 -> 4', function () {
  var r = calc('10000', '0', 'shift-right', 2);
  assertTrue(r.success);
  assertEqual(r.decimal, 4);
  assertEqual(r.binary, '100');
});

// ── Division remainder across many cases ──
test('Division: 17/5 -> quotient 3, remainder 2', function () {
  var r = divBin(17, 5);
  assertTrue(r.success);
  assertEqual(r.decimal, 3);
  assertEqual(r.remainder, 2);
});
test('Division: 20/4 -> quotient 5, remainder 0', function () {
  var r = divBin(20, 4);
  assertTrue(r.success);
  assertEqual(r.decimal, 5);
  assertEqual(r.remainder, 0);
});
test('Division: 7/8 -> quotient 0, remainder 7', function () {
  var r = divBin(7, 8);
  assertTrue(r.success);
  assertEqual(r.decimal, 0);
  assertEqual(r.remainder, 7);
});

// ── Shift operations with various shift amounts ──
test('Shift left by 0 -> no change', function () {
  var r = calc('1010', '0', 'shift-left', 0);
  assertTrue(r.success);
  assertEqual(r.decimal, 10);
  assertEqual(r.binary, '1010');
});
test('Shift right by 0 -> no change', function () {
  var r = calc('1010', '0', 'shift-right', 0);
  assertTrue(r.success);
  assertEqual(r.decimal, 10);
  assertEqual(r.binary, '1010');
});
test('Shift left by 8: 255 << 8 -> 65280', function () {
  var r = calc('11111111', '0', 'shift-left', 8);
  assertTrue(r.success);
  assertEqual(r.decimal, 0xFF00);
});
test('Shift right by 8: 65280 >> 8 -> 255', function () {
  var r = calc('1111111100000000', '0', 'shift-right', 8);
  assertTrue(r.success);
  assertEqual(r.decimal, 255);
});
test('Shift left by 15: 1 << 15 -> 32768', function () {
  var r = calc('1', '0', 'shift-left', 15);
  assertTrue(r.success);
  assertEqual(r.decimal, 32768);
});
test('Shift right by 15: 32768 >> 15 -> 1', function () {
  var r = calc('1000000000000000', '0', 'shift-right', 15);
  assertTrue(r.success);
  assertEqual(r.decimal, 1);
});

// ── Boundary values ──
test('Max add: 32767 + 32768 -> 65535 (max)', function () {
  var r = calc('111111111111111', '1000000000000000', 'add');
  assertTrue(r.success);
  assertEqual(r.decimal, 65535);
});
test('0 + 0 = 0 for all ops', function () {
  var ops = ['add','subtract','multiply','and','or','xor'];
  for (var i = 0; i < ops.length; i++) {
    var r = calc('0', '0', ops[i]);
    assertTrue(r.success, ops[i] + ' with 0,0 should succeed');
    assertEqual(r.decimal, 0, ops[i] + ' result decimal should be 0');
    assertEqual(r.binary, '0', ops[i] + ' result binary should be "0"');
  }
});
test('NOT of max value 65535 -> 0 (16 bits)', function () {
  var r = calc('1111111111111111', '', 'not');
  assertTrue(r.success);
  assertEqual(r.decimal, 0);
  assertEqual(r.binary, '0000000000000000');
  assertEqual(r.binary.length, 16);
});

// ── NOT always returns 16-bit even for small values ──
test('NOT of 0 -> 16-bit all-1s string', function () {
  var r = calc('0', '', 'not');
  assertTrue(r.success);
  assertEqual(r.binary, '1111111111111111');
  assertEqual(r.binary.length, 16);
});
test('NOT of 1 -> 16-bit string with one 0', function () {
  var r = calc('1', '', 'not');
  assertTrue(r.success);
  assertEqual(r.binary, '1111111111111110');
  assertEqual(r.binary.length, 16);
});

// ── Result object shape checks ──
test('Success result shape has all required fields', function () {
  var r = calc('10', '1', 'add');
  assertEqual(r.success, true);
  assertType(r.binary, 'string');
  assertType(r.decimal, 'number');
  assertEqual(r.error, null);
});
test('Error result shape has all required fields', function () {
  var r = calc('', '1', 'add');
  assertEqual(r.success, false);
  assertEqual(r.binary, null);
  assertEqual(r.decimal, null);
  assertType(r.error, 'string');
});
test('Division success includes remainder field', function () {
  var r = calc('1010', '11', 'divide');  // 10 / 3 in decimal
  assertTrue(r.success);
  assertType(r.remainder, 'number');
});
test('Non-division result has no remainder key (undefined)', function () {
  var r = calc('1010', '11', 'add');  // 10 + 3 = 13 in decimal
  assertTrue(r.success);
  // remainder should be undefined (not preset or undefined)
  var hasRemainder = ('remainder' in r) && r.remainder !== undefined;
  assertFalse(hasRemainder, 'Non-division result should not have a defined remainder');
});

// ── Shift ignores B (like NOT) since B is irrelevant for shifts ──
test('Shift with empty B -> works (B ignored, like NOT)', function () {
  var r = calc('1', '', 'shift-left', 1);
  assertTrue(r.success);
  assertEqual(r.decimal, 2);
  assertEqual(r.binary, '10');
});

// ── Converter: both inputs empty -> no error (T39) ──
// This is UI-level behavior (index.html handles both-empty case).
// At logic level: empty binaryToDecimal/binaryToDecimal return errors.
test('T39: binaryToDecimal("") -> error (logic level)', function () {
  var r = binToDec('');
  assertFalse(r.success);
  assertEqual(r.error, 'Invalid binary input for conversion');
});
test('T39: decimalToBinary("") -> error (logic level)', function () {
  var r = decToBin('');
  assertFalse(r.success);
  assertEqual(r.error, 'Decimal must be 0–65535');
});

// ── Converter: only one filled -> only that one runs (T40) ──
// This is UI behavior; at logic level, both functions should work independently
test('T40: binaryToDecimal("1010") works independently', function () {
  var r = binToDec('1010');
  assertTrue(r.success);
  assertEqual(r.decimal, 10);
});
test('T40: decimalToBinary(10) works independently', function () {
  var r = decToBin(10);
  assertTrue(r.success);
  assertEqual(r.binary, '1010');
});

// ── BinaryCalc namespace identity with window functions ──
test('BinaryCalc namespace functions === window functions', function () {
  for (var i = 0; i < BCNames.length; i++) {
    assertEqual(BC[BCNames[i]], window[BCNames[i]],
      'BinaryCalc.' + BCNames[i] + ' should be same as window.' + BCNames[i]);
  }
});

// ── formatBinary handles zero correctly with/without padding ──
test('NOT binary output is always exactly 16 characters', function () {
  var testValues = ['0', '1', '1010', '1111111111111111', '1010101010101010'];
  for (var i = 0; i < testValues.length; i++) {
    var r = calc(testValues[i], '', 'not');
    assertTrue(r.success);
    assertEqual(r.binary.length, 16,
      'NOT(' + testValues[i] + ') should be 16 chars, got ' + r.binary.length + ': ' + r.binary);
  }
});

// ── Non-NOT operations don't force 16-bit padding ──
test('Add result is not forced to 16 bits (natural length)', function () {
  var r = calc('1', '1', 'add');
  assertTrue(r.success);
  assertEqual(r.binary, '10'); // 2 bits, not 16
});


// ═══════════════════════════════════════════════════════════
//  SUMMARY
// ═══════════════════════════════════════════════════════════

var total = passed + failed;
console.log('\n' + '='.repeat(60));
console.log('TEST SUMMARY');
console.log('='.repeat(60));
console.log('Passed: ' + passed);
console.log('Failed: ' + failed);
console.log('Total:  ' + total);
console.log('');

if (failures.length > 0) {
  console.log('FAILURE DETAILS:');
  for (var j = 0; j < failures.length; j++) {
    console.log('  [' + (j + 1) + '] ' + failures[j].name);
    console.log('      Error: ' + failures[j].error);
  }
  console.log('');
}

if (failed === 0) {
  console.log('All tests PASSED!');
} else {
  console.log(failed + ' test(s) FAILED.');
}

process.exit(failed > 0 ? 1 : 0);
