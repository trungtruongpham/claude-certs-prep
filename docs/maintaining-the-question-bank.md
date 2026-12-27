# Maintaining the question bank

The site is a static Next.js export. Questions are JSON files in `content/questions/<exam>/`, and exam formats are in `content/exams.json`.

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Starts the site on http://localhost:3417 |
| `npm run check:questions` | Checks structure, counts per pool and domain, link hosts and near-duplicates. Add an exam slug to check one exam |
| `node scripts/check-questions.mjs <exam> --similar` | Lists the pairs of questions in an exam that share at least 25% of their words |
| `npm run check:citations` | Downloads every cited page and looks for each quote. Needs a network connection |
| `npm test` | Tests timing, scoring and question selection |
| `npm run build` | Checks the questions, then writes the site to `out/` |
| `npm run test:browser` | Drives the build in `out/` with Google Chrome. Run the build first |

## Rules for a question

- Write original questions. Never use live exam content or the sample questions from the exam guides.
- Set `pool` to `practice` or to a full test: `test-1`, `test-2` and so on. CCAR-F questions also need a `scenario`.
- Prefer a realistic case: who does what, what went wrong, and which limits apply. Put a log, configuration or command output in the optional `exhibit` field, not in the stem.
- Keep each question in one pool. A learner must not see a practice question again in a full test.
- Never change the `id` of a published question. Browsers save progress under it.
- Give every option a `why`, and do not refer to options by letter.
- Copy the quote exactly from an Anthropic page, and keep it inside one paragraph or list item so that the link can highlight it.
- Keep the correct option about as long as the others. A correct option that is always the longest gives the answer away.

Run the citation check regularly. When a quote is no longer on its page, check whether the answer is still right before you replace the quote.

## Adding a full test or more practice questions

1. Add the questions in new files in the exam's folder. Files are read in name order, so existing questions keep their place when a new name sorts after the old ones in its domain.
2. Raise `testCount` or `practiceCount` in `content/exams.json`. The check then expects the new number of questions, split by domain weight (CCAR-F: 15 for each scenario).
3. Run `npm run check:questions` and `npm run check:citations`. The first one fails when two questions of an exam share 40% or more of their words. Read the pairs that `--similar` lists, because two questions can ask the same thing in different words.
4. Ask someone to answer the new questions without the key. Tell them to say when no option is correct. A mismatch means that the key or the wording is wrong.
5. Run the build, then the browser tests. They complete every full test of every exam.
