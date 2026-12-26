---
title: "Add 740 questions and one more full test per exam"
description: "Every exam gains one more full test with no shared questions and twice the practice questions."
status: completed
priority: P1
effort: "about 2 hours of agent time"
branch: main
tags: [feature, content]
blockedBy: []
blocks: []
created: 2026-12-26
---

# Add 740 questions and one more full test per exam

## Overview

The bank grows from 1,020 to 1,760 questions. The first bank was built under [the site plan](../261225-1007-claude-certs-prep-site/plan.md); its rules for questions still apply and are in [the maintenance guide](../../docs/maintaining-the-question-bank.md).

| Exam | Full tests | Practice questions | New questions |
|---|---|---|---|
| CCAR-F | 1 → 2 | 90 → 180 | 180 |
| CCAO-F, CCDV-F, CCDV-P, CCAR-P (each) | 2 → 3 | 70 → 140 | 140 |

## Constraints

- Questions are original. Each has an exact quote from an official Anthropic page and a reason for every option.
- IDs of existing questions do not change, because saved progress refers to them.
- Each exam is finished, checked and usable before the next one starts. The build passes after every exam.

## Non-goals

New exams, a redesign, accounts, questions generated live, and rewriting existing questions, except where a check finds a fault in one.

## Phases

| # | Phase | Status |
|---|-------|--------|
| 1 | [Test count and checks](./phase-01-test-count-and-checks.md) | Completed |
| 2 | [Sources and coverage](./phase-02-sources-and-coverage.md) | Completed |
| 3 | [CCAR-F questions](./phase-03-ccar-f-questions.md) | Completed |
| 4 | [Other four exams](./phase-04-other-four-exams.md) | Completed |
| 5 | [Final verification](./phase-05-final-verification.md) | Completed |

The phases run in order. CCAR-F comes first because a retake there repeats at least half of the questions today.

## Success Criteria

- [x] Every test pool matches the official domain split, and every CCAR-F pool has the required number per scenario.
- [x] No question appears in two tests, or in a test and in practice.
- [x] The structure, citation, unit and browser checks pass, and the browser run completes every full test of every exam (14 in total).
- [x] The structure check fails on near-duplicate questions within an exam.
- [x] The correct option is the only longest one in at most one third of each exam's single-answer questions.
- [x] All 740 new questions were answered again without the key, and every mismatch was fixed or the question replaced.

## Risks

- **Narrow objectives run out of distinct questions.** Phase 2 plans the topic of each question before any are written. If an objective runs out, use another objective in the same domain, so the domain split still holds.
- **The reviewer is also the author.** The review finds slips in the key, but not a shared misunderstanding. A separate reviewer that has not seen the key lowers this risk. An expert review is still needed.
- **Official pages change while the questions are written.** The citation check runs again at the end.

## Decisions

- The number of full tests becomes a value in `content/exams.json`. A fourth test would then need only questions and a new number, with no code change.
- Tests stay fixed sets instead of random draws from one pool, so no question appears in two tests.

<!-- slug: add-740-questions-and-full-tests -->
