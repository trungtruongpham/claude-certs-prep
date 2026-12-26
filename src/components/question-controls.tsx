import type { ReactNode } from 'react';

type Props = {
  index: number;
  total: number;
  onGo: (index: number) => void;
  /** Draws Next as the main action. */
  nextIsPrimary: boolean;
  /** The action for the current question, shown before Previous and Next. */
  children?: ReactNode;
};

/** Stays at the bottom of the window, except in short windows where it would cover the question. */
export function QuestionControls({ index, total, onGo, nextIsPrimary, children }: Props) {
  return (
    <div className="bottom-0 z-10 mt-8 flex flex-wrap gap-2 border-t-[1.5px] border-print bg-paper py-3 max-sm:[&_.button]:px-3 sm:gap-3 [@media(min-height:30rem)]:sticky">
      {children}
      <div className="ml-auto flex gap-2 sm:gap-3">
        <button type="button" className="button" disabled={index === 0} onClick={() => onGo(index - 1)}>
          Previous
        </button>
        <button
          type="button"
          className={`button ${nextIsPrimary ? 'button-primary' : ''}`}
          disabled={index === total - 1}
          onClick={() => onGo(index + 1)}
        >
          Next
        </button>
      </div>
    </div>
  );
}
