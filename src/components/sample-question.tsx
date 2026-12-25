'use client';

import { useState } from 'react';
import type { Question } from '@/lib/types';
import { QuestionCard } from './question-card';

export function SampleQuestion({ question }: { question: Question }) {
  const [selected, setSelected] = useState<string[]>([]);
  const [revealed, setRevealed] = useState(false);

  return (
    <div>
      <QuestionCard
        question={question}
        selected={selected}
        revealed={revealed}
        onSelect={setSelected}
      />
      {!revealed && (
        <button
          type="button"
          className="button button-primary mt-6"
          disabled={selected.length !== question.correct.length}
          onClick={() => setRevealed(true)}
        >
          Check answer
        </button>
      )}
    </div>
  );
}
