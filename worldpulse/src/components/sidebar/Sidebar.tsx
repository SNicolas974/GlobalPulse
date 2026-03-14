'use client';

import { useMapStore } from '@/store/useMapStore';
import EventList from './EventList';
import { formatDistanceToNow } from 'date-fns';
import { fr } from 'date-fns/locale';

export default function Sidebar() {
  const filteredEvents = useMapStore((s) => s.filteredEvents());
  const lastUpdated = useMapStore((s) => s.lastUpdated);
  const isLoading = useMapStore((s) => s.isLoading);

  const updatedAgo = lastUpdated
    ? formatDistanceToNow(new Date(lastUpdated), { locale: fr, addSuffix: true })
    : null;

  return (
    <aside
      style={{
        width: '300px',
        flexShrink: 0,
        backgroundColor: '#141412',
        borderLeft: '1px solid #2A2A27',
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        overflow: 'hidden',
      }}
    >
      {/* Header */}
      <div
        style={{
          padding: '14px 16px 10px',
          borderBottom: '1px solid #2A2A27',
          flexShrink: 0,
        }}
      >
        <h2
          style={{
            fontFamily: "'Lora', serif",
            fontSize: '15px',
            fontWeight: 600,
            color: '#F7F5F0',
            marginBottom: '3px',
          }}
        >
          Événements récents
        </h2>
        <p style={{ fontSize: '11px', color: '#6B6B67', fontFamily: "'DM Sans', sans-serif" }}>
          {isLoading ? (
            <span style={{ color: '#52B788' }}>Mise à jour…</span>
          ) : (
            <>
              <span style={{ color: '#F7F5F0' }}>{filteredEvents.length}</span> événements
              {updatedAgo && <> · Mis à jour {updatedAgo}</>}
            </>
          )}
        </p>
      </div>

      {/* Liste scrollable */}
      <div
        className="sidebar-scroll"
        style={{
          flex: 1,
          overflowY: 'auto',
          paddingTop: '10px',
          paddingBottom: '16px',
        }}
      >
        <EventList />
      </div>
    </aside>
  );
}
