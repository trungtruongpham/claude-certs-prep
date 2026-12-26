'use client';

export type SheetCell = {
  id: string;
  filled: boolean;
  flagged: boolean;
  /** Set once the learner may see the result: after a submitted test or a checked practice answer. */
  correct?: boolean;
};

type Props = {
  cells: SheetCell[];
  current: number;
  onSelect: (index: number) => void;
};

export function AnswerSheet({ cells, current, onSelect }: Props) {
  return (
    <ol className="grid grid-cols-[repeat(auto-fill,minmax(2.75rem,1fr))] gap-1.5">
      {cells.map((cell, index) => {
        const marked = cell.correct !== undefined;
        const state = [
          marked ? (cell.correct ? 'correct' : 'not correct') : cell.filled ? 'answered' : 'not answered',
          cell.flagged ? 'flagged' : '',
        ]
          .filter(Boolean)
          .join(', ');
        const tone = marked
          ? cell.correct
            ? 'border-correct bg-correct text-paper'
            : 'border-wrong bg-wrong-wash text-wrong'
          : cell.filled
            ? 'bubble-filled'
            : 'hover:bg-oat';
        return (
          <li key={cell.id}>
            <button
              type="button"
              onClick={() => onSelect(index)}
              aria-label={`Question ${index + 1}, ${state}`}
              aria-current={index === current ? 'step' : undefined}
              className={`bubble relative size-11 cursor-pointer text-base font-semibold tabular-nums ${tone} ${
                index === current ? 'ring-2 ring-focus ring-offset-2 ring-offset-paper' : ''
              }`}
            >
              {index + 1}
              {cell.flagged && (
                <span
                  aria-hidden="true"
                  className="absolute -right-0.5 -top-0.5 size-4 rounded-full border-2 border-paper bg-focus"
                />
              )}
            </button>
          </li>
        );
      })}
    </ol>
  );
}
