export function Skeleton({ className = '', variant = 'text' }) {
  const variantStyles = {
    text:   { height: '14px', width: '100%' },
    title:  { height: '18px', width: '70%' },
    avatar: { height: '36px', width: '36px', borderRadius: '50%' },
    card:   { height: '160px', width: '100%', borderRadius: '10px' },
    button: { height: '34px', width: '80px', borderRadius: '8px' },
    image:  { height: '120px', width: '100%', borderRadius: '8px' },
  };

  const s = variantStyles[variant] || variantStyles.text;

  return (
    <div
      className={`skeleton ${className}`}
      style={{ borderRadius: '6px', ...s }}
    />
  );
}

export function CardSkeleton() {
  return (
    <div style={{ background: '#1E1E24', border: '1px solid #2A2A32', borderRadius: '10px', padding: '20px' }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
        <Skeleton variant="avatar" />
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <Skeleton variant="title" />
          <Skeleton variant="text" />
          <Skeleton variant="text" className="w-2/3" style={{ width: '60%' }} />
        </div>
      </div>
    </div>
  );
}

export function SlotSkeleton() {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px' }}>
      {[...Array(8)].map((_, i) => (
        <div key={i} className="skeleton" style={{ height: '40px', borderRadius: '8px' }} />
      ))}
    </div>
  );
}

export function TableSkeleton({ rows = 5 }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column' }}>
      {[...Array(rows)].map((_, i) => (
        <div key={i} style={{
          display: 'flex', gap: '16px', padding: '16px',
          borderBottom: '1px solid #2A2A32',
          alignItems: 'center',
        }}>
          <Skeleton variant="avatar" />
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <Skeleton variant="text" style={{ width: '40%' }} />
            <Skeleton variant="text" style={{ width: '55%' }} />
          </div>
          <Skeleton variant="button" />
        </div>
      ))}
    </div>
  );
}

export function ProviderCardSkeleton() {
  return (
    <div style={{ background: '#1E1E24', border: '1px solid #2A2A32', borderRadius: '10px', padding: '20px' }}>
      <Skeleton variant="image" />
      <div style={{ marginTop: '12px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <Skeleton variant="title" />
        <Skeleton variant="text" />
        <div style={{ display: 'flex', gap: '8px', marginTop: '4px' }}>
          <Skeleton variant="button" />
          <Skeleton variant="button" />
        </div>
      </div>
    </div>
  );
}

export function StatsSkeleton() {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px' }}>
      {[...Array(4)].map((_, i) => (
        <div key={i} style={{ background: '#1E1E24', border: '1px solid #2A2A32', borderRadius: '10px', padding: '20px' }}>
          <Skeleton style={{ width: '32px', height: '32px', borderRadius: '8px', marginBottom: '16px' }} />
          <Skeleton variant="title" style={{ marginBottom: '8px' }} />
          <Skeleton variant="text" style={{ width: '50%' }} />
        </div>
      ))}
    </div>
  );
}

export function ChartSkeleton() {
  return (
    <div style={{ background: '#1E1E24', border: '1px solid #2A2A32', borderRadius: '10px', padding: '20px' }}>
      <Skeleton variant="title" style={{ marginBottom: '20px' }} />
      <div style={{ height: '200px', display: 'flex', alignItems: 'flex-end', gap: '8px' }}>
        {[...Array(10)].map((_, i) => (
          <div key={i} className="skeleton" style={{ flex: 1, borderRadius: '4px 4px 0 0', height: `${Math.random() * 60 + 30}%` }} />
        ))}
      </div>
    </div>
  );
}
