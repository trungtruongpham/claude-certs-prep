'use client';

import { useRef, useState } from 'react';
import { isCorrect, scoreAnswers } from '@/lib/test-session';
import type { Exam, Question, TestSession } from '@/lib/types';
import { AnswerSheet } from './answer-sheet';
import { QuestionCard } from './question-card';

type Props = {
  exam: Exam;
  session: TestSession;
  questions: Question[];
  onRestart: () => void;
};

const percent = (part: number, whole: number) => (whole ? Math.round((part / whole) * 100) : 0);

export function TestResults({ exam, session, questions, onRestart }: Props) {
  const [index, setIndex] = useState(0);
  const review = useRef<HTMLHeadingElement>(null);
  const result = scoreAnswers(exam, questions, session.answers);
  const minutes = Math.round((session.submittedAt! - session.startedAt) / 60_000);
  const question = questions[index];

  function goTo(next: number) {
    setIndex(next);
    review.current?.focus();
    review.current?.scrollIntoView({ block: 'start' });
  }

  return (
    <div>
      <h2 className="text-4xl font-bold">
        {percent(result.correct, result.total)}% correct
      </h2>
      <p className="mt-3 max-w-[65ch]">
        You answered {result.correct} of {result.total} questions correctly in {minutes}{' '}
        {minutes === 1 ? 'minute' : 'minutes'}.
        {result.unanswered > 0 && ` You left ${result.unanswered} blank.`}
      </p>
      <p className="mt-3 max-w-[65ch] text-base text-muted">
        The real exam reports a scaled score and needs 720 out of 1,000 to pass. Anthropic does not
        publish how correct answers convert to that score, so this percentage is not a predicted
        result.
      </p>

      <h3 className="mt-10 text-xl font-bold">Results by domain</h3>
      <ul className="mt-4 grid max-w-3xl gap-4">
        {result.domains
          .filter((d) => d.total > 0)
          .map((d) => (
            <li key={d.id}>
              <div className="flex justify-between gap-4">
                <span>{d.name}</span>
                <span className="shrink-0 font-bold tabular-nums">
                  {d.correct} of {d.total}
                </span>
              </div>
              <div aria-hidden="true" className="mt-1 h-3 overflow-hidden rounded-full bg-sheet">
                <div className="h-full bg-ink" style={{ width: `${percent(d.correct, d.total)}%` }} />
              </div>
            </li>
          ))}
      </ul>

      <button type="button" className="button mt-8" onClick={onRestart}>
        Start another test
      </button>

      <h3 ref={review} tabIndex={-1} className="mt-12 scroll-mt-4 text-xl font-bold outline-none">
        Review question {index + 1} of {questions.length}
      </h3>
      <nav aria-label="Answer sheet" className="mt-4 rounded-xl bg-sheet p-4">
        <AnswerSheet
          current={index}
          onSelect={goTo}
          cells={questions.map((q) => ({
            id: q.id,
            filled: Boolean(session.answers[q.id]?.length),
            flagged: session.flagged.includes(q.id),
            correct: isCorrect(q, session.answers[q.id]),
          }))}
        />
      </nav>
      <div className="mt-8">
        <QuestionCard question={question} selected={session.answers[question.id] ?? []} revealed />
      </div>
      <div className="mt-8 flex gap-3">
        <button type="button" className="button" disabled={index === 0} onClick={() => goTo(index - 1)}>
          Previous
        </button>
        <button
          type="button"
          className="button button-primary"
          disabled={index === questions.length - 1}
          onClick={() => goTo(index + 1)}
        >
          Next
        </button>
      </div>
    </div>
  );
}
