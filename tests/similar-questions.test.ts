import { describe, expect, it } from 'vitest';
import { REPEAT_SCORE, similarPairs } from '../scripts/similar-questions.mjs';

const question = (id: string, stem: string, answer: string) => ({
  id,
  stem,
  options: [
    { id: 'A', text: answer },
    { id: 'B', text: 'Something else entirely' },
  ],
  correct: ['A'],
});

const original = question(
  'original',
  'A support agent retries a failed payment and charges the customer twice. What prevents this?',
  'Send an idempotency key with every payment request',
);

describe('similarPairs', () => {
  it('finds a question that repeats another with small changes', () => {
    const repeat = question(
      'repeat',
      'A billing agent retries a failed payment and charges the customer twice. What stops this?',
      'Send an idempotency key with each payment request',
    );
    expect(similarPairs([original, repeat])).toMatchObject([{ a: 'original', b: 'repeat' }]);
  });

  it('scores a reworded question lower, so it is only listed for reading', () => {
    const reworded = question(
      'reworded',
      'After a timeout, an agent repeats a payment and the customer pays twice. Which design avoids it?',
      'Give each request an idempotency key that the server checks',
    );
    expect(similarPairs([original, reworded])).toEqual([]);
    const [pair] = similarPairs([original, reworded], 0.15);
    expect(pair.score).toBeLessThan(REPEAT_SCORE);
  });

  it('ignores unrelated questions', () => {
    const unrelated = question('unrelated', 'Where does Claude Code read team rules?', 'From the CLAUDE.md file');
    expect(similarPairs([original, unrelated], 0.1)).toEqual([]);
  });
});
