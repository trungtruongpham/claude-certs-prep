---
phase: 1
title: "Phase 1: Test count and checks"
status: completed
priority: P1
effort: "10 min"
dependencies: []
---

# Phase 1: Test count and checks

## Goal

The site and the checks read the number of tests and practice questions from `content/exams.json`, and the structure check catches near-duplicates and answers given away by length. Learners see no change yet.

## Files

- Modify: `content/exams.json`, `src/lib/types.ts`, `src/lib/test-session.ts`, `scripts/check-questions.mjs`, `tests/test-session.test.ts`, `tests/browser/site.browser.ts`
- Modify: `content/questions/ccar-f/s1.json` to `s6.json` (only the `pool` value)
- Create: `scripts/similar-questions.mjs`, `tests/similar-questions.test.ts`

## Steps

1. Add `testCount` and `practiceCount` to each exam with today's values: 2 and 70, or 1 and 90 for CCAR-F.
2. Rename the CCAR-F pool `test` to `test-1`. Saved tests store question IDs, so a test in progress is not affected.
3. Change `Pool` to `'practice' | `test-${number}``. Make `listTests` build its list from `testCount`. Keep the name "Full test" when there is only one.
4. In `check-questions.mjs`, build the allowed pools from `testCount`. For the exams without scenarios, compare practice with `practiceCount` split by domain weight. For CCAR-F, compare it with `practiceCount / 6` per scenario.
5. Add the near-duplicate check. It compares the words of the stem and the correct options, without common words, for every pair in an exam (shared words divided by all words). A score of 0.40 or more fails. The highest score in the current bank is 0.32. `--similar` lists pairs from 0.25 for reading by hand, because word overlap misses a repeat in different words.
6. Add the length check. It fails when the correct option is the only longest one in more than one third of the single-answer questions. Today the exams are at 21% to 31%. Skip it with `--partial`.
7. Browser tests: run the perfect-score test for every test of every exam, not only the first. In the phone test, click the first start button, because CCAR-F will have two.

## Todo

- [x] Test and practice counts come from `content/exams.json`
- [x] CCAR-F pool renamed, with IDs unchanged
- [x] Near-duplicate and length checks added, with unit tests for a repeat, a reworded pair and an unrelated pair
- [x] Browser tests cover every full test

## Verification

- `npm run check:questions`, `npm run typecheck` and `npm test` pass.
- `npm run build && npm run test:browser` passes.
- `git diff` on the CCAR-F files shows only `pool` lines.
