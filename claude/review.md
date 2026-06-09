# Code Review

## Status: APPROVED

## Critical Issues

None.

## Minor Issues

1. **`index.html` inlines all logic instead of loading `logic.js` via `<script src="logic.js">`**. The spec (section 8) permits this ("may load"), so it is not a violation, but it creates two independent copies of every function. If `logic.js` is updated, `index.html` will silently diverge. Consider replacing the inline block with a single `<script src="logic.js"></script>` and removing the `module.exports` guard, or keeping them deliberately in sync.

2. **`bitwiseNot` signature differs between the two copies**. `logic.js` line 216 declares `function bitwiseNot(a, b)` (b accepted and ignored, matching the spec). The inlined version in `index.html` line 324 declares `function bitwiseNot(a)` (b not even in the parameter list). Both produce the same output, but the inlined copy deviates from the spec signature `bitwiseNot(a, b)`.

3. **`module.exports` in `logic.js` will throw a `ReferenceError` in a browser environment** if the file is ever loaded directly via `<script src="logic.js">`. Wrapping it in `if (typeof module !== 'undefined') { module.exports = ...; }` would make the file safe for both Node.js (tests) and browser use.

4. **Operation selector appears between the two operand fields** (A → Operation → B). The spec section 7.2 describes input fields for A and B under "Input Section" and the selector under "Operation Selector" as a separate element. The current layout (A, then Operation, then B) means the tab order skips over operand B until the user has already picked an operation. Placing B directly after A (as implied by section 7.1's numbered list: inputs → selector → button) would give a more natural tab flow and match the spec's structural outline more closely.

5. **No `autocomplete="off"` equivalent on the `<select>` element**. Minor; browsers generally do not autocomplete selects, but making it explicit is consistent with the treatment of the text inputs.

6. **Result area uses `aria-live="polite"` (line 222) instead of `role="status"`** — both are reasonable, but `aria-live="polite"` is typically combined with `role="region"` or `role="status"` for a complete ARIA landmark. The error div correctly uses `role="alert"` (line 232) as required by spec section 7.9. The result div is not covered by that requirement, so this is only a polish note.

## Positive Observations

- All ten required operation functions (`add`, `subtract`, `multiply`, `divide`, `bitwiseAnd`, `bitwiseOr`, `bitwiseXor`, `bitwiseNot`, `leftShift`, `rightShift`) are present and correctly exported in `logic.js`.
- `binaryStringToInt` and `intToBinaryString` use only bitwise operators and arithmetic — no `parseInt`, `toString(2)`, or `Number()` with a radix, fully satisfying the constraint in section 4 and 5.
- `validate` returns the exact error message strings required by section 9 for all five cases, in the correct order of precedence (type check → empty → length → character set).
- `wrapUint16` correctly handles both overflow (> 65535) and underflow (negative) via `((n % 65536) + 65536) % 65536`.
- `bitwiseNot` correctly masks with `& 0xFFFF` to neutralise JavaScript's 32-bit signed flip, producing the right 16-bit result for all inputs including edge cases B8–B10.
- Shift functions correctly short-circuit to 0 when `n >= 16` (spec cases S4, S5, S8, S12) and use `>>>` (unsigned right shift) in `rightShift` to guarantee logical rather than arithmetic behaviour.
- Division by zero is caught after validation and throws `Error('Division by zero')`, matching the exact string required by section 9 and spec case A13.
- The UI correctly disables operand B when NOT is selected and re-enables it on any other selection, with the state also initialised on page load via `updateOperandBState()`.
- All `<input>` elements have properly associated `<label>` elements (matching `for`/`id`), and the `<select>` has a visible "Operation" label — satisfying all of section 7.9.
- `#error` carries `role="alert"` as required, ensuring screen readers announce validation and runtime errors.
- The Enter key is wired on both input fields to trigger `calculate()`, satisfying the requirement in section 7.4.
- `optgroup` elements group operations into Arithmetic, Bitwise, and Shift as recommended by section 7.7, with all ten correct `value` attributes and display labels.
- The binary result value is wrapped in `<span class="value-binary">` which applies `font-family: 'Courier New', Courier, monospace`, satisfying the monospace requirement in section 7.5.
