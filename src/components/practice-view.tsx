'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { isCorrect } from '@/lib/test-session';
import {
  loadPractice,
  loadPracticePosition,
  savePractice,
  savePracticePosition,
} from '@/lib/storage';
import type { Answers, Exam, Question } from '@/lib/types';
import { QuestionCard } from './question-card';

const inDomain = (questions: Question[], domain: number) =>
  domain ? questions.filter((q) => q.domain === domain) : questions;

export function PracticeView({ exam, questions }: { exam: Exam; questions: Question[] }) {
  const [domain, setDomain] = useState(0);
  const [index, setIndex] = useState(0);
  const [draft, setDraft] = useState<string[]>([]);
  const [checked, setChecked] = useState<Answers>({});
  const top = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setChecked(loadPractice(exam.slug));
    const position = loadPracticePosition(exam.slug);
    if (!position) return;
    const savedIndex = inDomain(questions, position.domain).findIndex((q) => q.id === position.questionId);
    if (savedIndex === -1) return;
    setDomain(position.domain);
    setIndex(savedIndex);
  }, [exam.slug, questions]);

  const visible = useMemo(() => inDomain(questions, domain), [domain, questions]);
  const question = visible[index];
  const revealed = Boolean(checked[question.id]);
  const done = visible.filter((q) => checked[q.id]);
  const right = done.filter((q) => isCorrect(q, checked[q.id])).length;

  function update(next: Answers) {
    setChecked(next);
    savePractice(exam.slug, next);
  }

  function open(nextDomain: number, nextIndex: number) {
    setDomain(nextDomain);
    setIndex(nextIndex);
    setDraft([]);
    savePracticePosition(exam.slug, {
      domain: nextDomain,
      questionId: inDomain(questions, nextDomain)[nextIndex].id,
    });
  }

  function goTo(next: number) {
    open(domain, next);
    top.current?.focus();
    top.current?.scrollIntoView({ block: 'start' });
  }

  function clearVisible() {
    const ids = new Set(visible.map((q) => q.id));
    update(Object.fromEntries(Object.entries(checked).filter(([id]) => !ids.has(id))));
    goTo(0);
  }

  const domainName = exam.domains.find((d) => d.id === question.domain)?.name;
  const scenario = exam.scenarios?.find((s) => s.id === question.scenario);

  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <aside
        aria-label="Practice settings"
        className="flex flex-wrap items-end justify-between gap-4 form self-start p-5 lg:sticky lg:top-4 lg:col-start-2 lg:row-start-1"
      >
        <label className="flex min-w-0 max-w-full flex-col gap-2 font-medium lg:w-full">
          Domain
          <select
            value={domain}
            onChange={(e) => open(Number(e.target.value), 0)}
            className="min-h-11 max-w-full rounded-form border-[1.5px] border-edge bg-paper px-3 font-normal"
          >
            <option value={0}>All domains</option>
            {exam.domains.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
        </label>
        <p className="text-base text-muted">
          {done.length} of {visible.length} answered, {right} correct
        </p>
      </aside>

      <div className="lg:col-start-1 lg:row-start-1">
        <div ref={top} tabIndex={-1} className="scroll-mt-4 outline-none">
          <h2 className="text-base font-medium text-muted">
            Question {index + 1} of {visible.length}: {domainName}
          </h2>
          {scenario && (
            <p className="mt-3 border-l-[6px] border-print bg-sheet p-4 text-base">
              <strong>{scenario.name}.</strong> {scenario.summary}
            </p>
          )}
          <div className="mt-4">
            <QuestionCard
              question={question}
              selected={checked[question.id] ?? draft}
              revealed={revealed}
              onSelect={setDraft}
            />
          </div>
        </div>

        <div className="mt-8 flex flex-wrap gap-3">
          {!revealed && (
            <button
              type="button"
              className="button button-primary"
              disabled={draft.length !== question.correct.length}
              onClick={() => update({ ...checked, [question.id]: draft })}
            >
              Check answer
            </button>
          )}
          <button type="button" className="button" disabled={index === 0} onClick={() => goTo(index - 1)}>
            Previous
          </button>
          <button
            type="button"
            className={`button ${revealed ? 'button-primary' : ''}`}
            disabled={index === visible.length - 1}
            onClick={() => goTo(index + 1)}
          >
            Next
          </button>
          {done.length > 0 && (
            <button type="button" className="button sm:ml-auto" onClick={clearVisible}>
              Clear these answers
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
