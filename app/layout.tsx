import type { Metadata } from 'next';
import { Commissioner, Source_Code_Pro } from 'next/font/google';
import './globals.css';
import { cn } from '@/lib/utils';

const commissioner = Commissioner({
  subsets: ['cyrillic', 'latin'],
  variable: '--font-commissioner',
});

const sourceCodePro = Source_Code_Pro({
  subsets: ['cyrillic', 'latin'],
  weight: '500',
  variable: '--font-source-code-pro',
  preload: false,
});

export const metadata: Metadata = {
  title: 'Fix Market',
  description: 'Каталог товаров и мест хранения магазина Fix Market',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ru"
      className={cn(
        'h-full',
        'antialiased',
        commissioner.variable,
        sourceCodePro.variable,
        'font-sans'
      )}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
