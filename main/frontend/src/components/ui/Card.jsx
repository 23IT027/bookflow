import { classNames } from '../../utils/helpers';

// ── Design tokens ──────────────────────────────────────────────
const T = {
  card:   '#1E1E24',
  border: '#2A2A32',
  accent: '#A78BFA',
};

export function Card({ children, className = '', hover = false, style = {}, ...props }) {
  return (
    <div
      style={{
        background: T.card,
        border: `1px solid ${T.border}`,
        borderRadius: '10px',
        ...style,
      }}
      className={classNames(
        hover ? 'transition-all duration-150 cursor-pointer' : '',
        className
      )}
      onMouseEnter={hover ? (e) => { e.currentTarget.style.borderColor = 'rgba(167,139,250,0.3)'; } : undefined}
      onMouseLeave={hover ? (e) => { e.currentTarget.style.borderColor = T.border; } : undefined}
      {...props}
    >
      {children}
    </div>
  );
}

export function StatCard({
  title,
  value,
  change,
  changeLabel,
  icon: Icon,
  iconColor = 'violet',
  loading = false,
}) {
  const iconBgs = {
    violet:  { bg: 'rgba(167,139,250,0.12)', color: '#A78BFA' },
    success: { bg: 'rgba(52,211,153,0.12)',  color: '#34D399' },
    warning: { bg: 'rgba(251,191,36,0.12)',  color: '#FBBF24' },
    danger:  { bg: 'rgba(248,113,113,0.12)', color: '#F87171' },
    muted:   { bg: 'rgba(75,85,99,0.15)',    color: '#94A3B8' },
  };

  const { bg, color } = iconBgs[iconColor] || iconBgs.violet;

  const isPositive = change > 0;
  const isNeutral  = change === 0;

  if (loading) {
    return (
      <div style={{ background: '#1E1E24', border: '1px solid #2A2A32', borderRadius: '10px', padding: '20px' }}>
        <div className="skeleton h-8 w-8 rounded-lg mb-4" />
        <div className="skeleton h-7 w-20 rounded mb-2" />
        <div className="skeleton h-4 w-28 rounded" />
      </div>
    );
  }

  return (
    <div style={{ background: '#1E1E24', border: '1px solid #2A2A32', borderRadius: '10px', padding: '20px' }}>
      <div className="flex items-start justify-between mb-4">
        <div style={{ background: bg, borderRadius: '8px', padding: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Icon style={{ width: '16px', height: '16px', color }} />
        </div>
        {change !== undefined && (
          <span style={{
            fontSize: '12px', fontWeight: 500,
            color: isNeutral ? '#4B5563' : isPositive ? '#34D399' : '#F87171',
          }}>
            {isPositive ? '+' : ''}{change}%
          </span>
        )}
      </div>
      <p style={{ fontSize: '28px', fontWeight: 600, color: '#E2E8F0', lineHeight: 1, marginBottom: '4px' }}>{value}</p>
      <p style={{ fontSize: '12px', color: '#4B5563' }}>{title}</p>
      {changeLabel && <p style={{ fontSize: '11px', color: '#4B5563', marginTop: '2px' }}>{changeLabel}</p>}
    </div>
  );
}

export function GlassCard({ children, className = '' }) {
  return <Card className={className}>{children}</Card>;
}

export function FeatureCard({ icon: Icon, title, description, onClick }) {
  return (
    <Card hover onClick={onClick} style={{ padding: '20px', cursor: 'pointer' }}>
      <div style={{
        background: 'rgba(167,139,250,0.12)',
        borderRadius: '8px',
        width: '36px', height: '36px',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        marginBottom: '12px',
      }}>
        <Icon style={{ width: '18px', height: '18px', color: '#A78BFA' }} />
      </div>
      <h3 style={{ fontSize: '15px', fontWeight: 500, color: '#E2E8F0', marginBottom: '6px' }}>{title}</h3>
      <p style={{ fontSize: '13px', color: '#94A3B8' }}>{description}</p>
    </Card>
  );
}
