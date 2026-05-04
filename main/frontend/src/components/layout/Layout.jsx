import { Outlet } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Navbar } from './Navbar';
import { Sidebar } from './Sidebar';
import { useAuthStore } from '../../auth/authStore';
import { EmailVerificationBanner } from '../ui/EmailVerificationBanner';

const pageTransition = {
  initial: { opacity: 0, y: 6 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.15 },
};

export function MainLayout() {
  return (
    <div style={{ minHeight: '100vh', background: '#0d0d10' }}>
      <Navbar />
      <EmailVerificationBanner />
      <main style={{ paddingTop: '56px' }}>
        <motion.div {...pageTransition}>
          <Outlet />
        </motion.div>
      </main>
    </div>
  );
}

export function DashboardLayout() {
  const { user } = useAuthStore();
  const role = user?.role?.toUpperCase();
  const type =
    role === 'ADMIN'    ? 'admin' :
    role === 'PROVIDER' ? 'provider' :
    'organiser';

  return (
    <div style={{ minHeight: '100vh', background: '#0d0d10' }}>
      <Navbar />
      <EmailVerificationBanner />
      <div style={{ display: 'flex', paddingTop: '56px' }}>
        <Sidebar type={type} />
        <main style={{ flex: 1, padding: '24px 28px', minWidth: 0, background: '#0d0d10' }}>
          <motion.div {...pageTransition}>
            <Outlet />
          </motion.div>
        </main>
      </div>
    </div>
  );
}

export function AuthLayout() {
  return (
    <div style={{ minHeight: '100vh', background: '#0D0D0F', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px' }}>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.15 }}
        style={{ width: '100%', maxWidth: '440px' }}
      >
        <Outlet />
      </motion.div>
    </div>
  );
}

export function PageHeader({ title, subtitle, description, action }) {
  return (
    <div style={{
      display: 'flex',
      alignItems: 'flex-start',
      justifyContent: 'space-between',
      gap: '16px',
      marginBottom: '24px',
    }}>
      <div>
        <h1 style={{ fontSize: '24px', fontWeight: 600, color: '#E2E8F0', lineHeight: 1.2 }}>{title}</h1>
        {(subtitle || description) && (
          <p style={{ fontSize: '14px', color: '#4B5563', marginTop: '4px' }}>{subtitle || description}</p>
        )}
      </div>
      {action && <div style={{ flexShrink: 0 }}>{action}</div>}
    </div>
  );
}
