import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { AuthProvider } from '@/lib/auth-context';
import Navigation from '@/components/Navigation';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Pronostics Coupe du Monde',
  description:
    'Faites vos pronostics sur les matchs de la Coupe du Monde et affrontez vos collègues au classement',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr" className="bg-[#f3f3f1]">
      <body
        className={`${inter.className} min-h-screen bg-[#f3f3f1] text-[#27272a] antialiased`}
      >
        <AuthProvider>
          <Navigation />
          <main className="min-h-[calc(100vh-3rem)] bg-[#f3f3f1]">
            {children}
          </main>
        </AuthProvider>
      </body>
    </html>
  );
}
