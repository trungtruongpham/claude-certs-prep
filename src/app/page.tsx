import Link from 'next/link';
import { NameGrid } from '@/components/name-grid';
import { SampleQuestion } from '@/components/sample-question';
import { exams, getQuestions } from '@/lib/content';

export default async function HomePage() {
  const developerQuestions = await getQuestions('ccdv-f');
  const sample = developerQuestions.find((q) => q.pool === 'practice' && q.correct.length === 1);

  return (
    <>
      <div className="band -mt-6 grid items-center gap-x-12 gap-y-10 py-10 sm:-mt-10 sm:py-16 lg:grid-cols-2">
        <div>
          <h1 className="title">Practise for the Claude certification exams</h1>
          <p className="mt-5 max-w-[46ch] text-xl">
            Every answer explains each option and quotes the official page behind it.
          </p>
        </div>
        <NameGrid />
      </div>

      <section aria-labelledby="exams" className="mt-14">
        <h2 id="exams" className="text-2xl font-extrabold tracking-tight">
          Choose your exam
        </h2>
        <ul className="form mt-5 divide-y divide-line">
          {exams.map((exam) => (
            <li
              key={exam.slug}
              className="grid items-center gap-x-6 gap-y-3 p-4 sm:px-6 md:grid-cols-[auto_minmax(0,1fr)_auto]"
            >
              <span aria-hidden="true" className="tick hidden md:block" />
              <div>
                <h3 className="text-lg font-bold">
                  <Link href={`/${exam.slug}/`} className="link">
                    {exam.name}
                  </Link>
                </h3>
                <p className="mt-1 text-base text-muted">
                  {exam.code}, {exam.questionCount} questions in {exam.minutes} minutes
                </p>
              </div>
              <div className="flex gap-3">
                <Link href={`/${exam.slug}/practice/`} className="button">
                  Practise<span className="sr-only"> {exam.code}</span>
                </Link>
                <Link href={`/${exam.slug}/test/`} className="button">
                  Full test<span className="sr-only"> for {exam.code}</span>
                </Link>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {sample && (
        <section aria-labelledby="sample" className="mt-16">
          <h2 id="sample" className="mb-6 text-2xl font-extrabold tracking-tight">
            Try a question
          </h2>
          <SampleQuestion question={sample} />
        </section>
      )}
    </>
  );
}
