import type { Metadata } from 'next';
import { Atkinson_Hyperlegible_Next } from 'next/font/google';
import Link from 'next/link';
import type { ReactNode } from 'react';
import './globals.css';

const atkinson = Atkinson_Hyperlegible_Next({
  subsets: ['latin'],
  variable: '--font-atkinson',
});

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
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:bg-paper focus:p-2"
        >
          Skip to content
        </a>
        <header className="border-b-2 border-line">
          <div className="mx-auto flex w-full max-w-6xl px-4 py-3 sm:px-6">
            <Link href="/" className="text-lg font-bold">
              Cited Prep
            </Link>
          </div>
        </header>
        <main id="main" className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-12">
          {children}
        </main>
        <footer className="border-t-2 border-line">
          <p className="mx-auto max-w-6xl px-4 py-6 text-base text-muted sm:px-6">
            Cited Prep is an independent study site. It is not affiliated with, sponsored by or
            endorsed by Anthropic. All questions are original and none come from a live exam. Claude
            and Anthropic are trademarks of Anthropic, PBC.
          </p>
        </footer>
      </body>
    </html>
  );
}
