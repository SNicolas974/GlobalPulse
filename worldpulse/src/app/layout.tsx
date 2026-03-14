import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'WorldPulse — Comprends le monde en 30 secondes',
  description: 'Carte mondiale interactive des événements géopolitiques et économiques en quasi temps réel.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
