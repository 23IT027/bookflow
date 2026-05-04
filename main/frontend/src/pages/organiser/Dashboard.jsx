import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { format, isToday, startOfWeek, addDays } from 'date-fns';
import { bookingAPI, providerAPI, appointmentTypeAPI } from '../../api';
import { PageHeader } from '../../components/layout/Layout';
import { formatCurrency } from '../../utils/helpers';
import { useAuthStore } from '../../auth/authStore';

// ── Palette ──────────────────────────────────────────────────
const C = {
  bg:        '#0d0d10',
  card:      '#141418',
  border:    '#2a2a35',
  primary:   '#e8e8f0',
  secondary: '#9898b0',
  muted:     '#6b6b80',
  // New blue+mint palette
  blue:      '#106EBE',
  blueBg:    'rgba(16,110,190,0.13)',
  mint:      '#0FFCBE',
  mintBg:    'rgba(15,252,190,0.1)',
  // Status
  confirmed: '#0FFCBE',
  cancelled: '#e05c7a',
  pending:   '#f59e0b',
  // Chart active bar
  chart:     '#106EBE',
};

// ── Helpers ───────────────────────────────────────────────────────
function statusStyle(status) {
  const s = (status || '').toUpperCase();
  if (s === 'CONFIRMED' || s === 'COMPLETED')
    return { bg: 'rgba(15,252,190,0.1)', border: 'rgba(15,252,190,0.3)', color: C.mint };
  if (s === 'CANCELLED')
    return { bg: 'rgba(224,92,122,0.12)', border: 'rgba(224,92,122,0.35)', color: C.cancelled };
  if (s === 'PENDING')
    return { bg: 'rgba(245,158,11,0.12)', border: 'rgba(245,158,11,0.35)', color: C.pending };
  return { bg: 'rgba(107,107,128,0.12)', border: 'rgba(107,107,128,0.35)', color: C.muted };
}

function StatusPill({ status }) {
  const st = statusStyle(status);
  const label = (status || 'Unknown').charAt(0) + (status || '').slice(1).toLowerCase();
  return (
    <span style={{
      display: 'inline-block',
      padding: '2px 9px',
      borderRadius: '99px',
      fontSize: '11px',
      fontWeight: 500,
      background: st.bg,
      border: `1px solid ${st.border}`,
      color: st.color,
      letterSpacing: '0.02em',
    }}>
      {label}
    </span>
  );
}

function Divider() {
  return <div style={{ height: '1px', background: C.border, margin: '0 -1px' }} />;
}

// ── StatCard ─────────────────────────────────────────────────────
function StatCard({ label, value, dotColor, subLabel }) {
  return (
    <div style={{
      background: C.card,
      border: `1px solid ${C.border}`,
      borderRadius: '10px',
      padding: '18px 20px 16px',
    }}>
      <p style={{ fontSize: '10px', fontWeight: 600, color: C.muted, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '10px' }}>
        {label}
      </p>
      <p style={{ fontSize: '28px', fontWeight: 700, color: C.primary, lineHeight: 1, marginBottom: '10px' }}>
        {value}
      </p>
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
        <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: dotColor || C.muted, flexShrink: 0 }} />
        <span style={{ fontSize: '11px', color: C.muted }}>{subLabel}</span>
      </div>
    </div>
  );
}

// ── Weekly Bar Chart ─────────────────────────────────────────────
function WeeklyChart({ bookings }) {
  const today = new Date();
  const monday = startOfWeek(today, { weekStartsOn: 1 });
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  const weekData = days.map((day, idx) => {
    const dayStart = addDays(monday, idx);
    dayStart.setHours(0, 0, 0, 0);
    const dayEnd = addDays(monday, idx);
    dayEnd.setHours(23, 59, 59, 999);

    const count = bookings.filter((b) => {
      const d = new Date(b.startTime || b.createdAt);
      return d >= dayStart && d <= dayEnd;
    }).length;

    const isTodayDay = isToday(dayStart);
    return { day, count, isTodayDay };
  });

  const max = Math.max(...weekData.map((d) => d.count), 1);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
      {weekData.map(({ day, count, isTodayDay }) => (
        <div key={day} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          {/* Day label */}
          <span style={{
            width: '26px', fontSize: '11px', fontWeight: isTodayDay ? 600 : 400,
            color: isTodayDay ? C.primary : C.muted,
            flexShrink: 0, textAlign: 'right',
          }}>
            {day}
          </span>

          {/* Bar track */}
          <div style={{ flex: 1, height: '6px', borderRadius: '99px', background: 'rgba(255,255,255,0.05)', overflow: 'hidden' }}>
            <div style={{
              height: '100%',
              width: `${(count / max) * 100}%`,
              borderRadius: '99px',
              background: isTodayDay
                ? 'linear-gradient(90deg, #106EBE, #0FFCBE)'
                : 'rgba(16,110,190,0.35)',
              transition: 'width 0.4s ease',
            }} />
          </div>

          {/* Count */}
          <span style={{
            width: '18px', fontSize: '11px', fontWeight: 500,
            color: isTodayDay ? C.primary : C.muted,
            textAlign: 'right', flexShrink: 0,
          }}>
            {count}
          </span>
        </div>
      ))}
    </div>
  );
}

