---
title: Added 740 questions and one more full test per exam
date: 2026-12-26
summary: "The bank grew from 1,020 to 1,760 questions; all checks pass, and an expert review is still open."
---

# Added 740 questions and one more full test per exam

## What happened

Every exam gained one more full test and twice the practice questions. CCAR-F now has 360 questions, and each other exam has 350. The counts of tests and practice questions now come from `content/exams.json`, and the structure check fails on near-duplicate questions.

Separate reviewer agents answered all 740 questions without the key. No valid question had an answer that differed from the key. The reviews were still useful, because they found faults that the automatic checks cannot see:

- Two CCAO-F questions had no correct option because of a numbering slip while drafting.
- One CCDV-P answer kept partial text after a refusal, although the documentation says to discard it.
- One CCDV-P question said that vectors of different embedding models can never be compared, which is too absolute.
- Many quotes were on the cited page but did not support the answer.

## Decision

- Reviewers answer `?` when no option is correct. Before that rule, they picked the least wrong option and the two broken questions could look correct.
- Quotes from code samples are not accepted as sources.
- Topics were chosen exam by exam just before writing, not listed for all 740 questions first as planned.

## Next steps

- A subject expert should review the questions, starting with the list of partly supported answers in `plans/261226-0540-add-740-questions-and-full-tests/reports/results.md`.
- The work is not committed.

> Historical work record — not durable authority. Prefer docs/specs/ADRs for current decisions.
