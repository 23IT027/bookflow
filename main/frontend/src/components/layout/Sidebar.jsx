import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  CalendarDays,
  Clock,
  CalendarCheck2,
  User,
  Users,
  Building2,
  Package,
} from 'lucide-react';
import { useAuthStore } from '../../auth/authStore';

// ── Palette ──────────────────────────────────────────────────────
const C = {
  bg:           '#0d0d10',
  card:         '#141418',
  border:       '#2a2a35',
  primary:      '#e8e8f0',
  muted:        '#6b6b80',
  blue:         '#106EBE',
  blueBg:       'rgba(16,110,190,0.13)',
  mint:         '#0FFCBE',
  mintBg:       'rgba(15,252,190,0.08)',
  // purple kept only for non-nav accents if needed
  accent:       '#7c5cbf',
  accentBorder: 'rgba(124,92,191,0.4)',
};

const organiserLinks = [
  { name: 'Dashboard',    href: '/organiser',          icon: LayoutDashboard },
  { name: 'My Providers', href: '/organiser/providers', icon: Building2 },
  { name: 'Profile',      href: '/organiser/profile',  icon: User },
];

const providerLinks = [
  { name: 'Dashboard',    href: '/provider',                   icon: LayoutDashboard },
  { name: 'Services',     href: '/provider/appointment-types', icon: CalendarDays },
  { name: 'Availability', href: '/provider/availability',      icon: Clock },
  { name: 'Bookings',     href: '/provider/bookings',          icon: CalendarCheck2 },
  { name: 'Profile',      href: '/provider/profile',           icon: User },
];

const adminLinks = [
  { name: 'Dashboard', href: '/admin',           icon: LayoutDashboard },
  { name: 'Users',     href: '/admin/users',     icon: Users },
  { name: 'Providers', href: '/admin/providers', icon: Building2 },
  { name: 'Services',  href: '/admin/services',  icon: Package },
  { name: 'Bookings',  href: '/admin/bookings',  icon: CalendarCheck2 },
  { name: 'Profile',   href: '/admin/profile',   icon: User },
];

function Avatar({ name, size = 30 }) {
  const initials = (name || 'U')
    .split(' ')
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
  return (
    <div style={{
      width: size, height: size, borderRadius: '50%',
      background: C.accentBg, border: `1px solid ${C.accentBorder}`,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: size * 0.38, fontWeight: 600, color: C.accent,
      flexShrink: 0, letterSpacing: '0.03em',
    }}>
      {initials}
    </div>
  );
}

export function Sidebar({ type = 'organiser' }) {
  const location = useLocation();
  const { user } = useAuthStore();

  const links =
    type === 'admin'    ? adminLinks :
    type === 'provider' ? providerLinks :
    organiserLinks;

  const roleLabel = user?.role?.toUpperCase() || 'USER';

  return (
    <aside style={{
      width: '220px',
      minHeight: 'calc(100vh - 56px)',
      background: C.bg,
      borderRight: `1px solid ${C.border}`,
      display: 'flex',
      flexDirection: 'column',
      flexShrink: 0,
    }}>

      {/* ── Nav ───────────────────────────────────────────────── */}
      <nav style={{ padding: '10px 10px', flex: 1 }}>
        {links.map((link) => {
          const isActive =
            link.href === '/provider'   ? location.pathname === '/provider' :
            link.href === '/organiser'  ? location.pathname === '/organiser' :
            link.href === '/admin'      ? location.pathname === '/admin' :
            location.pathname.startsWith(link.href);

          const Icon = link.icon;
              return (
            <Link
              key={link.href}
              to={link.href}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '9px',
                height: '36px',
                padding: '0 10px',
                borderRadius: '7px',
                marginBottom: '1px',
                textDecoration: 'none',
                fontSize: '13.5px',
                fontWeight: isActive ? 500 : 400,
                color: isActive ? C.mint : C.muted,
                background: isActive ? 'linear-gradient(90deg, rgba(16,110,190,0.13), transparent)' : 'transparent',
                borderLeft: isActive ? '3px solid #0FFCBE' : '3px solid transparent',
                paddingLeft: isActive ? '8px' : '10px',
                transition: 'all 0.15s ease',
              }}
              onMouseEnter={(e) => {
                if (!isActive) {
                  e.currentTarget.style.background = 'rgba(255,255,255,0.04)';
                  e.currentTarget.style.color = C.primary;
                }
              }}
              onMouseLeave={(e) => {
                if (!isActive) {
                  e.currentTarget.style.background = 'transparent';
                  e.currentTarget.style.color = C.muted;
                }
              }}
            >
              <Icon style={{
                width: '15px', height: '15px', flexShrink: 0,
                color: isActive ? C.mint : 'currentColor',
                opacity: isActive ? 1 : 0.6,
              }} />
              {link.name}
            </Link>
          );
        })}
      </nav>

    </aside>
  );
}
