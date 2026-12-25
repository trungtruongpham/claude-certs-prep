# Claude certification prep site

Status: built and tested; second review done by the author; an expert review is still open (see Results)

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
- Anthropic's pages do not name position bias or self-preference for LLM judges. Those questions cite the guidance on calibrating judges with human ratings. Topics from outside standards, such as NIST and OWASP, are covered only as far as Anthropic's own pages go.
- Documentation changes. Each citation stores the date it was checked, and the check can be run again.
- Anthropic's [trademark guidelines](https://www.anthropic.com/legal/trademark-guidelines) limit the use of its names to permitted and approved material. The site has a neutral name, no logos and a disclaimer. It uses Anthropic's main colors (ivory, near-black and clay) at the owner's request, but not the layout, type style or artwork of anthropic.com. The design is based on a printed answer form, with an open font, and the header says "Independent study site". The site still uses the name "Claude" and similar colors, so the guidelines still apply. Get approval or legal advice before a public launch. Three certification policy pages returned an error and were not read.

## Results on 2026-12-25

- 1,020 questions: 210 each for CCAO-F, CCDV-F, CCDV-P and CCAR-P, and 180 for CCAR-F. The structure check reports no problems.
- 1,112 citations on 168 pages matched the live pages.
- In the first version, the correct option was the longest one in 60% to 93% of the questions of four exams. After rewriting 772 options it is the longest in 21% to 31%, where chance is about 25%.
- Second review: all 1,020 questions were answered without the key and with the options in a new order (first a sample of 125, then the other 895). Every answer matched the key. The reviewer was also the author, so this finds slips in the key but not errors in the author's understanding. A subject expert should still review the banks.
- The second review corrected two unclear questions (`ccdv-p-d2-03` on retry counts and `ccdv-p-d1-20` on the cost of multi-agent systems). It also replaced three questions that repeated another one in the same exam (`ccdv-f-d1b-03`, `ccdv-f-d1b-10` and `ccdv-p-d8-07`). The three new questions were written after the review and have not been answered without the key.
- Browser tests cover a full test for each exam, a refresh, submission at zero with the page open and closed, practice, the keyboard, and phone width in both themes.
