import type { Metadata } from 'next';
import { Atkinson_Hyperlegible_Next } from 'next/font/google';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { SiteNav } from '@/components/site-nav';
import { exams } from '@/lib/content';
import './globals.css';

const atkinson = Atkinson_Hyperlegible_Next({ subsets: ['latin'], variable: '--font-atkinson' });

export const metadata: Metadata = {
  title: { default: 'Cited Prep', template: '%s | Cited Prep' },
  description:
    'Practice questions and timed tests for the five Claude certification exams. Every answer links to the official page that supports it.',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={atkinson.variable}>
      <body className="flex min-h-dvh flex-col font-sans">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-20 focus:bg-paper focus:p-2"
        >
          Skip to content
        </a>
        <header className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-x-8 gap-y-1 px-4 py-3 sm:px-6">
          <p className="flex flex-wrap items-baseline gap-x-3">
            <Link href="/" className="inline-flex min-h-11 items-center text-xl font-extrabold tracking-tight">
              Cited Prep
            </Link>
            <span className="text-sm text-muted">Independent study site</span>
          </p>
          <SiteNav exams={exams.map(({ slug, code, name }) => ({ slug, code, name }))} />
        </header>
        <main id="main" className="mx-auto w-full max-w-6xl flex-1 px-4 pb-20 pt-8 sm:px-6 sm:pt-12">
          {children}
        </main>
        <footer className="mx-auto w-full max-w-6xl px-4 pb-10 sm:px-6">
          <p className="border-t-[1.5px] border-print pt-6 text-base text-muted">
            Cited Prep is an independent study site. It is not affiliated with, sponsored by or
            endorsed by Anthropic. All questions are original and none come from a live exam. Claude
            and Anthropic are trademarks of Anthropic, PBC.
          </p>
        </footer>
      </body>
    </html>
  );
}
