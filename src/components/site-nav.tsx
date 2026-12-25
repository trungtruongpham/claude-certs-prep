'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

type Props = { exams: { slug: string; code: string; name: string }[] };

/** Phones reach the exams from the home page, so the list starts at tablet width. */
export function SiteNav({ exams }: Props) {
  const current = usePathname().split('/')[1];
  return (
    <nav aria-label="Exams" className="hidden md:block">
      <ul className="flex gap-6">
        {exams.map((exam) => (
          <li key={exam.slug}>
            <Link
              href={`/${exam.slug}/`}
              title={exam.name}
              aria-current={exam.slug === current ? 'true' : undefined}
              className="group inline-flex min-h-11 items-center gap-2 text-sm font-semibold"
            >
              <span
                aria-hidden="true"
                className={`bubble size-3.5 group-hover:bg-print ${exam.slug === current ? 'bubble-filled' : ''}`}
              />
              {exam.code}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
