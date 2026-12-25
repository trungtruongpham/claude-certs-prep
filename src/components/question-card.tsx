'use client';

import type { Question } from '@/lib/types';
import { chooseOption, isCorrect } from '@/lib/test-session';

const COUNT_WORDS: Record<number, string> = { 1: 'one answer', 2: 'two answers', 3: 'three answers' };
export const letter = (index: number) => String.fromCharCode(65 + index);

type Props = {
  question: Question;
  selected: string[];
  /** Shows the right answer, the reasons and the sources. */
  revealed: boolean;
  onSelect?: (selected: string[]) => void;
};

export function QuestionCard({ question, selected, revealed, onSelect }: Props) {
  const needed = question.correct.length;
  const multiple = needed > 1;
  const full = multiple && selected.length >= needed;

  return (
    <div>
      <fieldset>
        <legend className="max-w-[70ch] text-xl leading-relaxed">{question.stem}</legend>
        <p className="mt-4 text-base text-muted" aria-live="polite">
          Select {COUNT_WORDS[needed] ?? `${needed} answers`}.
          {!revealed && full && ' Clear one to change your answer.'}
        </p>
        <div className="mt-3 flex flex-col gap-2">
          {question.options.map((option, index) => {
            const checked = selected.includes(option.id);
            const right = question.correct.includes(option.id);
            const verdict = !revealed ? null : right ? 'Correct answer' : checked ? 'Your answer' : null;
            const edge = !revealed
              ? checked
                ? 'border-graphite bg-sheet'
                : 'border-line hover:bg-sheet'
              : right
                ? 'border-ink bg-sheet'
                : checked
                  ? 'border-wrong'
                  : 'border-line';
            return (
              <div key={option.id} className={`rounded-lg border-2 ${edge}`}>
                <label
                  className={`flex gap-3 p-3 sm:p-4 ${revealed ? '' : 'cursor-pointer'} has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-ink`}
                >
                  <input
                    type={multiple ? 'checkbox' : 'radio'}
                    name={question.id}
                    checked={checked}
                    disabled={revealed}
                    onChange={() => onSelect?.(chooseOption(question, selected, option.id))}
                    className="sr-only"
                  />
                  <span
                    aria-hidden="true"
                    className={`grid size-8 shrink-0 place-items-center rounded-full border-2 text-base font-bold ${
                      checked ? 'border-graphite bg-graphite text-paper' : 'border-ink text-ink'
                    }`}
                  >
                    {letter(index)}
                  </span>
                  <span className="max-w-[70ch] pt-0.5">
                    {option.text}
                    {verdict && (
                      <strong className={`ml-2 ${right ? 'text-ink' : 'text-wrong'}`}>
                        {verdict}
                      </strong>
                    )}
                  </span>
                </label>
                {revealed && (
                  <p className="max-w-[75ch] pb-4 pl-15 pr-4 text-base text-muted">{option.why}</p>
                )}
              </div>
            );
          })}
        </div>
      </fieldset>

      {revealed && (
        <section aria-label="Explanation" className="mt-8">
          <h3 className="text-lg font-bold" role="status">
            {isCorrect(question, selected)
              ? 'Your answer is correct'
              : selected.length
                ? 'Your answer is not correct'
                : 'You did not answer this question'}
          </h3>
          <p className="mt-2 max-w-[70ch]">{question.explanation}</p>
          {question.citations.map((citation) => (
            <figure key={citation.url + citation.quote} className="mt-6 max-w-[70ch]">
              <blockquote cite={citation.url} className="text-lg leading-loose">
                <span className="marked">{citation.quote}</span>
              </blockquote>
              <figcaption className="mt-2 text-base text-muted">
                <a
                  href={quoteLink(citation.url, citation.quote)}
                  target="_blank"
                  rel="noreferrer"
                  className="font-bold text-ink underline underline-offset-4"
                >
                  {citation.title}
                </a>
                , section “{citation.section}”. Checked on {citation.checkedAt}.
              </figcaption>
            </figure>
          ))}
        </section>
      )}
    </div>
  );
}

/** Opens the page with the cited words highlighted in browsers that support text fragments. */
function quoteLink(url: string, quote: string) {
  const fragment = encodeURIComponent(quote).replace(/-/g, '%2D');
  return `${url.split('#')[0]}#:~:text=${fragment}`;
}
