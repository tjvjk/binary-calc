# Fix Pass — Post Code Review

## Status

No Critical Issues existed. All changes below address Minor Issues only. Review status remains: **APPROVED**.

## Changes Made

1. **Guarded `module.exports` in `logic.js`** (addresses review issue 3)
   Wrapped the `module.exports` block in `if (typeof module !== 'undefined') { ... }` so the file no longer throws a `ReferenceError` when loaded directly in a browser via `<script src="logic.js">`. The Node.js test environment is unaffected.

2. **Removed inlined logic from `index.html`; load `logic.js` via `<script src="logic.js">`** (addresses review issue 1)
   Deleted the entire "Logic (inlined from logic.js)" script block (~110 lines). Added `<script src="logic.js"></script>` immediately before the main UI script block. There is now a single source of truth for all calculation logic; divergence between the two copies is no longer possible.

3. **Unified `bitwiseNot` dispatch signature** (addresses review issue 2)
   The inlined copy in `index.html` declared `bitwiseNot(a)` (one parameter) while `logic.js` declared `bitwiseNot(a, b)` (two parameters, `b` ignored). Now that the inline copy is removed and `logic.js` is loaded directly, only the spec-correct `bitwiseNot(a, b)` form exists. The OPERATIONS dispatch entry for `not` was updated from `(a) => bitwiseNot(a)` to `(a, b) => bitwiseNot(a, b)`, and the special-case `(op === 'not') ? fn(a) : fn(a, b)` branch in `calculate()` was simplified to a uniform `fn(a, b)` call for all operations.

4. **Fixed tab order: Operand A → Operand B → Operation → Calculate** (addresses review issue 4)
   Moved the Operation `<select>` field below the Operand B `<input>` field in the HTML source. Previously the layout was A → Operation → B, causing the tab cursor to reach the operation selector before the user had entered the second operand. The new order matches the spec's structural outline (inputs first, then selector, then button).

5. **Added `autocomplete="off"` to `<select id="operation">`** (addresses review issue 5)
   Added the attribute for consistency with the two text inputs that already carry `autocomplete="off"`.

6. **Added `role="status"` to `#result` div** (addresses review issue 6)
   Combined `role="status"` with the existing `aria-live="polite"` attribute, making the result region a proper ARIA landmark. The `#error` div already had `role="alert"` and was not changed.

## Files Modified

- `/Users/dm/indiehacking/binary-calc/logic.js` — changes 1 only
- `/Users/dm/indiehacking/binary-calc/index.html` — changes 2, 3, 4, 5, 6

## Critical Issues

None existed in the review. None were introduced by these changes.
