import Link from 'next/link';
import { SampleQuestion } from '@/components/sample-question';
import { exams, getQuestions } from '@/lib/content';

export default async function HomePage() {
  const developerQuestions = await getQuestions('ccdv-f');
  const sample = developerQuestions.find((q) => q.pool === 'practice' && q.correct.length === 1);

  return (
    <>
      <h1 className="max-w-[20ch] text-4xl font-bold sm:text-5xl">
        Practise for the Claude certification exams and see the source for every answer
      </h1>

      <section aria-labelledby="exams" className="mt-12">
        <h2 id="exams" className="text-2xl font-bold">
          Choose your exam
        </h2>
        <ul className="mt-4 border-t-2 border-line">
          {exams.map((exam) => (
            <li key={exam.slug} className="border-b-2 border-line">
              <Link
                href={`/${exam.slug}/`}
                className="grid gap-x-6 py-4 hover:bg-sheet sm:grid-cols-[1fr_auto] sm:items-baseline sm:px-3"
              >
                <span className="text-lg font-bold text-ink underline underline-offset-4">
                  {exam.name}
                </span>
                <span className="text-base text-muted">
                  {exam.code}, {exam.questionCount} questions in {exam.minutes} minutes
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {sample && (
        <section aria-labelledby="sample" className="mt-16">
          <h2 id="sample" className="text-2xl font-bold">
            Try a question
          </h2>
          <div className="mt-4">
            <SampleQuestion question={sample} />
          </div>
        </section>
      )}
    </>
  );
}