// ── Slot availability row ────────────────────────────────────────
function SlotRow({ booking, isBooked }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: '12px',
      padding: '9px 14px',
      position: 'relative',
      borderRadius: '7px',
      background: isBooked ? 'rgba(124,92,191,0.07)' : 'transparent',
    }}>
      {/* Time */}
      <span style={{ width: '110px', fontSize: '12px', color: isBooked ? C.secondary : C.muted, flexShrink: 0, fontFeatureSettings: '"tnum"' }}>
        {booking.startTime ? format(new Date(booking.startTime), 'h:mm a') : '—'}
        {booking.endTime ? ` – ${format(new Date(booking.endTime), 'h:mm a')}` : ''}
      </span>

      {/* Customer + service */}
      <span style={{ flex: 1, fontSize: '12px', color: isBooked ? C.primary : C.muted, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
        {booking.customerId?.name || booking.guestInfo?.name || 'Guest'}
        <span style={{ color: C.muted }}> · {booking.appointmentTypeId?.title || 'Service'}</span>
      </span>

      {/* Booked/open tag */}
      <span style={{
        fontSize: '11px', fontWeight: 500,
        color: isBooked ? C.accent : C.muted,
        flexShrink: 0,
      }}>
        {isBooked ? 'Booked' : 'Open'}
      </span>
    </div>
  );
}

// ── Skeleton loader ──────────────────────────────────────────────
function Skel({ w = '100%', h = '14px', r = '4px' }) {
  return (
    <div className="skeleton" style={{ width: w, height: h, borderRadius: r }} />
  );
}

