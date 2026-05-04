import { forwardRef } from 'react';
import { classNames } from '../../utils/helpers';

// ── Design tokens ──────────────────────────────────────────────
const T = {
  surface:   '#141417',
  card:      '#1E1E24',
  border:    '#2A2A32',
  accent:    '#A78BFA',
  accentDim: 'rgba(124,58,237,0.12)',
  textPrimary:   '#E2E8F0',
  textSecondary: '#94A3B8',
  textMuted:     '#4B5563',
  danger:    '#F87171',
  dangerDim: 'rgba(248,113,113,0.08)',
};

export const Input = forwardRef(({
  label,
  error,
  icon: Icon,
  className = '',
  containerClassName = '',
  ...props
}, ref) => {
  return (
    <div className={containerClassName}>
      {label && (
        <label style={{ color: T.textSecondary }} className="block text-sm font-medium mb-1.5">
          {label}
        </label>
      )}
      <div className="relative">
        {Icon && (
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Icon style={{ color: T.textMuted }} className="w-4 h-4" />
          </div>
        )}
        <input
          ref={ref}
          style={{
            background: T.surface,
            border: `1px solid ${error ? T.danger : T.border}`,
            color: T.textPrimary,
            borderRadius: '8px',
            padding: Icon ? '10px 14px 10px 36px' : '10px 14px',
            fontSize: '14px',
            width: '100%',
            outline: 'none',
            transition: 'border-color 0.15s',
          }}
          onFocus={(e) => {
            e.target.style.borderColor = error ? T.danger : T.accent;
          }}
          onBlur={(e) => {
            e.target.style.borderColor = error ? T.danger : T.border;
          }}
          className={className}
          {...props}
        />
      </div>
      {error && (
        <p style={{ color: T.danger }} className="mt-1 text-xs">{error}</p>
      )}
    </div>
  );
});
Input.displayName = 'Input';

export const TextArea = forwardRef(({
  label,
  error,
  className = '',
  containerClassName = '',
  rows = 4,
  ...props
}, ref) => {
  return (
    <div className={containerClassName}>
      {label && (
        <label style={{ color: T.textSecondary }} className="block text-sm font-medium mb-1.5">
          {label}
        </label>
      )}
      <textarea
        ref={ref}
        rows={rows}
        style={{
          background: T.surface,
          border: `1px solid ${error ? T.danger : T.border}`,
          color: T.textPrimary,
          borderRadius: '8px',
          padding: '10px 14px',
          fontSize: '14px',
          width: '100%',
          outline: 'none',
          resize: 'none',
          transition: 'border-color 0.15s',
        }}
        onFocus={(e) => { e.target.style.borderColor = T.accent; }}
        onBlur={(e) => { e.target.style.borderColor = error ? T.danger : T.border; }}
        className={className}
        {...props}
      />
      {error && (
        <p style={{ color: T.danger }} className="mt-1 text-xs">{error}</p>
      )}
    </div>
  );
});
TextArea.displayName = 'TextArea';

export const Select = forwardRef(({
  label,
  error,
  options = [],
  placeholder,
  className = '',
  containerClassName = '',
  ...props
}, ref) => {
  return (
    <div className={containerClassName}>
      {label && (
        <label style={{ color: T.textSecondary }} className="block text-sm font-medium mb-1.5">
          {label}
        </label>
      )}
      <select
        ref={ref}
        style={{
          background: T.surface,
          border: `1px solid ${error ? T.danger : T.border}`,
          color: T.textPrimary,
          borderRadius: '8px',
          padding: '10px 14px',
          fontSize: '14px',
          width: '100%',
          outline: 'none',
          appearance: 'none',
          cursor: 'pointer',
          transition: 'border-color 0.15s',
        }}
        onFocus={(e) => { e.target.style.borderColor = T.accent; }}
        onBlur={(e) => { e.target.style.borderColor = error ? T.danger : T.border; }}
        className={className}
        {...props}
      >
        {placeholder && (
          <option value="" style={{ background: T.card }}>{placeholder}</option>
        )}
        {options.map((option) => (
          <option
            key={option.value}
            value={option.value}
            style={{ background: T.card, color: T.textPrimary }}
          >
            {option.label}
          </option>
        ))}
      </select>
      {error && (
        <p style={{ color: T.danger }} className="mt-1 text-xs">{error}</p>
      )}
    </div>
  );
});
Select.displayName = 'Select';

export function Checkbox({ label, checked, onChange, className = '' }) {
  return (
    <label className={classNames('flex items-center gap-3 cursor-pointer select-none', className)}>
      <div className="relative w-4 h-4 flex-shrink-0">
        <input
          type="checkbox"
          checked={checked}
          onChange={onChange}
          className="sr-only"
        />
        <div
          style={{
            width: '16px', height: '16px',
            border: `1px solid ${checked ? T.accent : T.border}`,
            background: checked ? T.accentDim : T.surface,
            borderRadius: '4px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'all 0.15s',
          }}
        >
          {checked && (
            <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
              <path d="M1.5 5L3.8 7.5L8.5 2.5" stroke={T.accent} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          )}
        </div>
      </div>
      <span style={{ color: T.textSecondary, fontSize: '14px' }}>{label}</span>
    </label>
  );
}
