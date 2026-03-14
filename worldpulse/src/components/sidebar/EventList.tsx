'use client';

import { useMapStore } from '@/store/useMapStore';
import EventCard from './EventCard';

export default function EventList() {
  const filteredEvents = useMapStore((s) => s.filteredEvents());
  const isLoading = useMapStore((s) => s.isLoading);

  if (isLoading && filteredEvents.length === 0) {
    return (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '6px',
          padding: '0 12px',
        }}
      >
        {Array.from({ length: 5 }).map((_, i) => (
          <div
            key={i}
            style={{
              height: '72px',
              backgroundColor: '#1E1E1B',
              border: '1px solid #2A2A27',
              borderRadius: '10px',
              opacity: 0.5,
            }}
          />
        ))}
      </div>
    );
  }

  if (filteredEvents.length === 0) {
    return (
      <div
        style={{
          padding: '32px 16px',
          textAlign: 'center',
          color: '#6B6B67',
          fontSize: '13px',
          fontFamily: "'DM Sans', sans-serif",
        }}
      >
        Aucun événement pour cette catégorie.
      </div>
    );
  }

  return (
    <div style={{ padding: '0 12px' }}>
      {filteredEvents.map((event) => (
        <EventCard key={event.id} event={event} />
      ))}
    </div>
  );
}
