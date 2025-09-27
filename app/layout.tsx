import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Providers } from './providers';
import { ThemeProvider } from './components/ThemeProvider';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'ChronoDraw - Verifiably Fair Draws',
  description: 'Transparent, secure, and privacy-preserving lotteries powered by blockchain',
  keywords: ['lottery', 'blockchain', 'verifiable', 'fair', 'Base', 'crypto'],
  authors: [{ name: 'ChronoDraw Team' }],
  openGraph: {
    title: 'ChronoDraw - Verifiably Fair Draws',
    description: 'Transparent, secure, and privacy-preserving lotteries powered by blockchain',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <ThemeProvider>
          <Providers>
            <div className="min-h-screen bg-gradient-to-br from-bg via-bg to-surface">
              {children}
            </div>
          </Providers>
        </ThemeProvider>
      </body>
    </html>
  );
}
