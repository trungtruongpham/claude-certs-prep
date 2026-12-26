---
phase: 3
title: "Phase 3: CCAR-F questions"
status: completed
priority: P1
effort: "25 min"
dependencies: [2]
---

# Phase 3: CCAR-F questions

## Goal

CCAR-F has a second full test and 180 practice questions.

## Files

- Create: `content/questions/ccar-f/s1b.json` to `s6b.json`, 30 questions each: 15 for `test-2` and 15 for `practice`. IDs follow the file name, for example `ccar-f-s1b-01`.
- Modify: `content/exams.json` (`testCount` 2 and `practiceCount` 180, after the questions pass)

## Steps

1. Write one scenario at a time from the coverage list. Run `node scripts/check-questions.mjs ccar-f --partial` after each file.
2. Run `node scripts/check-citations.mjs ccar-f` and fix any quote that is not on its page.
3. Read the pairs listed by `--similar`, and replace real repeats.
4. Review without the key: export each question with its options in a new order and without `correct`, `why` or `explanation`. Answer it from the cited page, then compare. Fix or replace every mismatch or unclear question, and review the replacement in the same way.
5. Raise the counts in `content/exams.json`, then run the full checks and the build.

## Todo

- [x] 180 questions written
- [x] Citations match
- [x] Similar pairs read
- [x] Answered without the key, and mismatches fixed
- [x] Counts raised and build passes

## Verification

- `npm run check:questions` reports 360 CCAR-F questions and no problems.
- The CCAR-F browser tests pass for both full tests.
- At 360 px wide, practice has no sideways scrolling with 180 numbers on the answer sheet, and Next stays on the screen.

## Rollback

Remove the six new files and restore the two counts. Existing questions are not affected.
