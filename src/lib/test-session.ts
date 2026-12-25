import type { Answers, Exam, Question, TestSession } from './types';

type Random = () => number;

export function shuffle<T>(items: readonly T[], random: Random = Math.random): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/** Splits a total across weights so the parts are whole numbers that add up to the total. */
export function allocateByWeight(total: number, weights: readonly number[]): number[] {
  const sum = weights.reduce((a, b) => a + b, 0);
  const exact = weights.map((w) => (total * w) / sum);
  const counts = exact.map(Math.floor);
  const remaining = total - counts.reduce((a, b) => a + b, 0);
  exact
    .map((value, index) => ({ index, fraction: value - Math.floor(value) }))
    .sort((a, b) => b.fraction - a.fraction || a.index - b.index)
    .slice(0, remaining)
    .forEach(({ index }) => counts[index]++);
  return counts;
}

export function listTests(exam: Exam): { id: string; name: string }[] {
  if (exam.scenarios) return [{ id: 'test', name: 'Full test' }];
  return [
    { id: 'test-1', name: 'Full test 1' },
    { id: 'test-2', name: 'Full test 2' },
  ];
}

export function pickTestQuestions(
  exam: Exam,
  questions: readonly Question[],
  testId: string,
  random: Random = Math.random,
): Question[] {
  const pool = questions.filter((q) => q.pool === testId);
  if (!exam.scenarios || !exam.scenariosPerTest) {
    return shuffle(pool, random).slice(0, exam.questionCount);
  }
  // Questions stay grouped by scenario, as they are in the real exam.
  const perScenario = exam.questionCount / exam.scenariosPerTest;
  return shuffle(exam.scenarios, random)
    .slice(0, exam.scenariosPerTest)
    .flatMap((scenario) =>
      shuffle(pool.filter((q) => q.scenario === scenario.id), random).slice(0, perScenario),
    );
}

export function createSession(
  exam: Exam,
  testId: string,
  questions: readonly Question[],
  now: number,
): TestSession {
  return {
    version: 1,
    examSlug: exam.slug,
    testId,
    questionIds: questions.map((q) => q.id),
    startedAt: now,
    deadline: now + exam.minutes * 60_000,
    submittedAt: null,
    answers: {},
    flagged: [],
    currentIndex: 0,
  };
}

export function remainingMs(session: TestSession, now: number): number {
  return Math.max(0, session.deadline - now);
}

/** Submits at the deadline when time ran out, even if the page was closed at that moment. */
export function submitSession(session: TestSession, now: number): TestSession {
  if (session.submittedAt !== null) return session;
  return { ...session, submittedAt: Math.min(now, session.deadline) };
}

/** Single-answer questions replace the choice. Multiple-answer questions stop at the stated count. */
export function chooseOption(question: Question, selected: readonly string[], optionId: string): string[] {
  if (question.correct.length === 1) return [optionId];
  if (selected.includes(optionId)) return selected.filter((id) => id !== optionId);
  if (selected.length >= question.correct.length) return [...selected];
  return [...selected, optionId];
}

export function isCorrect(question: Question, selected: readonly string[] | undefined): boolean {
  if (!selected || selected.length !== question.correct.length) return false;
  return question.correct.every((id) => selected.includes(id));
}

export type DomainResult = { id: number; name: string; correct: number; total: number };

export type TestResult = {
  correct: number;
  total: number;
  unanswered: number;
  domains: DomainResult[];
};

export function scoreAnswers(exam: Exam, questions: readonly Question[], answers: Answers): TestResult {
  const domains = exam.domains.map(({ id, name }) => {
    const inDomain = questions.filter((q) => q.domain === id);
    return {
      id,
      name,
      total: inDomain.length,
      correct: inDomain.filter((q) => isCorrect(q, answers[q.id])).length,
    };
  });
  return {
    correct: domains.reduce((sum, d) => sum + d.correct, 0),
    total: questions.length,
    unanswered: questions.filter((q) => !answers[q.id]?.length).length,
    domains,
  };
}
