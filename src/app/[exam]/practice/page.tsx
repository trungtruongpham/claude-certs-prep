import type { Metadata } from 'next';
import Link from 'next/link';
import { PracticeView } from '@/components/practice-view';
import { examParams, getExam, getQuestions } from '@/lib/content';

type Props = { params: Promise<{ exam: string }> };

export const dynamicParams = false;
export const generateStaticParams = examParams;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: `${getExam((await params).exam).code} practice` };
}

export default async function PracticePage({ params }: Props) {
  const exam = getExam((await params).exam);
  const questions = (await getQuestions(exam.slug)).filter((q) => q.pool === 'practice');

  return (
    <>
      <Link href={`/${exam.slug}/`} className="text-ink underline underline-offset-4">
        {exam.name}
      </Link>
      <h1 className="mb-6 mt-2 text-3xl font-bold">Practice</h1>
      <PracticeView exam={exam} questions={questions} />
    </>
  );
}
