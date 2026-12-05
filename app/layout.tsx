import type { Metadata } from 'next';
import { Plus_Jakarta_Sans, DM_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-plus-jakarta',
});

const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-dm-sans',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-jetbrains-mono',
});

export const metadata: Metadata = {
  title: 'PawMate — Desktop Pet & AI Productivity Companion',
  description:
    'Windows desktop companion featuring an animated pet, 50/15 focus timer, break wellness prompts, local SQLite persistence, and optional Gemini AI encouragement.',
  openGraph: {
    title: 'PawMate — Desktop Pet & AI Productivity Companion',
    description:
      'Windows desktop companion featuring an animated pet, 50/15 focus timer, break wellness prompts, local SQLite persistence, and optional Gemini AI encouragement.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'PawMate — Desktop Pet & AI Productivity Companion',
    description:
      'Windows desktop companion featuring an animated pet, 50/15 focus timer, break wellness prompts, local SQLite persistence, and optional Gemini AI encouragement.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${dmSans.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <body
        className="bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 antialiased selection:bg-blue-600 selection:text-white"
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  );
}
