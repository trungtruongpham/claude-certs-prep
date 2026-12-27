---
title: "Add one case-based full test per exam"
description: "370 original questions written as real cases, with delivery pipelines at the center of both Architect exams."
status: completed
priority: P1
branch: main
tags: [feature, content]
created: 2026-12-27
---

# Add one case-based full test per exam

## Outcome

Each exam gains one more full test with longer, more realistic cases than the earlier tests. CCAR-F gets 90 questions (Full test 3). CCAO-F, CCDV-F, CCDV-P and CCAR-P get 70 each (Full test 4).

A comparison with the 175 public sample questions on CertSafari led to this work. Their questions typically have 56 to 134 words, and ours had 23 to 31. The comparison was used for length, format and thin topics only.

## Constraints

- Questions are original. No CertSafari text or reworded scenario is used, because the site reserves all rights and this repository is public.
- The CCAR-F and CCAR-P questions center on CI/CD and the software development lifecycle, as the owner asked, within the official domain split.
- Each question cites an exact quote from an official Anthropic page and gives a reason for every option.
- Questions and IDs that are already published stay unchanged.

## Non-goals

Rewriting the existing 1,760 questions, more practice questions, and a redesign.

## Steps

1. Add an optional `exhibit` to a question, for a log, configuration or command output.
2. Write the questions for each exam and check the quotes.
3. Raise `testCount` for each exam, and run all checks.
4. Answer every new question again without the key, and fix each mismatch.

## Acceptance criteria

- [x] Every new test matches the official domain split.
- [x] The structure, citation, unit and browser checks pass, including every full test.
- [x] The correct option is the only longest one in at most one third of the single-answer questions.
- [x] Every new question has been answered without the key by an independent reviewer, and the reported problems are fixed. See the [results](reports/results.md).
- [x] No new question shares a run of seven words with the CertSafari samples, apart from common technical phrases.

## Open point

CertSafari lists version 1.2 of the CCAR-F guide, and the site uses 1.1. Anthropic's page could not be read automatically, so the version is not confirmed. The new test covers the topics that 1.2 appears to add. The version on the site stays at 1.1 until someone confirms the change.
