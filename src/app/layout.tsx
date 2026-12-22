import type { Metadata, Viewport } from 'next';
import { Snowfall } from '@/components/christmas/Snowfall';
import { MusicDock } from '@/components/christmas/MusicDock';
import './globals.css';

export const metadata: Metadata = {
  title: 'Christmas Wonderland — Company Secret Santa Game',
  description:
    'Register from 22 to 25 December. Secret Santa reveal date is pending announcement.',
};

export const viewport: Viewport = {
  themeColor: '#071326',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <Snowfall />
        {children}
        <MusicDock />
      </body>
    </html>
  );
}