// ════════════════════════════════════════════════════════════════
export function OrganiserDashboard() {
  const { user } = useAuthStore();
  const [stats, setStats]             = useState(null);
  const [isLoading, setIsLoading]     = useState(true);
  const [allBookings, setAllBookings] = useState([]);
  const [isUpdatingId, setIsUpdatingId] = useState(null);
  const [providerName, setProviderName] = useState('');
  const [primaryService, setPrimaryService] = useState('');

  const basePath = user?.role?.toUpperCase() === 'PROVIDER' ? '/provider' : '/organiser';

  // ── Fetch ──────────────────────────────────────────────────────
  const fetchDashboardData = async () => {
    setIsLoading(true);
    try {
      let providerId = null;
      let providerData = null;
      try {
        const providerRes = await providerAPI.getByUser();
        providerData = providerRes.data.data?.provider || providerRes.data.provider;
        providerId   = providerData?._id;
        setProviderName(providerData?.name || '');
      } catch (_) { /* no provider yet */ }

      let bookings = [];
      let statsFromApi = null;

      if (providerId) {
        // Stats
        try {
          const statsRes = await providerAPI.getStats(providerId);
          statsFromApi   = statsRes.data.data?.stats || statsRes.data.stats;
        } catch (_) { /* local fallback */ }

        // Appointment types (for primary service label)
        try {
          const aptRes = await appointmentTypeAPI.getByProvider(providerId);
          const types  = aptRes.data.data?.appointmentTypes || aptRes.data.appointmentTypes || [];
          if (types.length > 0) setPrimaryService(types[0].title || '');
        } catch (_) { /* ignore */ }

        // All bookings
        const bookingsRes = await bookingAPI.getProviderBookings(providerId, { limit: 1000 });
        bookings = bookingsRes.data.data?.bookings || bookingsRes.data.bookings || bookingsRes.data || [];
      }

      setAllBookings(Array.isArray(bookings) ? bookings : []);

      // ── Compute stats locally if API didn't return them ──────
      if (statsFromApi) {
        setStats(statsFromApi);
      } else {
        const now = new Date();
        const pending    = bookings.filter((b) => (b.status || '').toUpperCase() === 'PENDING');
        const todayBks   = bookings.filter((b) => {
          const d = new Date(b.startTime || b.createdAt);
          return isToday(d) && (b.status || '').toUpperCase() === 'CONFIRMED';
        });
        const thisMonthBks = bookings.filter((b) => {
          const d = new Date(b.createdAt);
          return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
        });
        const revenue = thisMonthBks.reduce((s, b) => {
          const ok = ['CONFIRMED','COMPLETED','PAID'].includes((b.status || b.paymentStatus || '').toUpperCase());
          return ok ? s + (b.totalAmount || b.appointmentTypeId?.price || 0) : s;
        }, 0);

        setStats({
          todayAppointments: todayBks.length,
          totalBookings:     bookings.length,
          monthlyRevenue:    revenue,
          pendingBookings:   pending.length,
        });
      }
    } catch (err) {
      console.error('Dashboard fetch error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchDashboardData(); }, []);

  // ── Handle approve / reject ────────────────────────────────────
  const handleAction = async (booking, action) => {
    if (!booking?._id) return;
    setIsUpdatingId(booking._id);
    try {
      await bookingAPI.updateStatus(booking._id, action === 'approve' ? 'CONFIRMED' : 'CANCELLED');
      await fetchDashboardData();
    } catch (err) {
      console.error('Status update failed:', err);
    } finally {
      setIsUpdatingId(null);
    }
  };

  // ── Derived data ───────────────────────────────────────────────
  const recentBookings = useMemo(() =>
    [...allBookings]
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 8),
    [allBookings]
  );

  const todayBookings = useMemo(() =>
    allBookings
      .filter((b) => {
        const d = new Date(b.startTime || b.createdAt);
        return isToday(d) && (b.status || '').toUpperCase() !== 'CANCELLED';
      })
      .sort((a, b) => new Date(a.startTime) - new Date(b.startTime)),
    [allBookings]
  );

  const firstName = user?.name?.split(' ')[0] || 'there';
  const today = format(new Date(), 'EEEE, MMMM d');

  // ── Card base style ────────────────────────────────────────────
  const card = {
    background: C.card,
    border:     `1px solid ${C.border}`,
    borderRadius: '10px',
    overflow: 'hidden',
  };

  const cardHead = {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    padding: '14px 16px',
    borderBottom: `1px solid ${C.border}`,
  };

  // ══════════════════════════════════════════════════════════════
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

      {/* ── Page header ──────────────────────────────────────── */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <div>
          <h1 style={{ fontSize: '20px', fontWeight: 700, color: C.primary, margin: 0, letterSpacing: '-0.01em' }}>
            Welcome back, {firstName}
          </h1>
          <p style={{ fontSize: '12px', color: C.muted, margin: '4px 0 0' }}>
            {today}
          </p>
        </div>

        {/* Active service pill */}
        {primaryService && (
          <div style={{
            display: 'flex', alignItems: 'center', gap: '6px',
            padding: '6px 12px',
            borderRadius: '99px',
            background: C.blueBg,
            border: `1px solid rgba(16,110,190,0.3)`,
          }}>
            <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: C.mint }} />
            <span style={{ fontSize: '12px', fontWeight: 500, color: C.primary }}>
              {primaryService}
            </span>
            <span style={{ fontSize: '11px', color: C.blue }}>· Active</span>
          </div>
        )}
      </div>

      {/* ── Stats row ────────────────────────────────────────── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '12px' }}>
        {isLoading ? (
          [...Array(4)].map((_, i) => (
            <div key={i} style={{ ...card, padding: '18px 20px' }}>
              <Skel w="70%" h="10px" r="3px" />
              <div style={{ margin: '12px 0 10px' }}><Skel w="45%" h="28px" r="4px" /></div>
              <Skel w="55%" h="10px" r="3px" />
            </div>
          ))
        ) : (
          <>
            <StatCard
              label="Today's Bookings"
              value={stats?.todayAppointments ?? 0}
              dotColor={C.confirmed}
              subLabel="Confirmed today"
            />
            <StatCard
              label="Total Bookings"
              value={stats?.totalBookings ?? 0}
              dotColor={C.chart}
              subLabel="All time"
            />
            <StatCard
              label="Monthly Revenue"
              value={formatCurrency(stats?.monthlyRevenue ?? 0)}
              dotColor={C.accent}
              subLabel="This month"
            />
            <StatCard
              label="Pending Approval"
              value={stats?.pendingBookings ?? 0}
              dotColor={stats?.pendingBookings > 0 ? C.pending : C.muted}
              subLabel={stats?.pendingBookings > 0 ? 'Needs action' : 'All clear'}
            />
          </>
        )}
      </div>

      {/* ── Two-column: Recent bookings + Weekly chart ─────── */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: '14px' }}>

        {/* Recent Bookings */}
        <div style={card}>
          <div style={cardHead}>
            <span style={{ fontSize: '13px', fontWeight: 600, color: C.primary }}>Recent bookings</span>
            <Link
              to={`${basePath}/bookings`}
              style={{ fontSize: '12px', color: C.accent, textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '3px' }}
            >
              View all →
            </Link>
          </div>

          {/* List */}
          <div>
            {isLoading ? (
              [...Array(5)].map((_, i) => (
                <div key={i} style={{ padding: '12px 16px', borderBottom: i < 4 ? `1px solid ${C.border}` : 'none' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                    <Skel w="140px" h="12px" />
                    <Skel w="60px" h="18px" r="99px" />
                  </div>
                  <Skel w="110px" h="10px" />
                </div>
              ))
            ) : recentBookings.length === 0 ? (
              <div style={{ padding: '32px 16px', textAlign: 'center', color: C.muted, fontSize: '13px' }}>
                No bookings yet
              </div>
            ) : (
              recentBookings.map((b, idx) => (
                <div key={b._id}>
                  <div style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    padding: '10px 16px', gap: '10px',
                    transition: 'background 0.12s',
                  }}
                    onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.025)'; }}
                    onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
                  >
                    <div style={{ minWidth: 0 }}>
                      <p style={{ margin: 0, fontSize: '13px', fontWeight: 500, color: C.primary, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {b.customerId?.name || b.guestInfo?.name || 'Guest'}
                        <span style={{ color: C.muted, fontWeight: 400 }}> · {b.appointmentTypeId?.title || 'Service'}</span>
                      </p>
                      <p style={{ margin: '3px 0 0', fontSize: '11px', color: C.muted, fontFeatureSettings: '"tnum"' }}>
                        {b.startTime ? format(new Date(b.startTime), 'MMM d · h:mm a') : format(new Date(b.createdAt), 'MMM d')}
                        {b.endTime ? ` – ${format(new Date(b.endTime), 'h:mm a')}` : ''}
                      </p>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
                      {/* Inline approve/reject for PENDING */}
                      {(b.status || '').toUpperCase() === 'PENDING' ? (
                        <>
                          <button
                            onClick={() => handleAction(b, 'approve')}
                            disabled={isUpdatingId === b._id}
                            style={{ padding: '3px 8px', borderRadius: '5px', fontSize: '11px', fontWeight: 500, background: 'rgba(46,204,113,0.1)', border: '1px solid rgba(46,204,113,0.3)', color: C.confirmed, cursor: 'pointer', opacity: isUpdatingId === b._id ? 0.5 : 1 }}
                          >
                            ✓
                          </button>
                          <button
                            onClick={() => handleAction(b, 'reject')}
                            disabled={isUpdatingId === b._id}
                            style={{ padding: '3px 8px', borderRadius: '5px', fontSize: '11px', fontWeight: 500, background: 'rgba(224,92,122,0.1)', border: '1px solid rgba(224,92,122,0.3)', color: C.cancelled, cursor: 'pointer', opacity: isUpdatingId === b._id ? 0.5 : 1 }}
                          >
                            ✕
                          </button>
                        </>
                      ) : (
                        <StatusPill status={b.status} />
                      )}
                    </div>
                  </div>
                  {idx < recentBookings.length - 1 && <Divider />}
                </div>
              ))
            )}
          </div>
        </div>

        {/* Bookings this week */}
        <div style={card}>
          <div style={cardHead}>
            <span style={{ fontSize: '13px', fontWeight: 600, color: C.primary }}>Bookings this week</span>
            <span style={{ fontSize: '11px', color: C.muted }}>
              {format(startOfWeek(new Date(), { weekStartsOn: 1 }), 'MMM d')}
              {' – '}
              {format(addDays(startOfWeek(new Date(), { weekStartsOn: 1 }), 6), 'MMM d')}
            </span>
          </div>

          <div style={{ padding: '18px 16px' }}>
            {isLoading ? (
              [...Array(7)].map((_, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                  <Skel w="26px" h="11px" />
                  <Skel h="6px" r="99px" />
                  <Skel w="18px" h="11px" />
                </div>
              ))
            ) : (
              <WeeklyChart bookings={allBookings} />
            )}
          </div>

          {/* Summary row */}
          {!isLoading && (
            <div style={{
              borderTop: `1px solid ${C.border}`,
              padding: '10px 16px',
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            }}>
              <span style={{ fontSize: '11px', color: C.muted }}>
                Total this week:
              </span>
              <span style={{ fontSize: '13px', fontWeight: 600, color: C.primary }}>
                {allBookings.filter((b) => {
                  const monday = startOfWeek(new Date(), { weekStartsOn: 1 });
                  const d = new Date(b.startTime || b.createdAt);
                  return d >= monday && d <= addDays(monday, 6);
                }).length} bookings
              </span>
            </div>
          )}
        </div>
      </div>

      {/* ── Today's slot availability ─────────────────────── */}
      <div style={card}>
        <div style={cardHead}>
          <div>
            <span style={{ fontSize: '13px', fontWeight: 600, color: C.primary }}>
              Today's slot availability
              {primaryService && (
                <span style={{ color: C.muted, fontWeight: 400 }}> — {primaryService}</span>
              )}
            </span>
          </div>
          <span style={{ fontSize: '11px', color: C.muted }}>
            {isLoading ? '—' : (
              `${todayBookings.length} slot${todayBookings.length !== 1 ? 's' : ''} · ${todayBookings.filter((b) => (b.status || '').toUpperCase() !== 'CANCELLED').length} booked`
            )}
          </span>
        </div>

        {/* Column headers */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: '12px',
          padding: '7px 14px',
          borderBottom: `1px solid ${C.border}`,
          background: 'rgba(255,255,255,0.02)',
        }}>
          <span style={{ width: '110px', fontSize: '10px', color: C.muted, letterSpacing: '0.07em', textTransform: 'uppercase', flexShrink: 0 }}>Time</span>
          <span style={{ flex: 1, fontSize: '10px', color: C.muted, letterSpacing: '0.07em', textTransform: 'uppercase' }}>Customer · Service</span>
          <span style={{ fontSize: '10px', color: C.muted, letterSpacing: '0.07em', textTransform: 'uppercase', flexShrink: 0 }}>Status</span>
        </div>

        {isLoading ? (
          [...Array(3)].map((_, i) => (
            <div key={i} style={{ padding: '11px 14px', borderBottom: i < 2 ? `1px solid ${C.border}` : 'none', display: 'flex', gap: '12px' }}>
              <Skel w="110px" h="11px" />
              <div style={{ flex: 1 }}><Skel h="11px" /></div>
              <Skel w="40px" h="11px" />
            </div>
          ))
        ) : todayBookings.length === 0 ? (
          <div style={{ padding: '36px 16px', textAlign: 'center' }}>
            <p style={{ fontSize: '13px', color: C.muted, margin: 0 }}>No bookings scheduled for today</p>
            <p style={{ fontSize: '11px', color: C.muted, margin: '4px 0 0', opacity: 0.7 }}>
              {format(new Date(), 'EEEE, MMMM d')}
            </p>
          </div>
        ) : (
          todayBookings.map((b, idx) => (
            <div key={b._id}>
              <SlotRow booking={b} isBooked={(b.status || '').toUpperCase() !== 'CANCELLED'} />
              {idx < todayBookings.length - 1 && <Divider />}
            </div>
          ))
        )}

        {/* All Bookings shortcut */}
        {!isLoading && allBookings.length > 0 && (
          <div style={{
            borderTop: `1px solid ${C.border}`,
            padding: '10px 16px',
            display: 'flex', justifyContent: 'center',
          }}>
            <Link
              to={`${basePath}/bookings`}
              style={{ fontSize: '12px', color: C.accent, textDecoration: 'none', letterSpacing: '0.01em' }}
            >
              View all {allBookings.length} bookings →
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

export default OrganiserDashboard;
