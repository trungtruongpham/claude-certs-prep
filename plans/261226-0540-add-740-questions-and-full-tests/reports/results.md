# Results: 740 new questions and one more full test per exam

Finished on 2026-12-26. The bank has 1,760 questions, and every exam has one more full test and twice the practice questions. All automatic checks pass. No subject expert has reviewed the questions yet.

## Final counts

| Exam | Full tests | Practice questions | Total | New |
|---|---|---|---|---|
| CCAR-F | 2 of 90 pool questions | 180 | 360 | 180 |
| CCAO-F | 3 of 70 | 140 | 350 | 140 |
| CCDV-F | 3 of 70 | 140 | 350 | 140 |
| CCAR-P | 3 of 70 | 140 | 350 | 140 |
| CCDV-P | 3 of 70 | 140 | 350 | 140 |

The topic and source of each new question are in [the coverage list](./coverage.md).

## Checks on the final version

| Check | Result |
|---|---|
| Structure, pool counts and near-duplicates | 0 problems in 1,760 questions |
| Source quotes on the live pages | 1,884 quotes, 0 problems |
| Unit tests | 19 of 19 pass |
| Type check and build | Pass |
| Browser tests, including all 14 full tests | 26 of 26 pass |
| Progress saved with the old bank | Loads for all five exams; an old CCAR-F test with the ID `test` also opens and can be submitted |
| Pages at 360 and 1280 pixels | No sideways scrolling on the pages checked |

Share of single-answer questions in which the correct option is the only longest one (the limit is one third):

| CCAO-F | CCAR-F | CCAR-P | CCDV-F | CCDV-P |
|---|---|---|---|---|
| 28.0% | 22.9% | 22.2% | 28.9% | 21.7% |

## Review without the key

Separate reviewer agents answered all 740 new questions without seeing the key. No valid question had an answer that differed from the key.

Two CCAO-F questions, `ccao-f-d4b-21` and `ccao-f-d4b-22`, had no correct option when they were first reviewed. Both were rewritten, and their new versions were answered correctly without the key.

The reviewers also reported unclear wording, second options that could be defended, factual errors and weak sources. Changed questions were answered again without the key:

| Exam | Questions answered again |
|---|---|
| CCAR-F | `s2b-08`, `s2b-17`, `s2b-18`, `s2b-29`, `s3b-08`, `s3b-21`, `s3b-26`, `s5b-09`, `s5b-12`, `s6b-14`, `s6b-23` |
| CCDV-F | `d1c-06`, `d1c-08`, `d1c-13`, `d2d-12`, `d2d-13`, `d2d-14`, `d2d-15`, `d2d-24`, `d3c-01`, `d4b-10`, `d4b-13`, `d5b-04`, `d5b-15`, `d6b-05`, `d6b-09`, `d6b-16`, `d8b-13` |
| CCAO-F | `d1b-01`, `d1b-02`, `d1b-11`, `d2b-06`, `d2b-16`, `d2b-18`, `d2b-27`, `d2b-28`, `d3b-06`, `d3b-18`, `d3b-21`, `d4b-01`, `d4b-07`, `d4b-09`, `d4b-12`, `d4b-13`, `d4b-18`, `d4b-21`, `d4b-22`, `d5b-21`, `d6b-02`, `d6b-09`, `d6b-11`, `d6b-13`, `d6b-14`, `d6b-16`, `d6b-23` |
| CCAR-P | `d1b-11`, `d1b-20`, `d2b-03`, `d2b-13`, `d3b-20`, `d3b-26`, `d5b-10`, `d5b-17`, `d6b-02`, `d6b-03`, `d7b-11` |
| CCDV-P | `d1b-21`, `d2b-10` (twice), `d2b-17`, `d3b-07`, `d3b-12`, `d4b-08`, `d7b-04` |

IDs are shown without the exam prefix. After its second recheck, the text of `ccdv-p-d2b-10` was made clearer in the way the reviewer suggested; the options did not change. Questions in which only the source changed are not listed.

## Known limits

- **No expert review.** The reviewers are probably the same kind of model as the author. Their agreement shows that the key is consistent. It does not show that the questions are as hard as the real exam.
- **Possibly too easy.** One reviewer said that many wrong options in CCAO-F are easy to rule out.
- **Some sources support an answer only in part.** The quote is on the page, but the answer needs one more step of reasoning. Known cases: `ccao-f-d6b-08`, `ccao-f-d6b-11`, `ccar-p-d3b-22`, `ccar-p-d6b-04`, `ccdv-p-d1b-19`, `ccdv-p-d2b-11`, `ccdv-p-d2b-17`, `ccdv-p-d2b-19`, `ccdv-p-d3b-10`, `ccdv-p-d3b-12`, `ccdv-p-d3b-16`, `ccdv-p-d4b-07`, `ccdv-p-d4b-10`, `ccdv-p-d5b-08`, `ccdv-p-d5b-13`, `ccdv-p-d6b-08`, `ccdv-p-d7b-08`. An expert review should start with these.

## Difference from the plan

The plan wanted the topics of all 740 questions listed before any were written. Instead, topics were chosen for each exam just before its questions were written, and the coverage list was generated from the finished files. The near-duplicate check covered the risk of repeats.
