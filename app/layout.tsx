import type {Metadata} from 'next';
import { Inter, Space_Grotesk } from 'next/font/google';
import './globals.css';
import { AuthGuard } from '@/components/AuthGuard';
import { Navigation } from '@/components/Navigation';
import { StateSyncer } from '@/components/StateSyncer';
import { Toaster } from 'sonner';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
});

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-display',
});

export const metadata: Metadata = {
  title: 'Reborn 웹사이트',
  description: 'Reborn 웹사이트에 오신 것을 환영합니다',
};

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="en" className={`${inter.variable} ${spaceGrotesk.variable} dark`}>
      <body className="bg-[#050505] text-white min-h-screen font-sans antialiased selection:bg-purple-500/30" suppressHydrationWarning>
        <StateSyncer />
        <AuthGuard>
          <Navigation />
          <main className="pt-20 pb-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
            {children}
          </main>
        </AuthGuard>
        <Toaster theme="dark" position="top-center" />
      </body>
    </html>
  );
}
