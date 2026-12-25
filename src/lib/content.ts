import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import examsJson from '../../content/exams.json';
import type { Exam, Question } from './types';

export const exams = examsJson as Exam[];

export function getExam(slug: string): Exam {
  const exam = exams.find((e) => e.slug === slug);
  if (!exam) throw new Error(`Unknown exam: ${slug}`);
  return exam;
}

/** Runs at build time only. */
export async function getQuestions(slug: string): Promise<Question[]> {
  const dir = path.join(process.cwd(), 'content/questions', slug);
  const files = (await readdir(dir)).filter((f) => f.endsWith('.json')).sort();
  const lists = await Promise.all(
    files.map(async (f) => JSON.parse(await readFile(path.join(dir, f), 'utf8')) as Question[]),
  );
  return lists.flat();
}

export function examParams() {
  return exams.map((e) => ({ exam: e.slug }));
}
