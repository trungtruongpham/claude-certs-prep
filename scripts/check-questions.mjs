// Checks the structure and size of every question bank.
// Usage: node scripts/check-questions.mjs [exam-slug] [--partial] [--similar]
// --partial skips the checks on the whole bank, for use while it is being written.
// --similar also lists pairs that are worth reading by hand.
import { loadExams, loadQuestions, isOfficialUrl } from './question-files.mjs';
import { REPEAT_SCORE, similarPairs } from './similar-questions.mjs';

const args = process.argv.slice(2);
const partial = args.includes('--partial');
const listSimilar = args.includes('--similar');
const READ_SCORE = 0.25;
const only = args.find((a) => !a.startsWith('--'));
const problems = [];

function allocate(total, weights) {
  const sum = weights.reduce((a, b) => a + b, 0);
  const exact = weights.map((w) => (total * w) / sum);
  const counts = exact.map(Math.floor);
  const remaining = total - counts.reduce((a, b) => a + b, 0);
  exact
    .map((v, i) => ({ i, f: v - Math.floor(v) }))
    .sort((a, b) => b.f - a.f || a.i - b.i)
    .slice(0, remaining)
    .forEach(({ i }) => counts[i]++);
  return counts;
}

const testPools = (exam) => Array.from({ length: exam.testCount }, (_, i) => `test-${i + 1}`);

/** A correct option that is always the longest gives the answer away. */
function shareOfLongestCorrect(questions) {
  const single = questions.filter((q) => q.correct?.length === 1);
  const longest = single.filter((q) => {
    const length = (o) => o.text.length;
    const correct = q.options.find((o) => o.id === q.correct[0]);
    return correct && q.options.every((o) => o === correct || length(o) < length(correct));
  });
  return single.length ? longest.length / single.length : 0;
}

function checkQuestion(q, exam, report) {
  for (const field of ['id', 'objective', 'pool', 'stem', 'explanation']) {
    if (typeof q[field] !== 'string' || !q[field].trim()) report(`missing ${field}`);
  }
  if ('exhibit' in q && (typeof q.exhibit !== 'string' || !q.exhibit.trim())) report('exhibit is empty');
  if (q.exam !== exam.code) report(`exam is ${q.exam}, expected ${exam.code}`);
  if (!exam.domains.some((d) => d.id === q.domain)) report(`unknown domain ${q.domain}`);
  if (!['practice', ...testPools(exam)].includes(q.pool)) report(`unknown pool ${q.pool}`);
  if (exam.scenarios && !exam.scenarios.some((s) => s.id === q.scenario)) report('unknown scenario');

  const options = q.options ?? [];
  const ids = options.map((o) => o.id);
  if (options.length < 4) report('fewer than 4 options');
  if (new Set(ids).size !== ids.length) report('duplicate option ids');
  if (new Set(options.map((o) => o.text?.trim())).size !== options.length) report('duplicate option text');
  if (options.some((o) => !o.text?.trim() || !o.why?.trim())) report('an option has no text or reason');

  const correct = q.correct ?? [];
  if (!correct.length || correct.length >= options.length) report('bad number of correct answers');
  if (correct.some((id) => !ids.includes(id))) report('correct answer is not an option');
  if (correct.length > 1 && !/\b(two|three|2|3)\b/i.test(q.stem)) report('stem does not say how many to select');

  if (!q.citations?.length) report('no citation');
  for (const c of q.citations ?? []) {
    if (!isOfficialUrl(c.url)) report(`citation is not an official page: ${c.url}`);
    if (!c.title?.trim() || !c.section?.trim()) report('citation has no title or section');
    if ((c.quote ?? '').trim().split(/\s+/).length < 5) report('citation quote is too short');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(c.checkedAt ?? '')) report('citation has no check date');
  }
}

for (const exam of await loadExams()) {
  if (only && exam.slug !== only) continue;
  const questions = await loadQuestions(exam.slug);
  const before = problems.length;
  const ids = new Set();
  const stems = new Set();
  for (const q of questions) {
    const report = (message) => problems.push(`${exam.slug} ${q.id ?? '(no id)'}: ${message}`);
    if (ids.has(q.id)) report('duplicate id');
    if (stems.has(q.stem)) report('duplicate stem');
    ids.add(q.id);
    stems.add(q.stem);
    checkQuestion(q, exam, report);
  }

  for (const { score, a, b } of similarPairs(questions, listSimilar ? READ_SCORE : REPEAT_SCORE)) {
    const pair = `${exam.slug} ${a} and ${b} share ${Math.round(score * 100)}% of their words`;
    if (score >= REPEAT_SCORE) problems.push(pair);
    else console.log(pair);
  }

  if (!partial) {
    const longest = shareOfLongestCorrect(questions);
    if (longest > 1 / 3) {
      problems.push(`${exam.slug}: the correct option is the longest in ${Math.round(longest * 100)}% of questions`);
    }
    // A test needs an exact number. Practice may have more than its target.
    const report = (pool, group, n, needed) => {
      if (pool === 'practice' ? n < needed : n !== needed) {
        problems.push(`${exam.slug} ${pool} ${group}: ${n} questions, needs ${needed}`);
      }
    };
    for (const pool of ['practice', ...testPools(exam)]) {
      const inPool = questions.filter((q) => q.pool === pool);
      if (exam.scenarios) {
        const needed =
          pool === 'practice'
            ? exam.practiceCount / exam.scenarios.length
            : exam.questionCount / exam.scenariosPerTest;
        for (const s of exam.scenarios) {
          report(pool, `scenario ${s.id}`, inPool.filter((q) => q.scenario === s.id).length, needed);
        }
      } else {
        const total = pool === 'practice' ? exam.practiceCount : exam.questionCount;
        const needed = allocate(total, exam.domains.map((d) => d.weight));
        exam.domains.forEach((d, i) => {
          report(pool, `domain ${d.id}`, inPool.filter((q) => q.domain === d.id).length, needed[i]);
        });
      }
    }
  }
  console.log(`${exam.slug}: ${questions.length} questions, ${problems.length - before} problems`);
}

if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}
