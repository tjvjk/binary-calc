# Binary Calculator — Two Runs Compared

One task, two agentic coding tools. Both received the same assignment: build a browser-based binary arithmetic calculator from scratch. Below is a comparison of what each produced.

[Claude Code result](https://htmlpreview.github.io/?https://github.com/tjvjk/binary-calc/blob/main/claude/index.html)

[OpenCode result](https://htmlpreview.github.io/?https://github.com/tjvjk/binary-calc/blob/main/opencode/index.html)

---

## The Task

Build a browser binary calculator: 10 operations (arithmetic, bitwise, shifts) on 16-bit unsigned integers. Two files, no frameworks, no build step. Binary conversions must use only bitwise operators — no `parseInt`/`toString(2)`.

---

## Tools and Models

| | **Claude Code** | **OpenCode** |
|---|---|---|
| Tool | Claude Code CLI | OpenCode |
| Models | claude-sonnet-4-6, claude-haiku-4-5 | DeepSeek V4 Pro |
| Agent architecture | Single session, model switching by task complexity | Separate specialized agents: architect, developer, tester, reviewer, documenter |

### Prompts

**Claude Code** — single prompt to spawn a coordinated agent team:

```
Create an agent team to build a binary calculator web app.

Spawn these teammates:
- Architect: writes design.md — full spec: supported operations
  (add, subtract, multiply, divide, AND, OR, XOR, NOT, left/right shift),
  function signatures, input format (binary strings like "1010"),
  output format (binary + decimal), constraints (16-bit unsigned),
  edge cases list
- Developer: reads design.md, implements logic.js (pure logic,
  no parseInt/toString(2) allowed, only bitwise ops) and index.html
  (UI with input fields, operation buttons, result display in both
  binary and decimal, error messages, no external libraries)
- Reviewer: reads design.md + logic.js + index.html, writes review.md
  with status APPROVED or NEEDS CHANGES, lists critical and minor issues
- Developer again: reads review.md, fixes all CRITICAL issues,
  writes dev_done.md with list of changes
- Tester: reads design.md + logic.js, writes tests.js (tests every
  function including edge cases from design.md, outputs PASS/FAIL
  to console with summary), writes test_results.md
- Documenter: reads all files, writes README.md with what it is,
  how to open, supported operations with examples, known limitations

Execution order:
- Architect first
- Developer after Architect is done
- Reviewer and Tester in parallel after Developer is done
- Developer (fix) after Reviewer is done
- Documenter last, after everything is done
```

**OpenCode** — five short agent definitions in `.opencode/agents/`:

```markdown
# architect.md
You are a software architect. When invoked, read any existing files in the project,
then create design.md with: supported operations (add, subtract, multiply, divide,
AND, OR, XOR, NOT, left/right shift), function signatures, input format (binary
strings like "1010"), output format (binary + decimal), 16-bit unsigned constraint,
and a list of edge cases to test.

# developer.md
You are a developer. Read design.md and implement:
- logic.js: all operations using only bitwise ops, no parseInt/toString(2),
  expose via window.BinaryCalc = {...}, throw clear exceptions on invalid input
- index.html: UI with two binary inputs, buttons for each operation, result
  shown in binary and decimal, error messages, no external libraries

# reviewer.md
You are a code reviewer. Read design.md, logic.js, and index.html.
Write review.md with:
## Status: APPROVED / NEEDS CHANGES
## Issues (if any): [CRITICAL] ... / [MINOR] ...
## What's done well

# tester.md
You are a tester. Read design.md and logic.js.
Write tests.js that tests every function including all edge cases from design.md —
output PASS/FAIL per test plus summary.
Write test_results.md describing what works in the UI and what doesn't.

# documenter.md
You are a technical writer. Read all project files.
Write README.md: what it is, how to open (just open index.html),
all operations with examples like "1010 + 0110 = 10000", known limitations. No fluff.
```

---

## Stats

| | **Claude Code** | **OpenCode** |
|---|---|---|
| Time | 56m 31s | 1h 02m |
| Cost | **$1.96** | **$0.77** |
| Input tokens | 145 (sonnet) + 807 (haiku) | 240,700 |
| Output tokens | 50,600 (sonnet) + 16 (haiku) | 90,200 |
| Cache read | 956,300 (sonnet) | 2,600,000 |
| Cache write | 243,200 (sonnet) | — |
| Messages | — | 75 |

OpenCode was **2.5× cheaper** at roughly the same wall-clock time.

---

## What Was Produced

### Claude Code

- `index.html` + `logic.js` — strictly two files
- 10 operations per spec
- **127 tests** covering V1–V11, A1–A16, B1–B12, S1–S12, O1–O4
- Docs: `design.md`, `review.md`, `dev_done.md`, `README.md`

### OpenCode

- `index.html` + `logic.js` — same two files
- 10 operations + **bonus converter** (binary ↔ decimal in a separate section)
- **226 tests** — more due to the converter and broader edge case coverage
- Docs: equivalent set of files

---

## Key Differences

### 1. Scope

Claude Code followed the spec strictly. OpenCode added a binary ↔ decimal converter section that wasn't in the requirements. This expanded the test suite and introduced 14 distinct error codes (E1–E14 vs E1–E5 in Claude Code).

### 2. Error philosophy

The spec called for `throw Error(...)` from logic functions. Claude Code did that. OpenCode chose a different approach — functions return `{ success, binary, decimal, error }` objects instead of throwing. Cleaner for the UI consumer, though it diverges from the spec's letter.

### 3. Overflow behavior

| Situation | Claude Code | OpenCode |
|---|---|---|
| Addition overflow | Wrap mod 65536 (per spec) | Returns error |
| Subtraction underflow | Wrap mod 65536 (per spec) | Returns error |
| Multiplication overflow | Wrap mod 65536 (per spec) | Returns error |

Claude Code more accurately models 16-bit unsigned arithmetic semantics. OpenCode's approach is safer for end users but implements different semantics.

### 4. Binary conversion

The spec forbade `parseInt` and `toString(2)`. Claude Code implemented `binaryStringToInt` and `intToBinaryString` using only bitwise operations. OpenCode used the built-in `parseInt(str, 2)` and `result.toString(2)` — a deviation flagged in its own code review as a known limitation.

### 5. UX details

OpenCode added more polish: a dedicated "Shift By" input (instead of reusing Operand B for shift amounts), a remainder field for division, and an "OK" status line after successful calculations. Claude Code stayed closer to the minimal UI spec.

---

## Code Quality and Review

Both runs completed the full cycle: design → implementation → code review → fixes.

**Claude Code** received 6 review findings (all Minor): duplicated logic between `index.html` and `logic.js`, `module.exports` throwing in a browser context, tab order, `bitwiseNot` signature mismatch. All fixed.

**OpenCode** received 1 Medium and 5 Low findings. The main issue (Medium): shift operations validated Operand B and then silently discarded it — leaving the user with a confusing "Operand B is empty" error on empty input. Fixed: shifts now behave like NOT (Operand B disabled and ignored). Two Low findings were intentionally left as defense-in-depth.

---

## Summary

| | Claude Code | OpenCode |
|---|---|---|
| Spec compliance | Exact (including no-parseInt rule) | Mostly; a few deliberate deviations |
| Feature scope | Strictly per spec | Spec + converter |
| Error handling | Throws (per spec) | Return objects (better for UI) |
| Tests | 127 | 226 |
| Cost | $1.96 | $0.77 |
| Time | 56m | 62m |

Both tools delivered a working, tested product with a complete development cycle. Claude Code followed the spec more precisely. OpenCode was 2.5× cheaper and made more independent design decisions — some of which improved UX, some of which departed from the requirements.
