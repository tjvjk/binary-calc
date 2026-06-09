# Dev Done — Review Fixes

## Issues Addressed / Fixed

### MEDIUM Severity

**Issue 1 — Shift operations silently discard Operand B (confusing UX)**

- **`logic.js`**: Added `skipB` variable that treats both NOT and shift operations identically for B-validation gating. The `if (!isNot)` guard on the B validation block was changed to `if (!skipB)`, where `skipB = isNot || isShift`. This means shift operations no longer validate Operand B — the user can leave it empty and the calculation still works, matching NOT's behavior.

- **`index.html`**: Updated `updateOperationUI()` to disable the Operand B input and show a placeholder `(ignored for shift)` when a shift operation is selected, just like NOT shows `(ignored for NOT)`. Previously only NOT got this treatment.

- **`tests.js`**: Updated the test `"Shift with empty B -> E2"` to reflect the new behavior — it now asserts success (B ignored) rather than an error.

**Issue 4 — Remainder field lingers on-screen when switching from Divide to another operation**

- **`index.html`**: Added a block inside `updateOperationUI()` that hides the remainder group (`#remainder-group`) and clears `result-remainder.value` whenever the selected operation is not `"divide"`. Previously the remainder field from a prior division calculation stayed visible (with stale data) until the next calculation click.

### LOW Severity (quick wins)

**Issue 5 — `result-remainder` uses `<input readonly>` instead of semantic `<output>`**

- **`index.html`**: Changed `<input type="text" id="result-remainder" readonly tabindex="-1">` to `<output id="result-remainder" tabindex="-1"></output>`. The `<output>` element is the semantically correct HTML element for displaying computed results and matches the design spec (§10.5). All `.value` assignments still work identically.

**Issue 6 — `hasOwnProperty` called directly on object literal (fragile pattern)**

- **`logic.js`**: Changed `VALID_OPS.hasOwnProperty(operation)` to `Object.prototype.hasOwnProperty.call(VALID_OPS, operation)`. This is the safer pattern that avoids the risk of a shadowed `hasOwnProperty` property on the object literal.

## Issues Intentionally NOT Fixed

**Issue 2 — Custom `parseBinary` used instead of `parseInt(binaryStr, 2)`**

The custom bitwise implementation produces identical results to `parseInt(binaryStr, 2)` for all valid 16-bit binary strings. Both approaches are functionally equivalent. The custom function is arguably more robust in very-old-JS environments and is entirely self-contained. The design spec treats this conversion as a guideline, not a strict mandate, and the review itself rates this as LOW. No functional benefit to changing it.

**Issue 3 — Operand range checks E5/E6 are unreachable dead code**

The checks `if (aValue > 0xFFFF)` (E5) and `if (bValue > 0xFFFF)` (E6) can never fire because the length check (`str.length > 16`, E7) fires first for any string that would parse to a value > 65535. However, these checks are harmless defense-in-depth — if the validation order were ever restructured, or if `parseBinary` were replaced with something that could produce an out-of-range value from a short string, these guards would catch the error. Removing them provides no benefit and creates future risk. Left as-is.

## Test Results

```
Passed: 226
Failed: 0
Total:  226

All tests PASSED!
```

All 226 tests pass after the changes. The one test that was updated (`"Shift with empty B"`) was testing the old/wrong behavior that Issue 1 fixed — it now correctly asserts the new behavior where shift ops ignore B just like NOT.
