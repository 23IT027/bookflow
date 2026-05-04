import { Loader2 } from 'lucide-react';
import { classNames } from '../../utils/helpers';

// ── Design tokens ──────────────────────────────────────────────
const T = {
  card:      '#1E1E24',
  border:    '#2A2A32',
  primary:   '#106EBE',
  primaryDim:'rgba(16,110,190,0.13)',
  mint:      '#0FFCBE',
  mintGlow:  'rgba(15,252,190,0.2)',
  textPrimary:   '#E2E8F0',
  textSecondary: '#94A3B8',
  textMuted:     '#4B5563',
  danger:    '#F87171',
  dangerDim: 'rgba(248,113,113,0.08)',
};

const variantStyles = {
  primary:   { background: T.primary, color: '#fff', border: 'none' },
  secondary: { background: 'transparent', color: T.textPrimary, border: `1px solid ${T.border}` },
  ghost:     { background: 'transparent', color: T.textSecondary, border: 'none' },
  danger:    { background: T.dangerDim,  color: T.danger, border: `1px solid rgba(248,113,113,0.3)` },
  success:   { background: 'rgba(15,252,190,0.08)', color: T.mint, border: '1px solid rgba(15,252,190,0.3)' },
  outline:   { background: 'transparent', color: T.primary, border: `1px solid ${T.primary}` },
};

const sizeStyles = {
  sm: { padding: '6px 12px', fontSize: '13px' },
  md: { padding: '8px 16px', fontSize: '14px' },
  lg: { padding: '10px 20px', fontSize: '15px' },
  xl: { padding: '12px 24px', fontSize: '16px' },
};

function getHoverStyle(variant) {
  if (variant === 'primary') return {
    background: 'linear-gradient(135deg, #106EBE, #0FFCBE)',
    boxShadow: `0 0 12px rgba(15,252,190,0.2)`,
    color: '#0d0d10',
  };
  if (variant === 'outline') return { background: T.primaryDim };
  if (variant === 'secondary' || variant === 'ghost') return { background: T.card };
  if (variant === 'danger') return { background: 'rgba(248,113,113,0.14)' };
  return {};
}

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  disabled = false,
  icon: Icon,
  iconPosition = 'left',
  className = '',
  style = {},
  ...props
}) {
  const base = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '6px',
    borderRadius: '8px',
    fontWeight: 500,
    cursor: disabled || isLoading ? 'not-allowed' : 'pointer',
    opacity: disabled ? 0.5 : 1,
    transition: 'opacity 0.15s, background 0.15s',
    outline: 'none',
    ...variantStyles[variant],
    ...sizeStyles[size],
    ...style,
  };

  return (
    <button
      style={base}
      disabled={disabled || isLoading}
      onMouseEnter={(e) => {
        if (!disabled && !isLoading) {
          const h = getHoverStyle(variant);
          Object.assign(e.currentTarget.style, h);
        }
      }}
      onMouseLeave={(e) => {
        Object.assign(e.currentTarget.style, variantStyles[variant], sizeStyles[size]);
      }}
      className={className}
      {...props}
    >
      {isLoading ? (
        <>
          <Loader2 style={{ width: '14px', height: '14px', animation: 'spin 1s linear infinite' }} />
          <span>Loading…</span>
        </>
      ) : (
        <>
          {Icon && iconPosition === 'left' && <Icon style={{ width: '14px', height: '14px' }} />}
          {children}
          {Icon && iconPosition === 'right' && <Icon style={{ width: '14px', height: '14px' }} />}
        </>
      )}
    </button>
  );
}

export function IconButton({
  icon: Icon,
  variant = 'ghost',
  size = 'md',
  className = '',
  style = {},
  title,
  ...props
}) {
  const padMap = { sm: '5px', md: '7px', lg: '10px' };
  const iconMap = { sm: 14, md: 16, lg: 20 };

  const base = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: '6px',
    padding: padMap[size],
    background: 'transparent',
    border: 'none',
    color: T.textMuted,
    cursor: 'pointer',
    transition: 'all 0.15s',
    outline: 'none',
    ...style,
  };

  return (
    <button
      style={base}
      title={title}
      onMouseEnter={(e) => { e.currentTarget.style.background = T.card; e.currentTarget.style.color = T.textPrimary; }}
      onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = T.textMuted; }}
      className={className}
      {...props}
    >
      <Icon style={{ width: iconMap[size], height: iconMap[size] }} />
    </button>
  );
}
