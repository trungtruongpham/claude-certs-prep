// Checks the structure and size of every question bank.
// Usage: node scripts/check-questions.mjs [exam-slug] [--partial]
// --partial skips the size checks, for use while a bank is being written.
import { loadExams, loadQuestions, isOfficialUrl } from './question-files.mjs';

const args = process.argv.slice(2);
const partial = args.includes('--partial');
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

function checkQuestion(q, exam, report) {
  for (const field of ['id', 'objective', 'pool', 'stem', 'explanation']) {
    if (typeof q[field] !== 'string' || !q[field].trim()) report(`missing ${field}`);
  }
  if (q.exam !== exam.code) report(`exam is ${q.exam}, expected ${exam.code}`);
  if (!exam.domains.some((d) => d.id === q.domain)) report(`unknown domain ${q.domain}`);
  const pools = exam.scenarios ? ['practice', 'test'] : ['practice', 'test-1', 'test-2'];
  if (!pools.includes(q.pool)) report(`unknown pool ${q.pool}`);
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

  if (!partial) {
    if (exam.scenarios) {
      const needed = exam.questionCount / exam.scenariosPerTest;
      for (const s of exam.scenarios) {
        for (const pool of ['test', 'practice']) {
          const n = questions.filter((q) => q.scenario === s.id && q.pool === pool).length;
          if (n < needed) problems.push(`${exam.slug} scenario ${s.id}: ${n} ${pool} questions, needs ${needed}`);
        }
      }
    } else {
      const needed = allocate(exam.questionCount, exam.domains.map((d) => d.weight));
      for (const pool of ['practice', 'test-1', 'test-2']) {
        exam.domains.forEach((d, i) => {
          const n = questions.filter((q) => q.domain === d.id && q.pool === pool).length;
          if (pool === 'practice' ? n < needed[i] : n !== needed[i]) {
            problems.push(`${exam.slug} ${pool} domain ${d.id}: ${n} questions, needs ${needed[i]}`);
          }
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
