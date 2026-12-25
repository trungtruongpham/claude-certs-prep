# Claude certification prep site

Status: in progress

## Outcome

A learner can pick any of the five Claude certification exams, practise by domain with full explanations, sit a timed test in the official format, and check every answer against an official Anthropic page.

## Constraints

- Every question cites a page on an Anthropic-owned domain, with an exact quote that a script can find on that page.
- Questions are original. No live exam content and no copies of the exam guides' sample questions.
- The site states that it is not affiliated with or endorsed by Anthropic.
- Static site. Progress is stored in the browser.

## Non-goals

Accounts, payments, AI questions generated while the learner waits, and a mobile app.

## Exam formats

Taken from the official exam guides, version 1.1 (CCDV-P: version 1.0).

| Exam | Full test | Time | Bank target | Domain weights |
|---|---|---|---|---|
| CCAO-F | 70 | 120 min | 210 | 15, 20, 15, 18, 15, 17 |
| CCDV-F | 70 | 120 min | 210 | 17, 20, 8, 10, 12, 15, 8, 10 |
| CCDV-P | 70 | 120 min | 210 | 17, 20, 12, 10, 12, 8, 11, 10 |
| CCAR-F | 60, in 4 of 6 scenarios | 120 min | 180 | 27, 18, 20, 20, 15 |
| CCAR-P | 70 | 120 min | 210 | 18, 13, 21, 17, 16, 7, 8 |

Total: 1,020 questions. For the four 70-question exams, each bank holds one practice pool and two full tests that share no questions. CCAR-F needs 30 questions in each of the 6 scenarios: 15 for tests and 15 for practice.

## Phases

1. **Sources.** Download the official pages used for citations.
2. **Site.** Exam settings, question format, practice mode, full test, results, and tests for timing, scoring and domain split.
3. **Checks.** A script that rejects a question with a bad structure, a non-Anthropic link, or a quote that is not on the cited page.
4. **Questions.** Write each exam's bank against its published objectives: CCDV-F, CCAR-F, CCAO-F, CCAR-P, CCDV-P.
5. **Review.** Answer each question again without seeing the key, using only the cited page. Fix or drop any mismatch.
6. **Final check.** Production build, automated tests, and a browser run of a full test including a refresh.

## Acceptance criteria

- All five banks reach their target and match the domain split.
- Every question explains the correct answer and each wrong option.
- The citation check passes for every question.
- Every question passes the second review.
- A full test keeps its deadline and answers after a refresh, submits itself at zero, and hides answers until submission.

## Risks

- A matching quote does not prove that the answer key is right. Phase 5 covers this.
- Some CCAR-P and CCAO-F objectives may have little official documentation. Record any gap here instead of citing a weak source.
- Documentation changes. Each citation stores the date it was checked, and the check can be run again.
- Anthropic's certification policy page could not be read, so its naming rules need checking before a public launch.
