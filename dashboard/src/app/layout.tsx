import type { Metadata } from 'next';
import { Playfair_Display, Inter } from 'next/font/google';
import './globals.css';

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-playfair',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'MenuGenius - La Corrala Escondida',
  description: 'Gestión inteligente de menús para restaurantes con encanto',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es" className={`${playfair.variable} ${inter.variable}`}>
      <head>
        <style>{`
          :root { --forced-check: 1; }
          body { background-color: #f5e6d3 !important; }
        `}</style>
      </head>
      <body className="min-h-screen bg-background font-sans antialiased text-foreground">
        <div className="min-h-screen bg-neutral-100 flex flex-col">
          {/* Navigation Header */}
          <header className="bg-white border-b border-stone-200 sticky top-0 z-30 shadow-md">
          </header>
          {children}
        </div>
      </body>
    </html>
  );
}
