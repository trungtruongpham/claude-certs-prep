const LETTERS = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'];
/** One row of bubbles for each character. The space leaves an empty row. */
const NAME = [...'CITED PREP'];
const STEP = 21;

/** The name section of an answer form, filled in with the name of this site. Decorative. */
export function NameGrid() {
  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${LETTERS.length * STEP + 30} ${NAME.length * STEP}`}
      className="w-full"
      fontSize="10"
      fontWeight="600"
      textAnchor="middle"
    >
      {NAME.map((character, row) => (
        <g key={row} transform={`translate(0 ${(row + 0.5) * STEP})`}>
          <rect y="-3" width="18" height="6" fill="#141413" />
          {LETTERS.map((letter, column) => {
            const filled = letter === character;
            return (
              <g key={letter} transform={`translate(${30 + (column + 0.5) * STEP} 0)`}>
                <circle r="8.5" fill={filled ? '#141413' : 'none'} stroke="#141413" />
                <text y="3.5" fill={filled ? '#faf9f5' : '#141413'}>
                  {letter}
                </text>
              </g>
            );
          })}
        </g>
      ))}
    </svg>
  );
}
