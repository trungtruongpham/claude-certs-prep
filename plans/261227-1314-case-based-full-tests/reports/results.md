# Results: case-based full tests

## What was added

| Exam | New test | Questions | Median words per question | With a log or code | Select two |
|---|---|---|---|---|---|
| CCAR-F | Full test 3 | 90 | 62 | 7 | 2 |
| CCAR-P | Full test 4 | 70 | 70 | 5 | 9 |
| CCDV-F | Full test 4 | 70 | 61 | 16 | 5 |
| CCDV-P | Full test 4 | 70 | 66 | 6 | 6 |
| CCAO-F | Full test 4 | 70 | 60 | 2 | 6 |

The bank now has 2,130 questions. Published questions and their IDs did not change.

## Checks

| Check | Result |
|---|---|
| Structure and domain split | 0 problems |
| Citations against the live pages | 2,271 quotes on 180 pages, 0 problems |
| Unit tests, type check, build | Pass |
| Browser tests, including all 19 full tests | 32 of 32 pass |
| Correct option is the only longest one | 22% to 31% of the single-answer questions in each new test |
| Seven-word runs shared with the CertSafari samples | None |

## Found and fixed during the review

- Seven new questions repeated the point of an existing question in a longer case. They were replaced.
- One caching question was too close in structure to two CertSafari samples. It was replaced.
- One question assumed European processing regions for the Claude API. The API offers `us` and `global`, so the case now uses the United States.

## Independent review without the key

The reviewers were AI agents. They saw only the case, the exhibit and the options, and they could look up facts in saved copies of the official pages.

| Round | Questions | Reviewers | Answers that differ from the key | Marked as too easy | Reported problems |
|---|---|---|---|---|---|
| 1. All new questions | 370 | 10 | 0 | 172 | 42 |
| 2. Questions changed after round 1 | 228 | 5 | 0 | 3 | 7 |
| 3. Questions changed after round 2 | 9 | 1 | 0 | Not asked | 0 |

Every question was answered in its final wording. What changed:

- **Weak wrong options.** Many could be ruled out with common sense. They were replaced by options that a team might really try.
- **A clue in the wording.** In the first version, 37% to 60% of the wrong options gave a reason with "because" or "so that", but only 3% to 14% of the correct ones did. The share for wrong options is now 18% to 26%.
- **One answer that did not solve its case.** `/context all` does not list a CLAUDE.md in a subfolder, so the case in `ccar-f-s4x-13` now concerns files that load at the start.
- **Facts and samples.** Examples are the exception for self-hosted Managed Agents, a missing telemetry variable in two samples, and the number of failed cases in an evaluation.
- **Options that became too strong.** Round 2 found five new wrong options that could be defended. The cases now contain the fact that rules them out.

## Not done

- The reviewers are AI models, like the author of the questions, so they can share its blind spots.
- No certified person has reviewed the questions, and nothing shows how closely the difficulty matches the real exams.
