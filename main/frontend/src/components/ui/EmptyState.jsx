import { motion } from 'framer-motion';
import { Package, AlertCircle, Plus, Search, Calendar } from 'lucide-react';
import { Button } from './Button';

const T = {
  card:   '#1E1E24',
  border: '#2A2A32',
  accent: '#A78BFA',
  textPrimary:   '#E2E8F0',
  textSecondary: '#94A3B8',
  textMuted:     '#4B5563',
  danger:   '#F87171',
  dangerDim:'rgba(248,113,113,0.08)',
};

export function EmptyState({ icon: Icon = Package, title, description, action, actionLabel, onAction }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.15 }}
      style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '64px 16px', textAlign: 'center' }}
    >
      <div style={{
        width: '48px', height: '48px',
        borderRadius: '10px',
        background: 'rgba(75,85,99,0.12)',
        border: `1px solid ${T.border}`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        marginBottom: '16px',
      }}>
        <Icon style={{ width: '22px', height: '22px', color: T.textMuted }} />
      </div>
      <h3 style={{ fontSize: '16px', fontWeight: 500, color: T.textPrimary, marginBottom: '6px' }}>{title}</h3>
      <p style={{ fontSize: '14px', color: T.textMuted, maxWidth: '360px', lineHeight: '1.6', marginBottom: action ? '20px' : 0 }}>{description}</p>
      {action && (
        <Button onClick={onAction} icon={Plus} size="sm">
          {actionLabel}
        </Button>
      )}
    </motion.div>
  );
}

export function NoResults({ query }) {
  return (
    <EmptyState
      icon={Search}
      title="No results found"
      description={`We couldn't find anything for "${query}". Try a different search or filter.`}
    />
  );
}

export function NoBookings() {
  return (
    <EmptyState
      icon={Calendar}
      title="No bookings yet"
      description="You haven't made any bookings yet. Browse providers to get started."
      action
      actionLabel="Browse Providers"
      onAction={() => (window.location.href = '/providers')}
    />
  );
}

export function ErrorState({ title = 'Something went wrong', message, onRetry }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '64px 16px', textAlign: 'center' }}
    >
      <div style={{
        width: '48px', height: '48px',
        borderRadius: '10px',
        background: T.dangerDim,
        border: `1px solid rgba(248,113,113,0.3)`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        marginBottom: '16px',
      }}>
        <AlertCircle style={{ width: '22px', height: '22px', color: T.danger }} />
      </div>
      <h3 style={{ fontSize: '16px', fontWeight: 500, color: T.textPrimary, marginBottom: '6px' }}>{title}</h3>
      <p style={{ fontSize: '14px', color: T.textMuted, maxWidth: '360px', lineHeight: '1.6', marginBottom: onRetry ? '20px' : 0 }}>{message}</p>
      {onRetry && <Button variant="secondary" onClick={onRetry} size="sm">Try Again</Button>}
    </motion.div>
  );
}

export function LoadingState({ message = 'Loading…' }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '64px 16px' }}>
      <div style={{
        width: '32px', height: '32px',
        border: `2px solid ${T.border}`,
        borderTopColor: T.accent,
        borderRadius: '50%',
        animation: 'spin 0.8s linear infinite',
        marginBottom: '14px',
      }} />
      <p style={{ fontSize: '14px', color: T.textMuted }}>{message}</p>
    </div>
  );
}
