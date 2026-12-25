import type { Metadata } from 'next';
import Link from 'next/link';
import { examParams, getExam, getQuestions } from '@/lib/content';

type Props = { params: Promise<{ exam: string }> };

export const dynamicParams = false;
export const generateStaticParams = examParams;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const exam = getExam((await params).exam);
  return { title: `${exam.name} (${exam.code})` };
}

export default async function ExamPage({ params }: Props) {
  const exam = getExam((await params).exam);
  const questions = await getQuestions(exam.slug);
  const practiceCount = questions.filter((q) => q.pool === 'practice').length;

  return (
    <>
      <h1 className="max-w-[24ch] text-4xl font-bold">{exam.name}</h1>
      <p className="mt-4 max-w-[65ch]">
        The {exam.code} exam has {exam.questionCount} questions and lasts {exam.minutes} minutes.
        {exam.scenarios &&
          ` Questions are grouped under ${exam.scenariosPerTest} scenarios drawn from a set of ${exam.scenarios.length}.`}
      </p>

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <section className="rounded-xl bg-sheet p-6">
          <h2 className="text-2xl font-bold">Practise</h2>
          <p className="mt-2">
            Work through {practiceCount} questions at your own pace. Each answer explains every
            option and quotes the official page.
          </p>
          <Link href={`/${exam.slug}/practice/`} className="button mt-5">
            Practise questions
          </Link>
        </section>
        <section className="rounded-xl bg-sheet p-6">
          <h2 className="text-2xl font-bold">Take a full test</h2>
          <p className="mt-2">
            Answer {exam.questionCount} questions in {exam.minutes} minutes. These questions do not
            appear in practice.
          </p>
          <Link href={`/${exam.slug}/test/`} className="button button-primary mt-5">
            Go to full test
          </Link>
        </section>
      </div>

      <h2 className="mt-12 text-2xl font-bold">What the exam covers</h2>
      <table className="mt-4 w-full max-w-3xl text-left">
        <thead>
          <tr className="border-b-2 border-line">
            <th className="py-2 pr-4">Domain</th>
            <th className="py-2 text-right">Share of exam</th>
          </tr>
        </thead>
        <tbody>
          {exam.domains.map((d) => (
            <tr key={d.id} className="border-b border-line">
              <td className="py-2 pr-4">{d.name}</td>
              <td className="py-2 text-right tabular-nums">{d.weight}%</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-4 text-base text-muted">
        From the{' '}
        <a
          href={exam.guideUrl}
          target="_blank"
          rel="noreferrer"
          className="font-bold text-ink underline underline-offset-4"
        >
          official exam guide
        </a>
        , version {exam.guideVersion}.
      </p>
    </>
  );
}
