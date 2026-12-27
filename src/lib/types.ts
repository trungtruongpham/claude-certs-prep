export type Domain = { id: number; name: string; weight: number };

export type Scenario = { id: number; name: string; summary: string };

export type Exam = {
  code: string;
  slug: string;
  name: string;
  guideVersion: string;
  guideUrl: string;
  questionCount: number;
  /** Full tests that share no questions. */
  testCount: number;
  practiceCount: number;
  minutes: number;
  domains: Domain[];
  /** Set only for exams whose tests are drawn as whole scenarios. */
  scenariosPerTest?: number;
  scenarios?: Scenario[];
};

export type Option = {
  id: string;
  text: string;
  /** Why this option is right or wrong. */
  why: string;
};

export type Citation = {
  url: string;
  title: string;
  section: string;
  /** Exact text that appears on the cited page. */
  quote: string;
  checkedAt: string;
};

/** Practice questions never appear in a full test. */
export type Pool = 'practice' | `test-${number}`;

export type Question = {
  id: string;
  exam: string;
  domain: number;
  objective: string;
  scenario?: number;
  pool: Pool;
  stem: string;
  /** A log, configuration or command output that belongs to the question. Shown as typed. */
  exhibit?: string;
  options: Option[];
  correct: string[];
  explanation: string;
  citations: Citation[];
};

export type Answers = Record<string, string[]>;

/** Where the learner stopped in practice mode. */
export type PracticePosition = {
  /** 0 means all domains. */
  domain: number;
  /** An ID, so the place survives questions being added to or removed from the bank. */
  questionId: string;
};

export type TestSession = {
  version: 1;
  examSlug: string;
  testId: string;
  questionIds: string[];
  startedAt: number;
  /** Absolute time, so a refresh or a sleeping laptop cannot add time. */
  deadline: number;
  submittedAt: number | null;
  answers: Answers;
  flagged: string[];
  currentIndex: number;
};
