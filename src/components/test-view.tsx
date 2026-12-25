'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  createSession,
  listTests,
  pickTestQuestions,
  remainingMs,
  submitSession,
} from '@/lib/test-session';
import { clearSession, loadSession, saveSession } from '@/lib/storage';
import type { Exam, Question, TestSession } from '@/lib/types';
import { AnswerSheet } from './answer-sheet';
import { QuestionCard } from './question-card';
import { TestResults } from './test-results';

function formatTime(ms: number) {
  const seconds = Math.ceil(ms / 1000);
  const parts = [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60];
  return parts.map((n, i) => (i ? String(n).padStart(2, '0') : n)).join(':');
}

export function TestView({ exam, questions }: { exam: Exam; questions: Question[] }) {
  const byId = useMemo(() => new Map(questions.map((q) => [q.id, q])), [questions]);
  const [session, setSession] = useState<TestSession | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [saved, setSaved] = useState(true);
  const [now, setNow] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const top = useRef<HTMLDivElement>(null);

  const update = useCallback((next: TestSession) => {
    setSession(next);
    setSaved(saveSession(next));
  }, []);

  useEffect(() => {
    const time = Date.now();
    setNow(time);
    const stored = loadSession(exam.slug, new Set(byId.keys()));
    if (stored) {
      const expired = stored.submittedAt === null && remainingMs(stored, time) === 0;
      update(expired ? submitSession(stored, time) : stored);
    }
    setLoaded(true);
  }, [exam.slug, byId, update]);

  const running = session !== null && session.submittedAt === null;
  useEffect(() => {
    if (!running) return;
    const tick = () => {
      const time = Date.now();
      setNow(time);
      if (remainingMs(session, time) === 0) {
        dialog.current?.close();
        update(submitSession(session, time));
      }
    };
    const timer = setInterval(tick, 1000);
    // Browsers slow timers in hidden tabs, so check again on return.
    document.addEventListener('visibilitychange', tick);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', tick);
    };
  }, [running, session, update]);

  if (!loaded) return <p>Loading your test…</p>;

  if (!session) {
    return (
      <div className="max-w-[65ch]">
        <p>
          You will have {exam.minutes} minutes for {exam.questionCount} questions. The clock keeps
          running if you close or refresh the page, and your answers are saved in this browser.
          Correct answers appear after you submit.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          {listTests(exam).map((test) => (
            <button
              key={test.id}
              type="button"
              className="button button-primary"
              onClick={() => {
                const time = Date.now();
                setNow(time);
                update(createSession(exam, test.id, pickTestQuestions(exam, questions, test.id), time));
              }}
            >
              Start {test.name.toLowerCase()}
            </button>
          ))}
        </div>
      </div>
    );
  }

  const testQuestions = session.questionIds.map((id) => byId.get(id)!);

  if (session.submittedAt !== null) {
    return (
      <TestResults
        exam={exam}
        session={session}
        questions={testQuestions}
        onRestart={() => {
          clearSession(exam.slug);
          setSession(null);
        }}
      />
    );
  }

  const index = session.currentIndex;
  const question = testQuestions[index];
  const flagged = session.flagged.includes(question.id);
  const complete = (q: Question) => session.answers[q.id]?.length === q.correct.length;
  const unanswered = testQuestions.filter((q) => !complete(q)).length;
  const left = remainingMs(session, now);
  const scenario = exam.scenarios?.find((s) => s.id === question.scenario);

  function goTo(next: number) {
    update({ ...session!, currentIndex: next });
    top.current?.focus();
    top.current?.scrollIntoView({ block: 'start' });
  }

  const sheet = (
    <AnswerSheet
      current={index}
      onSelect={goTo}
      cells={testQuestions.map((q) => ({
        id: q.id,
        filled: complete(q),
        flagged: session.flagged.includes(q.id),
      }))}
    />
  );

  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <div>
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b-[1.5px] border-print bg-paper py-3">
          <p>
            <span className="sr-only">Time left: </span>
            <span
              role="timer"
              className={`text-3xl font-semibold tabular-nums ${left < 5 * 60_000 ? 'text-wrong' : ''}`}
            >
              {formatTime(left)}
            </span>
          </p>
          <button type="button" className="button" onClick={() => dialog.current?.showModal()}>
            Submit test
          </button>
        </div>
        <p className="sr-only" role="status">
          {left < 5 * 60_000 ? 'Less than 5 minutes left' : left < 30 * 60_000 ? 'Less than 30 minutes left' : ''}
        </p>
        {!saved && (
          <p role="alert" className="mt-4 font-bold text-wrong">
            This browser is not saving your answers. Keep this page open until you submit.
          </p>
        )}

        <div ref={top} tabIndex={-1} className="mt-6 scroll-mt-24 outline-none">
          <h2 className="text-base font-medium text-muted">
            Question {index + 1} of {testQuestions.length}
          </h2>
          {scenario && (
            <p className="mt-3 border-l-[6px] border-print bg-sheet p-4 text-base">
              <strong>{scenario.name}.</strong> {scenario.summary}
            </p>
          )}
          <div className="mt-4">
            <QuestionCard
              question={question}
              selected={session.answers[question.id] ?? []}
              revealed={false}
              onSelect={(selected) =>
                update({ ...session, answers: { ...session.answers, [question.id]: selected } })
              }
            />
          </div>
        </div>

        <div className="mt-8 flex flex-wrap gap-3">
          <button type="button" className="button" disabled={index === 0} onClick={() => goTo(index - 1)}>
            Previous
          </button>
          <button
            type="button"
            className="button button-primary"
            disabled={index === testQuestions.length - 1}
            onClick={() => goTo(index + 1)}
          >
            Next
          </button>
          <button
            type="button"
            className="button"
            aria-pressed={flagged}
            onClick={() =>
              update({
                ...session,
                flagged: flagged
                  ? session.flagged.filter((id) => id !== question.id)
                  : [...session.flagged, question.id],
              })
            }
          >
            {flagged ? 'Remove flag' : 'Flag for review'}
          </button>
        </div>
      </div>

      <nav aria-label="Answer sheet" className="form self-start p-5 lg:sticky lg:top-4">
        <h2 className="mb-3 font-bold">Answer sheet</h2>
        {sheet}
        <p className="mt-4 text-base text-muted">
          {testQuestions.length - unanswered} answered, {session.flagged.length} flagged
        </p>
      </nav>

      <dialog
        ref={dialog}
        aria-labelledby="submit-title"
        className="m-auto w-[calc(100%-2rem)] max-w-md form bg-paper p-6 text-ink backdrop:bg-black/50"
      >
        <h2 id="submit-title" className="text-xl font-bold">
          Submit this test?
        </h2>
        <p className="mt-3">
          {unanswered
            ? `${unanswered} of ${testQuestions.length} questions are not fully answered and will count as wrong.`
            : 'You have answered every question.'}{' '}
          You cannot change your answers after you submit.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            className="button button-primary"
            onClick={() => {
              dialog.current?.close();
              update(submitSession(session, Date.now()));
            }}
          >
            Submit test
          </button>
          <button type="button" className="button" onClick={() => dialog.current?.close()}>
            Keep working
          </button>
        </div>
      </dialog>
    </div>
  );
}
