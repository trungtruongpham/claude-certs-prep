import type { Answers, PracticePosition, TestSession } from './types';

const sessionKey = (slug: string) => `cited-prep:test:${slug}`;
const practiceKey = (slug: string) => `cited-prep:practice:${slug}`;
const positionKey = (slug: string) => `cited-prep:practice-position:${slug}`;

function read<T>(key: string): T | null {
  try {
    const value = localStorage.getItem(key);
    return value ? (JSON.parse(value) as T) : null;
  } catch {
    return null;
  }
}

/** Returns false when the browser refuses to store data, so the page can warn the learner. */
function write(key: string, value: unknown): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

/** Ignores a saved test whose questions are no longer in the bank. */
export function loadSession(slug: string, knownIds: ReadonlySet<string>): TestSession | null {
  const session = read<TestSession>(sessionKey(slug));
  if (session?.version !== 1 || !Array.isArray(session.questionIds)) return null;
  return session.questionIds.every((id) => knownIds.has(id)) ? session : null;
}

export const saveSession = (session: TestSession) => write(sessionKey(session.examSlug), session);

export function clearSession(slug: string) {
  try {
    localStorage.removeItem(sessionKey(slug));
  } catch {
    // Nothing was stored.
  }
}

/** Answers the learner has already checked in practice mode. */
export const loadPractice = (slug: string) => read<Answers>(practiceKey(slug)) ?? {};
export const savePractice = (slug: string, answers: Answers) => write(practiceKey(slug), answers);

export const loadPracticePosition = (slug: string) => read<PracticePosition>(positionKey(slug));
export const savePracticePosition = (slug: string, position: PracticePosition) =>
  write(positionKey(slug), position);
