// Finds questions in one exam that ask the same thing in nearly the same words.

/** At this share of common words, two questions are treated as a repeat. */
export const REPEAT_SCORE = 0.4;

const COMMON_WORDS = new Set(
  ('a an the of to and or in on for is it its that this with as by at be are was which what who how when from ' +
    'not does do should their they them one each has have can will into than then but if about after before most').split(' '),
);

function words(question) {
  const correct = question.options.filter((o) => question.correct.includes(o.id)).map((o) => o.text);
  const text = [question.stem, ...correct].join(' ').toLowerCase().replace(/[^a-z0-9]+/g, ' ');
  return new Set(text.split(' ').filter((w) => w.length > 2 && !COMMON_WORDS.has(w)));
}

/** Pairs that share at least `minimum` of their words, most similar first. A reworded repeat can score lower. */
export function similarPairs(questions, minimum = REPEAT_SCORE) {
  const sets = questions.map(words);
  const pairs = [];
  for (let i = 0; i < sets.length; i++) {
    for (let j = i + 1; j < sets.length; j++) {
      const shared = [...sets[i]].filter((w) => sets[j].has(w)).length;
      const score = shared / (sets[i].size + sets[j].size - shared || 1);
      if (score >= minimum) pairs.push({ score, a: questions[i].id, b: questions[j].id });
    }
  }
  return pairs.sort((x, y) => y.score - x.score);
}
