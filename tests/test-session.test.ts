import { describe, expect, it } from 'vitest';
import examsJson from '../content/exams.json';
import {
  allocateByWeight,
  chooseOption,
  createSession,
  isCorrect,
  listTests,
  pickTestQuestions,
  remainingMs,
  scoreAnswers,
  submitSession,
} from '../src/lib/test-session';
import type { Exam, Pool, Question } from '../src/lib/types';

const exams = examsJson as Exam[];
const exam = (slug: string) => exams.find((e) => e.slug === slug)!;

function question(overrides: Partial<Question> & { id: string }): Question {
  return {
    exam: 'CCDV-F',
    domain: 1,
    objective: 'Objective',
    pool: 'test-1',
    stem: 'Stem',
    options: ['A', 'B', 'C', 'D'].map((id) => ({ id, text: id, why: id })),
    correct: ['A'],
    explanation: 'Explanation',
    citations: [],
    ...overrides,
  };
}

describe('allocateByWeight', () => {
  it.each(exams.map((e) => [e.code, e] as const))('fills the whole test for %s', (_, e) => {
    const weights = e.domains.map((d) => d.weight);
    expect(weights.reduce((a, b) => a + b, 0)).toBe(100);
    const counts = allocateByWeight(e.questionCount, weights);
    expect(counts.reduce((a, b) => a + b, 0)).toBe(e.questionCount);
    counts.forEach((count, i) => {
      expect(Math.abs(count - (e.questionCount * weights[i]) / 100)).toBeLessThan(1);
    });
  });
});

describe('listTests', () => {
  it('numbers the tests only when there is more than one', () => {
    const names = (testCount: number) =>
      listTests({ ...exam('ccdv-f'), testCount }).map((t) => [t.id, t.name]);
    expect(names(1)).toEqual([['test-1', 'Full test']]);
    expect(names(2)).toEqual([['test-1', 'Full test 1'], ['test-2', 'Full test 2']]);
  });
});

describe('pickTestQuestions', () => {
  it('uses only the chosen test pool', () => {
    const pools: Pool[] = ['practice', 'test-1', 'test-2'];
    const bank = pools.flatMap((pool) =>
      Array.from({ length: 70 }, (_, i) => question({ id: `${pool}-${i}`, pool })),
    );
    const picked = pickTestQuestions(exam('ccdv-f'), bank, 'test-2');
    expect(picked).toHaveLength(70);
    expect(new Set(picked.map((q) => q.id)).size).toBe(70);
    expect(picked.every((q) => q.pool === 'test-2')).toBe(true);
  });

  it('draws four whole scenarios and keeps each one together', () => {
    const bank = [1, 2, 3, 4, 5, 6].flatMap((scenario) =>
      Array.from({ length: 15 }, (_, i) =>
        question({ id: `s${scenario}-${i}`, pool: 'test-1', scenario }),
      ),
    );
    const picked = pickTestQuestions(exam('ccar-f'), bank, 'test-1');
    expect(picked).toHaveLength(60);
    const changes = picked.filter((q, i) => i > 0 && q.scenario !== picked[i - 1].scenario);
    expect(changes).toHaveLength(3);
    expect(new Set(picked.map((q) => q.scenario)).size).toBe(4);
  });
});

describe('timing', () => {
  const session = createSession(exam('ccdv-f'), 'test-1', [question({ id: 'q1' })], 1_000);

  it('allows 120 minutes and never goes below zero', () => {
    expect(remainingMs(session, 1_000)).toBe(120 * 60_000);
    expect(remainingMs(session, 1_000 + 121 * 60_000)).toBe(0);
  });

  it('keeps the same deadline after being saved and loaded', () => {
    const loaded = JSON.parse(JSON.stringify(session));
    expect(remainingMs(loaded, 61_000)).toBe(119 * 60_000);
  });

  it('records the deadline when time ran out while the page was closed', () => {
    expect(submitSession(session, session.deadline + 5_000).submittedAt).toBe(session.deadline);
  });

  it('does not change a submitted test', () => {
    const submitted = submitSession(session, 2_000);
    expect(submitSession(submitted, 9_000)).toBe(submitted);
  });
});

describe('answers', () => {
  const single = question({ id: 'one' });
  const double = question({ id: 'two', domain: 2, correct: ['A', 'C'] });

  it('replaces a single answer', () => {
    expect(chooseOption(single, ['A'], 'B')).toEqual(['B']);
  });

  it('toggles multiple answers and stops at the stated number', () => {
    expect(chooseOption(double, ['A'], 'C')).toEqual(['A', 'C']);
    expect(chooseOption(double, ['A', 'C'], 'D')).toEqual(['A', 'C']);
    expect(chooseOption(double, ['A', 'C'], 'A')).toEqual(['C']);
  });

  it('needs every correct option, in any order', () => {
    expect(isCorrect(double, ['C', 'A'])).toBe(true);
    expect(isCorrect(double, ['A'])).toBe(false);
    expect(isCorrect(double, ['A', 'B'])).toBe(false);
    expect(isCorrect(double, undefined)).toBe(false);
  });

  it('scores by domain and counts unanswered questions', () => {
    const third = question({ id: 'three', domain: 2 });
    const result = scoreAnswers(exam('ccdv-f'), [single, double, third], {
      one: ['A'],
      two: ['A', 'B'],
    });
    expect(result).toMatchObject({ correct: 1, total: 3, unanswered: 1 });
    expect(result.domains[0]).toMatchObject({ correct: 1, total: 1 });
    expect(result.domains[1]).toMatchObject({ correct: 0, total: 2 });
  });
});
