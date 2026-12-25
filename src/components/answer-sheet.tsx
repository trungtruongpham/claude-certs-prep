'use client';

export type SheetCell = {
  id: string;
  filled: boolean;
  flagged: boolean;
  /** Set only on the results page. */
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
            ? 'border-ink bg-ink text-paper'
            : 'border-wrong text-wrong'
          : cell.filled
            ? 'border-graphite bg-graphite text-paper'
            : 'border-line text-ink';
        return (
          <li key={cell.id}>
            <button
              type="button"
              onClick={() => onSelect(index)}
              aria-label={`Question ${index + 1}, ${state}`}
              aria-current={index === current ? 'step' : undefined}
              className={`relative grid size-11 cursor-pointer place-items-center rounded-full border-2 text-base font-bold ${tone} ${
                index === current ? 'ring-3 ring-ink ring-offset-2 ring-offset-sheet' : ''
              }`}
            >
              {index + 1}
              {cell.flagged && (
                <span
                  aria-hidden="true"
                  className="absolute -right-0.5 -top-0.5 size-4 rounded-full border-2 border-sheet bg-marker"
                />
              )}
            </button>
          </li>
        );
      })}
    </ol>
  );
}
