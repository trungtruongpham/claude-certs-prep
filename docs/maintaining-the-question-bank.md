# Maintaining the question bank

The site is a static Next.js export. Questions are JSON files in `content/questions/<exam>/`, and exam formats are in `content/exams.json`.

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Starts the site on http://localhost:3417 |
| `npm run check:questions` | Checks structure, counts per domain and link hosts. Add an exam slug to check one exam |
| `npm run check:citations` | Downloads every cited page and looks for each quote. Needs a network connection |
| `npm test` | Tests timing, scoring and question selection |
| `npm run build` | Checks the questions, then writes the site to `out/` |
| `npm run test:browser` | Drives the build in `out/` with Google Chrome. Run the build first |

## Rules for a question

- Write original questions. Never use live exam content or the sample questions from the exam guides.
- Set `pool` to `practice`, `test-1` or `test-2`. CCAR-F uses `practice` and `test`, plus a `scenario`.
- Give every option a `why`, and do not refer to options by letter.
- Copy the quote exactly from an Anthropic page, and keep it inside one paragraph or list item so that the link can highlight it.
- Keep the correct option about as long as the others. A correct option that is always the longest gives the answer away.

Run the citation check regularly. When a quote is no longer on its page, check whether the answer is still right before you replace the quote.
