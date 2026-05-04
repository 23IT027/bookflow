import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { IconButton } from './Button';

const T = {
  card:   '#1E1E24',
  border: '#2A2A32',
  textPrimary:   '#E2E8F0',
  textSecondary: '#94A3B8',
  accent: '#A78BFA',
  danger: '#F87171',
};

const sizeMap = {
  sm: '448px',
  md: '560px',
  lg: '720px',
  xl: '960px',
  full: '1200px',
};

export function Modal({ isOpen, onClose, title, children, size = 'md' }) {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            style={{
              position: 'fixed', inset: 0,
              background: 'rgba(0,0,0,0.7)',
              zIndex: 100,
            }}
            onClick={onClose}
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.15 }}
            style={{
              position: 'fixed', inset: 0,
              zIndex: 101,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '16px',
            }}
          >
            <div
              style={{
                width: '100%',
                maxWidth: sizeMap[size],
                background: T.card,
                border: `1px solid ${T.border}`,
                borderRadius: '12px',
                maxHeight: '90vh',
                display: 'flex',
                flexDirection: 'column',
                overflow: 'hidden',
              }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '16px 20px',
                borderBottom: `1px solid ${T.border}`,
                flexShrink: 0,
              }}>
                <h2 style={{ fontSize: '16px', fontWeight: 600, color: T.textPrimary }}>{title}</h2>
                <IconButton icon={X} onClick={onClose} size="sm" />
              </div>

              {/* Content */}
              <div style={{ padding: '20px', overflowY: 'auto', flex: 1 }}>
                {children}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

export function ConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  variant = 'danger',
  isLoading = false,
}) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} size="sm">
      <p style={{ color: T.textSecondary, fontSize: '14px', marginBottom: '20px', lineHeight: '1.6' }}>
        {message}
      </p>
      <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
        <button
          onClick={onClose}
          style={{
            padding: '8px 16px', borderRadius: '8px', fontSize: '14px', fontWeight: 500,
            background: 'transparent', border: `1px solid ${T.border}`, color: T.textPrimary,
            cursor: 'pointer', transition: 'background 0.15s',
          }}
          onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(42,42,50,0.6)'; }}
          onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
        >
          {cancelText}
        </button>
        <button
          onClick={() => { onConfirm(); onClose(); }}
          disabled={isLoading}
          style={{
            padding: '8px 16px', borderRadius: '8px', fontSize: '14px', fontWeight: 500,
            background: variant === 'danger' ? 'rgba(248,113,113,0.1)' : 'rgba(167,139,250,0.15)',
            border: `1px solid ${variant === 'danger' ? 'rgba(248,113,113,0.3)' : 'rgba(167,139,250,0.3)'}`,
            color: variant === 'danger' ? T.danger : T.accent,
            cursor: 'pointer', opacity: isLoading ? 0.6 : 1,
          }}
        >
          {isLoading ? 'Processing…' : confirmText}
        </button>
      </div>
    </Modal>
  );
}
