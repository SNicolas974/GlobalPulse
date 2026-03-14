'use client';

import { WorldEvent } from '@/lib/types';
import { useMapStore } from '@/store/useMapStore';
import { CATEGORY_CONFIG } from '@/lib/constants';
import Badge from '@/components/ui/Badge';
import { mapInstance } from '@/components/map/WorldMap';

interface EventCardProps {
  event: WorldEvent;
}

function getTimeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return "à l'instant";
  if (minutes < 60) return `il y a ${minutes} min`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `il y a ${hours}h`;
  return `il y a ${Math.floor(hours / 24)}j`;
}

export default function EventCard({ event }: EventCardProps) {
  const selectedEvent = useMapStore((s) => s.selectedEvent);
  const selectEvent = useMapStore((s) => s.selectEvent);
  const isSelected = selectedEvent?.id === event.id;
  const config = CATEGORY_CONFIG[event.category];

  const handleClick = () => {
    selectEvent(event);
    if (mapInstance) {
      mapInstance.flyTo({
        center: [event.location.lng, event.location.lat],
        zoom: 5,
        duration: 800,
      });
    }
  };

  return (
    <div
      onClick={handleClick}
      style={{
        backgroundColor: isSelected ? '#1A2820' : '#1E1E1B',
        border: `1px solid ${isSelected ? '#52B788' : '#2A2A27'}`,
        borderRadius: '10px',
        padding: '10px',
        cursor: 'pointer',
        transition: 'border-color 0.15s ease, background-color 0.15s ease',
        marginBottom: '6px',
      }}
      onMouseEnter={(e) => {
        if (!isSelected) {
          (e.currentTarget as HTMLDivElement).style.borderColor = '#2D6A4F';
        }
      }}
      onMouseLeave={(e) => {
        if (!isSelected) {
          (e.currentTarget as HTMLDivElement).style.borderColor = '#2A2A27';
        }
      }}
    >
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
        <Badge category={event.category} size="xs" />
        <span style={{ fontSize: '10px', color: '#6B6B67', fontFamily: "'DM Sans', sans-serif" }}>
          {getTimeAgo(event.publishedAt)}
        </span>
      </div>

      {/* Titre */}
      <p
        style={{
          fontFamily: "'Lora', serif",
          fontSize: '12px',
          fontWeight: 600,
          color: '#F7F5F0',
          lineHeight: '1.5',
          marginBottom: '5px',
          display: '-webkit-box',
          WebkitLineClamp: 2,
          WebkitBoxOrient: 'vertical',
          overflow: 'hidden',
        }}
      >
        {event.title}
      </p>

      {/* Lieu */}
      <p style={{ fontSize: '11px', color: '#6B6B67', fontFamily: "'DM Sans', sans-serif" }}>
        📍 {event.location.label}
      </p>

      {/* Détail si sélectionné */}
      {isSelected && (
        <div
          style={{
            marginTop: '8px',
            paddingTop: '8px',
            borderTop: '1px solid #2A2A27',
            borderLeft: `3px solid ${config.dotColor}`,
            paddingLeft: '8px',
            backgroundColor: '#12201A',
            borderRadius: '0 4px 4px 0',
          }}
        >
          <span style={{ fontSize: '11px', color: '#52B788', fontFamily: "'DM Sans', sans-serif" }}>
            {event.impact}
          </span>
        </div>
      )}
    </div>
  );
}
