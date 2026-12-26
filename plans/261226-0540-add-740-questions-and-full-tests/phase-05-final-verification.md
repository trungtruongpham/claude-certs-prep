---
phase: 5
title: "Phase 5: Final verification"
status: completed
priority: P1
effort: "10 min"
dependencies: [4]
---

# Phase 5: Final verification

## Goal

The whole site is proven with the full bank, and the documentation matches it.

## Files

- Modify: `docs/maintaining-the-question-bank.md` (pool names, `testCount`, `practiceCount`, the two new checks)
- Create: `reports/results.md` in this plan folder

## Steps

1. Run `npm run typecheck`, `npm test`, `npm run check:citations`, `npm run build` and `npm run test:browser`.
2. Start a test and answer practice questions in a build of the old bank. Then load the new build with the same browser data. The test, the answers and the practice position must still be there.
3. Look at the test start page and the practice page of CCAR-F and one other exam, at desktop and phone width.
4. Update the guide. Record the final counts, the review results and every question changed by the review in `reports/results.md`.

## Todo

- [x] All checks pass on the full bank
- [x] Progress saved with the old bank still loads
- [x] Pages checked at both widths
- [x] Guide updated and results recorded

## Verification

- `npm run check:questions` totals 1,760: 360 for CCAR-F and 350 for each other exam.
- Every success criterion in [the plan](./plan.md) is checked against its evidence.
