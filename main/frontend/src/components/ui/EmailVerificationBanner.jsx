import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, X, Loader2, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../auth/authStore';
import { authAPI } from '../../api';
import toast from 'react-hot-toast';

export function EmailVerificationBanner() {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [isLoading, setIsLoading] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);

  // Don't show if user is verified or banner is dismissed
  if (!user || user.isEmailVerified || isDismissed) {
    return null;
  }

  const handleSendOTP = async () => {
    setIsLoading(true);
    try {
      await authAPI.sendOTP(user.email);
      toast.success('Verification code sent to your email');
      navigate('/verify-otp', { 
        state: { 
          email: user.email, 
          fromSignup: false 
        } 
      });
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to send verification code';
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        transition={{ duration: 0.15 }}
        style={{
          background: 'rgba(251,191,36,0.06)',
          borderBottom: '1px solid rgba(251,191,36,0.25)',
          padding: '10px 20px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '16px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Mail style={{ width: '15px', height: '15px', color: '#FBBF24' }} />
          <span style={{ fontSize: '13px', fontWeight: 500, color: '#E2E8F0' }}>
            Please verify your email address to access all features.
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
          <button
            onClick={handleSendOTP}
            disabled={isLoading}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: '6px',
              padding: '5px 12px',
              background: 'rgba(251,191,36,0.12)',
              border: '1px solid rgba(251,191,36,0.3)',
              color: '#FBBF24',
              borderRadius: '8px',
              fontSize: '13px', fontWeight: 500,
              cursor: 'pointer',
              opacity: isLoading ? 0.6 : 1,
            }}
          >
            {isLoading ? (
              <><Loader2 style={{ width: '13px', height: '13px', animation: 'spin 1s linear infinite' }} /> Sending…</>
            ) : (
              <>Verify Now <ArrowRight style={{ width: '13px', height: '13px' }} /></>
            )}
          </button>

          <button
            onClick={() => setIsDismissed(true)}
            style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#4B5563', padding: '4px' }}
          >
            <X style={{ width: '15px', height: '15px' }} />
          </button>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}

export default EmailVerificationBanner;
