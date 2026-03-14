'use client';

import { EventCategory } from '@/lib/types';
import { CATEGORY_CONFIG } from '@/lib/constants';

interface BadgeProps {
  category: EventCategory;
  size?: 'sm' | 'xs';
}

export default function Badge({ category, size = 'sm' }: BadgeProps) {
  const config = CATEGORY_CONFIG[category];
  const padding = size === 'xs' ? '2px 6px' : '3px 8px';
  const fontSize = size === 'xs' ? '10px' : '11px';

  return (
    <span
      style={{
        backgroundColor: config.badgeBg,
        color: config.badgeText,
        padding,
        fontSize,
        fontFamily: "'DM Sans', sans-serif",
        fontWeight: 500,
        borderRadius: '4px',
        letterSpacing: '0.02em',
        display: 'inline-block',
        lineHeight: '1.4',
      }}
    >
      {config.label}
    </span>
  );
}
