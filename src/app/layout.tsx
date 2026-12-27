import type { Metadata } from 'next';
import { Bricolage_Grotesque, Hanken_Grotesk } from 'next/font/google';
import type { ReactNode } from 'react';
import { Footer } from '@/components/Footer';
import { NavBar } from '@/components/NavBar';
import { Providers } from './providers';
import './globals.css';

const display = Bricolage_Grotesque({ subsets: ['latin'], variable: '--font-bricolage' });
const body = Hanken_Grotesk({ subsets: ['latin'], variable: '--font-hanken' });

export const metadata: Metadata = {
  title: { default: 'Campus Events', template: '%s | Campus Events' },
  description: 'See what is on at campus and reserve your seat.',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body className="flex min-h-screen flex-col">
        <Providers>
          <a href="#main" className="sr-only focus:not-sr-only focus:p-3">Skip to content</a>
          <NavBar />
          <main id="main" className="mx-auto w-full max-w-6xl flex-1 px-5 pt-10 sm:pt-14">{children}</main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
