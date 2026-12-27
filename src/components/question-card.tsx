'use client';

import type { Question } from '@/lib/types';
import { chooseOption, isCorrect } from '@/lib/test-session';

const COUNT_WORDS: Record<number, string> = { 1: 'one answer', 2: 'two answers', 3: 'three answers' };
/** Longer stems are read as text, so they get a lighter style than a one-line question. */
const LONG_STEM = 200;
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
      {/* A fieldset is as wide as its content by default, so a long exhibit line would widen the page. */}
      <fieldset className="min-w-0">
        <legend
          className={
            question.stem.length > LONG_STEM
              ? 'max-w-[68ch] text-lg font-medium leading-relaxed'
              : 'max-w-[60ch] text-[1.375rem] font-semibold leading-snug'
          }
        >
          {question.stem}
        </legend>
        {question.exhibit && (
          <pre
            tabIndex={0}
            role="region"
            aria-label="Exhibit"
            className="mt-5 overflow-x-auto border-[1.5px] border-line bg-sheet p-4 font-mono text-[0.9375rem] leading-relaxed focus-visible:outline-3 focus-visible:outline-focus"
          >
            {question.exhibit}
          </pre>
        )}
        <p className="mt-4 text-base text-muted" aria-live="polite">
          Select {COUNT_WORDS[needed] ?? `${needed} answers`}.
          {!revealed && full && ' Clear one to change your answer.'}
        </p>
        <div className="mt-4 divide-y divide-line border-y-[1.5px] border-print">
          {question.options.map((option, index) => {
            const checked = selected.includes(option.id);
            const right = question.correct.includes(option.id);
            const verdict = !revealed ? null : right ? 'Correct answer' : checked ? 'Your answer' : null;
            const tone = !revealed
              ? checked
                ? 'bg-oat'
                : 'hover:bg-sheet'
              : right
                ? 'bg-correct-wash'
                : checked
                  ? 'bg-wrong-wash'
                  : '';
            return (
              <div key={option.id} className={`transition-colors ${tone}`}>
                <label
                  className={`flex gap-3 p-3 sm:p-4 ${revealed ? '' : 'cursor-pointer'} has-focus-visible:outline-3 has-focus-visible:-outline-offset-3 has-focus-visible:outline-focus`}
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
                    className={`bubble size-8 text-base font-semibold ${
                      checked ? 'bubble-filled' : !revealed ? '' : right ? 'border-correct text-correct' : 'border-edge text-muted'
                    }`}
                  >
                    {letter(index)}
                  </span>
                  <span className="max-w-[70ch] pt-0.5">
                    {option.text}
                    {verdict && (
                      <strong className={`ml-2 whitespace-nowrap ${right ? 'text-correct' : 'text-wrong'}`}>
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
        <section aria-label="Explanation" className="mt-10">
          <h3 className="text-xl font-extrabold tracking-tight" role="status">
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
                  className="link font-medium text-ink"
                >
                  {citation.title}
                </a>
                , section “{citation.section}”. Checked on{' '}
                <span className="whitespace-nowrap">{citation.checkedAt}</span>.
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
