'use client';

import dynamic from 'next/dynamic';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import Navbar from '@/components/layout/Navbar';
import Sidebar from '@/components/sidebar/Sidebar';

// Mapbox ne fonctionne que côté client — désactiver le SSR
const WorldMap = dynamic(() => import('@/components/map/WorldMap'), {
  ssr: false,
  loading: () => (
    <div
      style={{
        flex: 1,
        backgroundColor: '#1C1C1A',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <span style={{ color: '#6B6B67', fontFamily: "'DM Sans', sans-serif", fontSize: '13px' }}>
        Chargement de la carte…
      </span>
    </div>
  ),
});

const queryClient = new QueryClient();

export default function HomePage() {
  return (
    <QueryClientProvider client={queryClient}>
      <div
        style={{
          height: '100vh',
          display: 'flex',
          flexDirection: 'column',
          backgroundColor: '#1C1C1A',
          overflow: 'hidden',
        }}
      >
        <Navbar />
        <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
          <WorldMap />
          <Sidebar />
        </div>
      </div>
    </QueryClientProvider>
  );
}
