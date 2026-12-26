---
phase: 4
title: "Phase 4: Other four exams"
status: completed
priority: P1
effort: "70 min"
dependencies: [3]
---

# Phase 4: Other four exams

## Goal

CCAO-F, CCDV-F, CCDV-P and CCAR-P each have a third full test and 140 practice questions.

## New questions by domain

| Exam | Pool | D1 | D2 | D3 | D4 | D5 | D6 | D7 | D8 | Total |
|---|---|---|---|---|---|---|---|---|---|---|
| CCAO-F | test-3 | 11 | 14 | 10 | 13 | 10 | 12 | | | 70 |
| CCAO-F | practice | 10 | 14 | 11 | 12 | 11 | 12 | | | 70 |
| CCDV-F | test-3 | 12 | 14 | 6 | 7 | 8 | 10 | 6 | 7 | 70 |
| CCDV-F | practice | 12 | 14 | 5 | 7 | 9 | 11 | 5 | 7 | 70 |
| CCDV-P | test-3 | 12 | 14 | 8 | 7 | 8 | 6 | 8 | 7 | 70 |
| CCDV-P | practice | 12 | 14 | 9 | 7 | 9 | 5 | 7 | 7 | 70 |
| CCAR-P | test-3 | 13 | 9 | 15 | 12 | 11 | 5 | 5 | | 70 |
| CCAR-P | practice | 12 | 9 | 15 | 12 | 11 | 5 | 6 | | 70 |

Some practice counts differ from the test counts because 140 is split by weight as a whole.

## Files

- Create one file per domain with the next free letter: `d1b.json` and so on for CCAO-F, CCDV-P and CCAR-P. CCDV-F already uses letters, so its new files are `d1c`, `d2d`, `d3c`, `d4b`, `d5b`, `d6b`, `d7b` and `d8b`.
- Modify: `content/exams.json` (`testCount` 3 and `practiceCount` 140, one exam at a time)

## Steps

For each exam, in the order CCDV-F, CCAO-F, CCAR-P, CCDV-P, follow steps 1 to 5 of [phase 3](./phase-03-ccar-f-questions.md), one domain file at a time. Finish an exam before starting the next.

## Todo

- [x] CCDV-F: written, citations match, reviewed without the key, counts raised
- [x] CCAO-F: written, citations match, reviewed without the key, counts raised
- [x] CCAR-P: written, citations match, reviewed without the key, counts raised
- [x] CCDV-P: written, citations match, reviewed without the key, counts raised

## Verification

- `npm run check:questions` reports 350 questions and no problems for each exam.
- The build passes after each exam.

## Rollback

Remove the new files of one exam and restore its two counts. The other exams are not affected.
