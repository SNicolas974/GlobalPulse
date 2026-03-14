'use client';

import LiveIndicator from '@/components/ui/LiveIndicator';
import { CATEGORY_CONFIG } from '@/lib/constants';
import { EventCategory } from '@/lib/types';
import { useMapStore } from '@/store/useMapStore';

const FILTER_CATEGORIES: Array<{ key: EventCategory | 'all'; label: string }> = [
  { key: 'all', label: 'Tout' },
  { key: 'conflict', label: 'Conflits' },
  { key: 'economy', label: 'Économie' },
  { key: 'politics', label: 'Politique' },
  { key: 'climate', label: 'Climat' },
  { key: 'diplomatic', label: 'Diplomatie' },
];

export default function Navbar() {
  const activeCategory = useMapStore((s) => s.activeCategory);
  const setActiveCategory = useMapStore((s) => s.setActiveCategory);

  return (
    <nav
      style={{
        height: '52px',
        backgroundColor: '#141412',
        borderBottom: '1px solid #2A2A27',
        display: 'flex',
        alignItems: 'center',
        paddingLeft: '16px',
        paddingRight: '16px',
        gap: '20px',
        flexShrink: 0,
        zIndex: 10,
      }}
    >
      {/* Logo */}
      <div
        style={{
          fontFamily: "'Lora', serif",
          fontSize: '18px',
          fontWeight: 600,
          color: '#F7F5F0',
          letterSpacing: '-0.01em',
          flexShrink: 0,
        }}
      >
        World
        <span style={{ color: '#52B788', fontStyle: 'italic' }}>Pulse</span>
      </div>

      {/* Filtres catégories */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flex: 1 }}>
        {FILTER_CATEGORIES.map(({ key, label }) => {
          const isActive = activeCategory === key;
          const dotColor =
            key !== 'all' ? CATEGORY_CONFIG[key as EventCategory].dotColor : '#52B788';

          return (
            <button
              key={key}
              onClick={() => setActiveCategory(key)}
              style={{
                padding: '4px 12px',
                fontSize: '12px',
                fontFamily: "'DM Sans', sans-serif",
                fontWeight: 400,
                borderRadius: '20px',
                border: isActive ? 'none' : '1px solid #2A2A27',
                backgroundColor: isActive ? '#2D6A4F' : 'transparent',
                color: isActive ? '#E8F4EE' : '#9B9B97',
                cursor: 'pointer',
                transition: 'all 0.15s ease',
                display: 'flex',
                alignItems: 'center',
                gap: '5px',
              }}
            >
              {key !== 'all' && (
                <span
                  style={{
                    width: '6px',
                    height: '6px',
                    borderRadius: '50%',
                    backgroundColor: isActive ? '#E8F4EE' : dotColor,
                    flexShrink: 0,
                  }}
                />
              )}
              {label}
            </button>
          );
        })}
      </div>

      {/* Droite : Live + Pro */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexShrink: 0 }}>
        <LiveIndicator />
        <button
          style={{
            padding: '5px 14px',
            fontSize: '12px',
            fontFamily: "'DM Sans', sans-serif",
            fontWeight: 500,
            borderRadius: '6px',
            border: 'none',
            backgroundColor: '#2D6A4F',
            color: '#E8F4EE',
            cursor: 'pointer',
          }}
        >
          Passer Pro
        </button>
      </div>
    </nav>
  );
}
