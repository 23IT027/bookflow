import { motion, AnimatePresence } from 'framer-motion';
import {
  CheckCircle,
  XCircle,
  AlertCircle,
  Clock,
  CreditCard,
  Package,
  FileText,
  Ban,
  RefreshCw,
  Banknote,
} from 'lucide-react';

// ── Design tokens ──────────────────────────────────────────────
const T = {
  // New palette
  primary:    '#106EBE',
  primaryDim: 'rgba(16,110,190,0.13)',
  primaryBrd: 'rgba(16,110,190,0.35)',
  mint:       '#0FFCBE',
  mintDim:    'rgba(15,252,190,0.1)',
  mintBrd:    'rgba(15,252,190,0.3)',
  // Keep status
  success:    '#2ecc71',
  successDim: 'rgba(46,204,113,0.08)',
  successBrd: 'rgba(46,204,113,0.3)',
  warning:    '#FBBF24',
  warningDim: 'rgba(251,191,36,0.08)',
  warningBrd: 'rgba(251,191,36,0.3)',
  danger:     '#F87171',
  dangerDim:  'rgba(248,113,113,0.08)',
  dangerBrd:  'rgba(248,113,113,0.3)',
  // Purple for nav only
  accent:     '#A78BFA',
  accentDim:  'rgba(167,139,250,0.08)',
  accentBrd:  'rgba(167,139,250,0.3)',
  muted:      '#94A3B8',
  mutedDim:   'rgba(75,85,99,0.1)',
  mutedBrd:   'rgba(75,85,99,0.3)',
};

const variantMap = {
  default:  { bg: T.mutedDim,    color: T.muted,    border: T.mutedBrd   },
  success:  { bg: T.mintDim,     color: T.mint,     border: T.mintBrd    },
  warning:  { bg: T.warningDim,  color: T.warning,  border: T.warningBrd },
  error:    { bg: T.dangerDim,   color: T.danger,   border: T.dangerBrd  },
  info:     { bg: T.primaryDim,  color: T.primary,  border: T.primaryBrd },
  violet:   { bg: T.accentDim,   color: T.accent,   border: T.accentBrd  },
  amber:    { bg: T.warningDim,  color: T.warning,  border: T.warningBrd },
  emerald:  { bg: T.mintDim,     color: T.mint,     border: T.mintBrd    },
  cyan:     { bg: T.primaryDim,  color: T.primary,  border: T.primaryBrd },
  purple:   { bg: T.accentDim,   color: T.accent,   border: T.accentBrd  },
  blue:     { bg: T.primaryDim,  color: T.primary,  border: T.primaryBrd },
  muted:    { bg: T.mutedDim,    color: T.muted,    border: T.mutedBrd   },
  mint:     { bg: T.mintDim,     color: T.mint,     border: T.mintBrd    },
  booked:   { bg: T.primaryDim,  color: T.primary,  border: T.primaryBrd },
};

export function Badge({ children, variant = 'default', size = 'md', icon: Icon }) {
  const style = variantMap[variant] || variantMap.default;
  const padMap = { sm: '2px 8px', md: '3px 10px', lg: '4px 12px' };
  const fzMap  = { sm: '10px',   md: '11px',      lg: '12px' };

  return (
    <span style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: '4px',
      padding: padMap[size],
      borderRadius: '99px',
      fontSize: fzMap[size],
      fontWeight: 500,
      background: style.bg,
      color: style.color,
      border: `1px solid ${style.border}`,
      whiteSpace: 'nowrap',
    }}>
      {Icon && <Icon style={{ width: '11px', height: '11px' }} />}
      {children}
    </span>
  );
}

export function StatusBadge({ status, showIcon = true }) {
  const config = {
    PENDING:   { variant: 'warning', icon: Clock,       label: 'Pending' },
    CONFIRMED: { variant: 'success', icon: CheckCircle, label: 'Confirmed' },
    COMPLETED: { variant: 'success', icon: CheckCircle, label: 'Completed' },
    CANCELLED: { variant: 'error',   icon: XCircle,     label: 'Cancelled' },
    NO_SHOW:   { variant: 'muted',   icon: AlertCircle, label: 'No Show' },
  };
  const { variant, icon, label } = config[status?.toUpperCase?.()] || {
    variant: 'default', icon: FileText, label: status,
  };
  return <Badge variant={variant} icon={showIcon ? icon : null}>{label}</Badge>;
}

export function RoleBadge({ role }) {
  const config = {
    CUSTOMER: { variant: 'muted',   label: 'Customer' },
    PROVIDER: { variant: 'violet',  label: 'Provider' },
    ORGANISER:{ variant: 'blue',    label: 'Organiser' },
    ADMIN:    { variant: 'amber',   label: 'Admin' },
  };
  const { variant, label } = config[role?.toUpperCase()] || { variant: 'default', label: role };
  return <Badge variant={variant}>{label}</Badge>;
}

export function PaymentBadge({ status, bookingStatus }) {
  if (bookingStatus?.toUpperCase?.() === 'CANCELLED') {
    if (status?.toUpperCase?.() === 'REFUNDED') return <Badge variant="info" icon={RefreshCw}>Refunded</Badge>;
    if (status?.toUpperCase?.() === 'PAID') return <Badge variant="warning" icon={RefreshCw}>Refund Pending</Badge>;
    return <Badge variant="muted" icon={Ban}>No Payment</Badge>;
  }
  const config = {
    PENDING:  { variant: 'warning', icon: Clock,     label: 'Pending' },
    PAID:     { variant: 'success', icon: Banknote,  label: 'Paid' },
    REFUNDED: { variant: 'info',    icon: RefreshCw, label: 'Refunded' },
    FAILED:   { variant: 'error',   icon: XCircle,   label: 'Failed' },
    FREE:     { variant: 'muted',   icon: Package,   label: 'Free' },
  };
  const { variant, icon, label } = config[status?.toUpperCase?.()] || { variant: 'default', icon: CreditCard, label: status };
  return <Badge variant={variant} icon={icon}>{label}</Badge>;
}

export function CountBadge({ count, max = 99 }) {
  const displayCount = count > max ? `${max}+` : count;
  return (
    <span style={{
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      minWidth: '18px',
      height: '18px',
      padding: '0 5px',
      borderRadius: '99px',
      background: '#106EBE',
      color: '#fff',
      fontSize: '11px',
      fontWeight: 700,
    }}>
      {displayCount}
    </span>
  );
}
