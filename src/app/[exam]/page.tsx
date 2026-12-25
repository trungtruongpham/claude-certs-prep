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

  const largestShare = Math.max(...exam.domains.map((d) => d.weight));

  return (
    <>
      <h1 className="title max-w-[20ch]">{exam.name.replace(' – ', '\u00a0– ')}</h1>
      <p className="mt-5 max-w-[60ch] text-xl">
        The {exam.code} exam has {exam.questionCount} questions and lasts {exam.minutes} minutes.
        {exam.scenarios &&
          ` Questions are grouped under ${exam.scenariosPerTest} scenarios drawn from a set of ${exam.scenarios.length}.`}
      </p>

      <div className="form mt-10 grid divide-y divide-line md:grid-cols-2 md:divide-x md:divide-y-0">
        <section className="flex flex-col items-start p-5 sm:p-8">
          <h2 className="text-2xl font-extrabold tracking-tight">Practise</h2>
          <p className="mb-6 mt-2 max-w-[50ch]">
            Work through {practiceCount} questions at your own pace. Each answer explains every
            option and quotes the official page.
          </p>
          <Link href={`/${exam.slug}/practice/`} className="button mt-auto">
            Practise questions
          </Link>
        </section>
        <section className="flex flex-col items-start p-5 sm:p-8">
          <h2 className="text-2xl font-extrabold tracking-tight">Take a full test</h2>
          <p className="mb-6 mt-2 max-w-[50ch]">
            Answer {exam.questionCount} questions in {exam.minutes} minutes. These questions do not
            appear in practice.
          </p>
          <Link href={`/${exam.slug}/test/`} className="button button-primary mt-auto">
            Go to full test
          </Link>
        </section>
      </div>

      <section className="mt-16">
        <h2 className="text-2xl font-extrabold tracking-tight">What the exam covers</h2>
        <table className="mt-5 w-full text-left">
          <thead>
            <tr className="border-b-[1.5px] border-print text-base text-muted">
              <th className="pb-3 pr-4 font-normal">Domain</th>
              <th className="pb-3 text-right font-normal sm:w-2/5 sm:text-left">Share of exam</th>
            </tr>
          </thead>
          <tbody>
            {exam.domains.map((d) => (
              <tr key={d.id} className="border-b border-line">
                <td className="py-3 pr-4">{d.name}</td>
                <td className="py-3">
                  <div className="flex items-center justify-end gap-3 sm:justify-start">
                    <span className="w-10 shrink-0 text-right font-semibold sm:text-left tabular-nums">{d.weight}%</span>
                    <span aria-hidden="true" className="hidden h-2.5 flex-1 sm:block">
                      <span
                        className="block h-full bg-print"
                        style={{ width: `${(d.weight / largestShare) * 100}%` }}
                      />
                    </span>
                  </div>
                </td>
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
            className="link text-ink"
          >
            official exam guide
          </a>
          , version {exam.guideVersion}.
        </p>
      </section>
    </>
  );
}
