'use client';

export default function LiveIndicator() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
      <div style={{ position: 'relative', width: '8px', height: '8px' }}>
        <div
          className="animate-ping-dot"
          style={{
            position: 'absolute',
            inset: 0,
            borderRadius: '50%',
            backgroundColor: '#52B788',
          }}
        />
        <div
          className="animate-pulse-dot"
          style={{
            position: 'absolute',
            inset: 0,
            borderRadius: '50%',
            backgroundColor: '#52B788',
          }}
        />
      </div>
      <span
        style={{
          fontSize: '11px',
          fontWeight: 500,
          color: '#52B788',
          fontFamily: "'DM Sans', sans-serif",
          letterSpacing: '0.04em',
        }}
      >
        En direct
      </span>
    </div>
  );
}
