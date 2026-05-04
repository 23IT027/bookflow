import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, User, LogOut, ChevronDown, Menu, X } from 'lucide-react';
import { useAuthStore } from '../../auth/authStore';

// ── Design tokens ──────────────────────────────────────────────
const T = {
  surface:  '#141417',
  card:     '#1E1E24',
  border:   '#2A2A32',
  accent:   '#A78BFA',
  textPrimary:   '#E2E8F0',
  textSecondary: '#94A3B8',
  textMuted:     '#4B5563',
  danger:   '#F87171',
};

export function Navbar() {
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const { user, isAuthenticated, logout } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    setIsProfileOpen(false);
    navigate('/');
  };

  const navLinks = isAuthenticated ? [
    { name: 'Browse Providers', href: '/providers',    roles: ['CUSTOMER'] },
    { name: 'My Bookings',      href: '/my-bookings',  roles: ['CUSTOMER'] },
    { name: 'Organiser',        href: '/organiser',    roles: ['ORGANISER'] },
    { name: 'Provider',         href: '/provider',     roles: ['PROVIDER'] },
    { name: 'Admin',            href: '/admin',        roles: ['ADMIN'] },
  ].filter(l => !l.roles || l.roles.includes(user?.role)) : [];

  const profileHref =
    user?.role?.toUpperCase() === 'ADMIN'     ? '/admin/profile' :
    user?.role?.toUpperCase() === 'ORGANISER' ? '/organiser/profile' :
    user?.role?.toUpperCase() === 'PROVIDER'  ? '/provider/profile' :
    '/profile';

  return (
    <nav style={{
      position: 'fixed', top: 0, left: 0, right: 0, zIndex: 50,
      height: '56px',
      background: T.surface,
      borderBottom: `1px solid ${T.border}`,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 20px',
    }}>
      {/* Logo */}
      <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '10px', textDecoration: 'none' }}>
        <div style={{
          width: '28px', height: '28px',
          background: T.accent,
          borderRadius: '7px',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <Calendar style={{ width: '14px', height: '14px', color: '#0D0D0F' }} />
        </div>
        <span style={{ fontSize: '15px', fontWeight: 600, color: T.textPrimary }}>BookFlow</span>
      </Link>

      {/* Center nav — public links */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '2px' }}>
        {navLinks.map((link) => {
          const isActive = location.pathname.startsWith(link.href);
          return (
            <Link
              key={link.href}
              to={link.href}
              style={{
                padding: '6px 14px',
                borderRadius: '8px',
                fontSize: '14px',
                fontWeight: 500,
                textDecoration: 'none',
                color: isActive ? T.textPrimary : T.textSecondary,
                background: isActive ? T.card : 'transparent',
                transition: 'all 0.15s',
              }}
              onMouseEnter={(e) => { if (!isActive) e.currentTarget.style.color = T.textPrimary; }}
              onMouseLeave={(e) => { if (!isActive) e.currentTarget.style.color = T.textSecondary; }}
            >
              {link.name}
            </Link>
          );
        })}
      </div>

      {/* Right side */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        {isAuthenticated ? (
          <>
            {/* Role pill */}
            <span style={{
              padding: '3px 10px',
              borderRadius: '99px',
              fontSize: '11px',
              fontWeight: 500,
              background: T.card,
              border: `1px solid ${T.border}`,
              color: T.textMuted,
            }}>
              {user?.role}
            </span>

            {/* Avatar + dropdown */}
            <div style={{ position: 'relative' }}>
              <button
                onClick={() => setIsProfileOpen(!isProfileOpen)}
                style={{
                  display: 'flex', alignItems: 'center', gap: '8px',
                  padding: '5px',
                  borderRadius: '8px',
                  background: 'transparent',
                  border: 'none',
                  cursor: 'pointer',
                  transition: 'background 0.15s',
                }}
                onMouseEnter={(e) => { e.currentTarget.style.background = T.card; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
              >
                <div style={{
                  width: '30px', height: '30px',
                  borderRadius: '50%',
                  background: T.border,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '12px', fontWeight: 600, color: T.textPrimary,
                }}>
                  {user?.name?.charAt(0).toUpperCase()}
                </div>
                <div style={{ textAlign: 'left', display: 'block' }}>
                  <p style={{ fontSize: '13px', fontWeight: 500, color: T.textPrimary, lineHeight: 1.2 }}>{user?.name}</p>
                </div>
                <ChevronDown style={{ width: '14px', height: '14px', color: T.textMuted }} />
              </button>

              <AnimatePresence>
                {isProfileOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 6 }}
                    transition={{ duration: 0.12 }}
                    style={{
                      position: 'absolute', right: 0, top: 'calc(100% + 6px)',
                      width: '220px',
                      background: T.card,
                      border: `1px solid ${T.border}`,
                      borderRadius: '10px',
                      overflow: 'hidden',
                      zIndex: 200,
                    }}
                  >
                    {/* User info */}
                    <div style={{ padding: '12px 14px', borderBottom: `1px solid ${T.border}` }}>
                      <p style={{ fontSize: '13px', fontWeight: 600, color: T.textPrimary }}>{user?.name}</p>
                      <p style={{ fontSize: '12px', color: T.textMuted, marginTop: '1px' }}>{user?.email}</p>
                    </div>

                    {/* Links */}
                    <div style={{ padding: '6px' }}>
                      <Link
                        to={profileHref}
                        onClick={() => setIsProfileOpen(false)}
                        style={{
                          display: 'flex', alignItems: 'center', gap: '8px',
                          padding: '8px 10px', borderRadius: '6px',
                          fontSize: '13px', color: T.textSecondary, textDecoration: 'none',
                          transition: 'all 0.12s',
                        }}
                        onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(42,42,50,0.6)'; e.currentTarget.style.color = T.textPrimary; }}
                        onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = T.textSecondary; }}
                      >
                        <User style={{ width: '14px', height: '14px' }} />
                        Profile
                      </Link>
                      <button
                        onClick={handleLogout}
                        style={{
                          display: 'flex', alignItems: 'center', gap: '8px',
                          padding: '8px 10px', borderRadius: '6px', width: '100%',
                          fontSize: '13px', color: T.danger, background: 'transparent',
                          border: 'none', cursor: 'pointer', transition: 'background 0.12s',
                        }}
                        onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(248,113,113,0.08)'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
                      >
                        <LogOut style={{ width: '14px', height: '14px' }} />
                        Sign out
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </>
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Link
              to="/login"
              style={{ padding: '7px 14px', fontSize: '14px', fontWeight: 500, color: T.textSecondary, textDecoration: 'none' }}
            >
              Log in
            </Link>
            <Link
              to="/signup"
              style={{
                padding: '7px 14px', fontSize: '14px', fontWeight: 500,
                background: T.accent, color: '#0D0D0F',
                borderRadius: '8px', textDecoration: 'none',
                transition: 'opacity 0.15s',
              }}
              onMouseEnter={(e) => { e.currentTarget.style.opacity = '0.88'; }}
              onMouseLeave={(e) => { e.currentTarget.style.opacity = '1'; }}
            >
              Get Started
            </Link>
          </div>
        )}

        {/* Mobile menu button */}
        <button
          onClick={() => setIsMobileOpen(!isMobileOpen)}
          style={{
            display: 'none', // shown via media query via className
            padding: '6px',
            background: 'transparent',
            border: 'none',
            cursor: 'pointer',
            color: T.textSecondary,
          }}
          className="md:hidden"
        >
          {isMobileOpen ? <X style={{ width: '20px', height: '20px' }} /> : <Menu style={{ width: '20px', height: '20px' }} />}
        </button>
      </div>
    </nav>
  );
}
