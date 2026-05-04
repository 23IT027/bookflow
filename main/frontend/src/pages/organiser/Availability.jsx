import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { format, addDays, startOfWeek, isToday, isPast, isSameDay } from 'date-fns';
import { ChevronLeft, ChevronRight, ExternalLink, Lock, Unlock, Building2, Plus, Info } from 'lucide-react';
import { providerAPI, appointmentTypeAPI, bookingAPI } from '../../api';
import { useSlotUpdates } from '../../socket/useSocket';
import toast from 'react-hot-toast';

// ── Palette ──────────────────────────────────────────────────
const C = {
  bg: '#0d0d10', card: '#141418', border: '#2a2a35',
  primary: '#e8e8f0', secondary: '#9898b0', muted: '#6b6b80',
  blue:    '#106EBE',
  blueBg:  'rgba(16,110,190,0.13)',
  mint:    '#0FFCBE',
  mintBg:  'rgba(15,252,190,0.1)',
  confirmed: '#0FFCBE',
  cancelled: '#e05c7a',
  pending:   '#f59e0b',
};

const DAYS_FULL = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const DAYS_SHORT = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];

// ── localStorage helpers ──────────────────────────────────────────
const STORE_KEY = 'bookflow_slots_v2';
function loadBlocked() {
  try { return JSON.parse(localStorage.getItem(STORE_KEY) || '{}'); } catch { return {}; }
}
function saveBlocked(data) {
  localStorage.setItem(STORE_KEY, JSON.stringify(data));
}

// ── Slot generator ────────────────────────────────────────────────
function generateSlots(availability, durationMinutes, fromDate, days = 14) {
  const slots = [];
  const dur = durationMinutes || 60;
  for (let d = 0; d < days; d++) {
    const date = addDays(fromDate, d);
    const dow = date.getDay();
    const rules = (availability || []).filter(r => r.dayOfWeek === dow && r.isActive !== false);
    rules.forEach(rule => {
      const [sh, sm] = rule.startTime.split(':').map(Number);
      const [eh, em] = rule.endTime.split(':').map(Number);
      let cur = sh * 60 + sm;
      const end = eh * 60 + em;
      while (cur + dur <= end) {
        const hh = String(Math.floor(cur / 60)).padStart(2, '0');
        const mm = String(cur % 60).padStart(2, '0');
        const eh2 = Math.floor((cur + dur) / 60);
        const em2 = (cur + dur) % 60;
        const dateStr = format(date, 'yyyy-MM-dd');
        slots.push({
          id: `${dateStr}_${hh}:${mm}`,
          date: dateStr,
          startTime: `${hh}:${mm}`,
          endTime: `${String(eh2).padStart(2,'0')}:${String(em2).padStart(2,'0')}`,
        });
        cur += dur;
      }
    });
  }
  return slots;
}

// ── Shared card style ─────────────────────────────────────────────
const card = { background: C.card, border: `1px solid ${C.border}`, borderRadius: '10px' };

// ════════════════════════════════════════════════════════════════
export function AvailabilityEditor() {
  const [providerId, setProviderId] = useState(null);
  const [services, setServices] = useState([]);
  const [selectedSvc, setSelectedSvc] = useState(null); // full service object
  const [allBookings, setAllBookings] = useState([]);
  const [blocked, setBlocked] = useState(loadBlocked());
  const [weekOffset, setWeekOffset] = useState(0);
  const [tab, setTab] = useState('hours');
  const [isLoading, setIsLoading] = useState(true);
  const [noProvider, setNoProvider] = useState(false);
  const [confirmSlot, setConfirmSlot] = useState(null); // {id, action}

  // ── Fetch bootstrap data ────────────────────────────────────────
  useEffect(() => {
    (async () => {
      setIsLoading(true);
      try {
        const pRes = await providerAPI.getByUser();
        const prov = pRes.data?.data?.provider || pRes.data?.provider;
        if (!prov?._id) { setNoProvider(true); setIsLoading(false); return; }
        setProviderId(prov._id);

        const [sRes, bRes] = await Promise.all([
          appointmentTypeAPI.getByProvider(prov._id),
          bookingAPI.getProviderBookings(prov._id, { limit: 1000 }),
        ]);
        const svcs = (sRes.data?.data?.appointmentTypes || sRes.data?.appointmentTypes || [])
          .filter(s => s.isActive !== false);
        setServices(svcs);
        if (svcs.length) setSelectedSvc(svcs[0]);

        const bks = bRes.data?.data?.bookings || bRes.data?.bookings || [];
        setAllBookings(Array.isArray(bks) ? bks : []);
      } catch (e) {
        if (e.response?.status === 404) setNoProvider(true);
        else toast.error('Failed to load availability data');
      } finally { setIsLoading(false); }
    })();
  }, []);

  // Real-time slot updates via socket
  const refresh = useCallback(async () => {
    if (!providerId) return;
    try {
      const bRes = await bookingAPI.getProviderBookings(providerId, { limit: 1000 });
      const bks = bRes.data?.data?.bookings || bRes.data?.bookings || [];
      setAllBookings(Array.isArray(bks) ? bks : []);
    } catch {}
  }, [providerId]);
  useSlotUpdates(providerId, refresh, refresh);

  // ── Block / unblock ─────────────────────────────────────────────
  const toggleBlock = (slotId, action) => {
    const updated = { ...blocked };
    if (action === 'block') updated[slotId] = true;
    else delete updated[slotId];
    setBlocked(updated);
    saveBlocked(updated);
    setConfirmSlot(null);
    toast.success(action === 'block' ? 'Slot blocked' : 'Slot unblocked');
  };

  // ── Determine slot status ───────────────────────────────────────
  const getSlotStatus = useCallback((slot) => {
    if (blocked[slot.id]) return 'blocked';
    const booked = allBookings.find(b => {
      const s = (b.status || '').toUpperCase();
      if (!['CONFIRMED','PENDING'].includes(s)) return false;
      if (!b.startTime) return false;
      return (
        format(new Date(b.startTime), 'yyyy-MM-dd') === slot.date &&
        format(new Date(b.startTime), 'HH:mm') === slot.startTime
      );
    });
    if (booked) return 'booked';
    return 'open';
  }, [blocked, allBookings]);

  const getBookingForSlot = (slot) =>
    allBookings.find(b => {
      if (!b.startTime) return false;
      return (
        format(new Date(b.startTime), 'yyyy-MM-dd') === slot.date &&
        format(new Date(b.startTime), 'HH:mm') === slot.startTime
      );
    });

  // ── Week range ──────────────────────────────────────────────────
  const weekStart = addDays(startOfWeek(new Date(), { weekStartsOn: 1 }), weekOffset * 7);
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

  // Generate slots for displayed week
  const weekSlots = selectedSvc
    ? generateSlots(selectedSvc.availability || [], selectedSvc.durationMinutes || 60, weekStart, 7)
    : [];

  const slotsByDay = weekDays.map(d => ({
    date: d,
    dateStr: format(d, 'yyyy-MM-dd'),
    slots: weekSlots.filter(s => s.date === format(d, 'yyyy-MM-dd')),
  }));

  // ── Bulk actions ────────────────────────────────────────────────
  const blockAllOpenToday = () => {
    const todayStr = format(new Date(), 'yyyy-MM-dd');
    const todaySlots = weekSlots.filter(s => s.date === todayStr && getSlotStatus(s) === 'open');
    if (!todaySlots.length) { toast.error('No open slots today'); return; }
    const updated = { ...blocked };
    todaySlots.forEach(s => { updated[s.id] = true; });
    setBlocked(updated); saveBlocked(updated);
    toast.success(`Blocked ${todaySlots.length} open slots`);
  };

  const unblockAllWeek = () => {
    const weekIds = new Set(weekSlots.map(s => s.id));
    const updated = Object.fromEntries(Object.entries(blocked).filter(([k]) => !weekIds.has(k)));
    setBlocked(updated); saveBlocked(updated);
    toast.success('All blocked slots this week unblocked');
  };

  // ── Render ──────────────────────────────────────────────────────
  if (isLoading) return <LoadingState />;

  if (noProvider) return (
    <div style={{ ...card, padding: '48px', textAlign: 'center' }}>
      <Building2 style={{ width: 32, height: 32, color: C.muted, margin: '0 auto 12px' }} />
      <p style={{ color: C.primary, fontWeight: 600, marginBottom: 6 }}>No Provider Profile</p>
      <p style={{ color: C.muted, fontSize: 13, marginBottom: 16 }}>Create a provider profile first.</p>
      <Link to="/organiser/providers" style={{ color: C.accent, fontSize: 13, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
        <Plus style={{ width: 14, height: 14 }} /> Create Provider
      </Link>
    </div>
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* ── Header ───────────────────────────────────────────────── */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h1 style={{ fontSize: 20, fontWeight: 700, color: C.primary, margin: 0, letterSpacing: '-0.01em' }}>
            Availability
          </h1>
          <p style={{ fontSize: 12, color: C.muted, margin: '4px 0 0' }}>
            Manage your working hours and slot visibility
          </p>
        </div>
        {/* Service selector */}
        {services.length > 1 && (
          <select
            value={selectedSvc?._id || ''}
            onChange={e => setSelectedSvc(services.find(s => s._id === e.target.value) || null)}
            style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 7, color: C.primary, fontSize: 13, padding: '7px 12px', cursor: 'pointer' }}
          >
            {services.map(s => <option key={s._id} value={s._id}>{s.title || s.name}</option>)}
          </select>
        )}
      </div>

      {/* ── Tabs ─────────────────────────────────────────────────── */}
      <div style={{ display: 'flex', gap: 2, background: C.card, border: `1px solid ${C.border}`, borderRadius: 8, padding: 3, width: 'fit-content' }}>
        {[['hours','Working Hours'],['slots','Available Slots']].map(([key, label]) => (
          <button key={key} onClick={() => setTab(key)} style={{
            padding: '7px 18px', borderRadius: 6, fontSize: 13, fontWeight: tab === key ? 600 : 400,
            cursor: 'pointer', border: 'none', transition: 'all 0.15s',
            background: tab === key ? C.accent : 'transparent',
            color: tab === key ? '#fff' : C.muted,
          }}>
            {label}
          </button>
        ))}
      </div>

      {services.length === 0 && (
        <div style={{ ...card, padding: 36, textAlign: 'center' }}>
          <p style={{ color: C.muted, fontSize: 13 }}>No services yet. </p>
          <Link to="/provider/appointment-types" style={{ color: C.accent, fontSize: 13 }}>Add a service →</Link>
        </div>
      )}

      {services.length > 0 && tab === 'hours' && (
        <WorkingHoursTab service={selectedSvc} />
      )}

      {services.length > 0 && tab === 'slots' && (
        <>
          {/* Week navigator */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <button onClick={() => setWeekOffset(o => o - 1)} style={navBtn}>
              <ChevronLeft style={{ width: 16, height: 16 }} />
            </button>
            <span style={{ fontSize: 13, fontWeight: 500, color: C.primary, minWidth: 160, textAlign: 'center' }}>
              {format(weekStart, 'MMM d')} – {format(addDays(weekStart, 6), 'MMM d, yyyy')}
            </span>
            <button onClick={() => setWeekOffset(o => o + 1)} style={navBtn}>
              <ChevronRight style={{ width: 16, height: 16 }} />
            </button>
            {weekOffset !== 0 && (
              <button onClick={() => setWeekOffset(0)} style={{ ...navBtn, padding: '6px 12px', fontSize: 12, color: C.accent, borderColor: C.accentBg }}>
                Today
              </button>
            )}
            <div style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
              <button onClick={blockAllOpenToday} style={bulkBtn}>Block all open today</button>
              <button onClick={unblockAllWeek} style={bulkBtn}>Unblock all this week</button>
            </div>
          </div>

          {/* 7-col slot grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 10 }}>
            {slotsByDay.map(({ date, dateStr, slots }) => {
              const isOff = (selectedSvc?.availability || []).every(r => r.dayOfWeek !== date.getDay() || r.isActive === false);
              const todayDay = isToday(date);
              return (
                <div key={dateStr} style={{ ...card, overflow: 'hidden' }}>
                  {/* Day header */}
                  <div style={{
                    padding: '8px 10px', borderBottom: `1px solid ${C.border}`, textAlign: 'center',
                    background: todayDay ? C.accentBg : 'transparent',
                  }}>
                    <p style={{ fontSize: 11, color: todayDay ? C.accent : C.muted, margin: 0, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                      {DAYS_SHORT[date.getDay()]}
                    </p>
                    <p style={{ fontSize: 18, fontWeight: 700, color: todayDay ? C.accent : C.primary, margin: 0, lineHeight: 1.2 }}>
                      {format(date, 'd')}
                    </p>
                  </div>
                  {/* Slots */}
                  <div style={{ padding: '8px 6px', display: 'flex', flexDirection: 'column', gap: 4, minHeight: 80 }}>
                    {isOff && slots.length === 0 ? (
                      <p style={{ fontSize: 11, color: C.muted, textAlign: 'center', padding: '12px 0' }}>Closed</p>
                    ) : slots.length === 0 ? (
                      <p style={{ fontSize: 11, color: C.muted, textAlign: 'center', padding: '12px 0' }}>No slots</p>
                    ) : slots.map(slot => {
                      const status = getSlotStatus(slot);
                      const bk = status === 'booked' ? getBookingForSlot(slot) : null;
                      const past = isPast(new Date(`${slot.date}T${slot.endTime}`));
                      return (
                        <SlotPill
                          key={slot.id}
                          slot={slot}
                          status={status}
                          booking={bk}
                          past={past}
                          onAction={(s, action) => setConfirmSlot({ slot: s, action })}
                        />
                      );
                    })}
                  </div>
                  {/* Day summary */}
                  {slots.length > 0 && (
                    <div style={{ borderTop: `1px solid ${C.border}`, padding: '5px 8px', display: 'flex', justifyContent: 'center', gap: 8 }}>
                      {['open','booked','blocked'].map(st => {
                        const cnt = slots.filter(s => getSlotStatus(s) === st).length;
                        if (!cnt) return null;
                        return <span key={st} style={{ fontSize: 10, color: statusColor(st) }}>{cnt} {st}</span>;
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Legend */}
          <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
            {[['open','Open — click to block'],['booked','Booked — has a booking'],['blocked','Blocked — click to unblock']].map(([st, label]) => (
              <div key={st} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <div style={{ width: 8, height: 8, borderRadius: '50%', background: statusColor(st) }} />
                <span style={{ fontSize: 11, color: C.muted }}>{label}</span>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Confirm dialog */}
      {confirmSlot && (
        <ConfirmDialog
          slot={confirmSlot.slot}
          action={confirmSlot.action}
          onConfirm={() => toggleBlock(confirmSlot.slot.id, confirmSlot.action)}
          onCancel={() => setConfirmSlot(null)}
        />
      )}
    </div>
  );
}

// ── Working Hours Tab ─────────────────────────────────────────────
function WorkingHoursTab({ service }) {
  if (!service) return null;
  const avail = service.availability || [];
  const dur = service.durationMinutes || 60;
  const useCustom = service.useCustomAvailability;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {/* Summary bar */}
      <div style={{ ...card, padding: '14px 18px', display: 'flex', alignItems: 'center', gap: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Info style={{ width: 14, height: 14, color: C.accent }} />
          <span style={{ fontSize: 12, color: C.secondary }}>
            <b style={{ color: C.primary }}>Slot Duration:</b> {dur} min
          </span>
        </div>
        <div style={{ width: 1, height: 14, background: C.border }} />
        <span style={{ fontSize: 12, color: C.secondary }}>
          <b style={{ color: C.primary }}>Schedule:</b> {useCustom ? 'Custom (service-specific)' : 'Provider default'}
        </span>
        <Link
          to="/provider/appointment-types"
          style={{ marginLeft: 'auto', fontSize: 12, color: C.accent, textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 4 }}
        >
          Edit in Service Settings <ExternalLink style={{ width: 12, height: 12 }} />
        </Link>
      </div>

      {/* Weekly schedule */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        {DAYS_FULL.map((dayName, dow) => {
          const rules = avail.filter(r => r.dayOfWeek === dow && r.isActive !== false);
          const isOn = rules.length > 0;
          return (
            <div key={dow} style={{ ...card, padding: '12px 18px', display: 'flex', alignItems: 'center', gap: 16, opacity: isOn ? 1 : 0.5 }}>
              <div style={{ width: 90, flexShrink: 0 }}>
                <span style={{ fontSize: 13, fontWeight: 600, color: isOn ? C.primary : C.muted }}>{dayName}</span>
              </div>
              <div style={{ flexShrink: 0 }}>
                <span style={{
                  fontSize: 10, fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase',
                  padding: '2px 8px', borderRadius: 4,
                  background: isOn ? 'rgba(46,204,113,0.1)' : 'rgba(107,107,128,0.1)',
                  color: isOn ? C.confirmed : C.muted,
                  border: `1px solid ${isOn ? 'rgba(46,204,113,0.3)' : 'rgba(107,107,128,0.2)'}`,
                }}>{isOn ? 'ON' : 'OFF'}</span>
              </div>
              <div style={{ flex: 1, display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {rules.length === 0 ? (
                  <span style={{ fontSize: 12, color: C.muted }}>Not working</span>
                ) : rules.map((r, i) => (
                  <span key={i} style={{
                    fontSize: 12, padding: '3px 10px', borderRadius: 6,
                    background: C.accentBg, color: C.accent,
                    border: `1px solid rgba(124,92,191,0.25)`,
                  }}>
                    {r.startTime} → {r.endTime}
                  </span>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <p style={{ fontSize: 12, color: C.muted }}>
        <Info style={{ width: 12, height: 12, display: 'inline', marginRight: 4 }} />
        To change working hours, edit them in{' '}
        <Link to="/provider/appointment-types" style={{ color: C.accent }}>
          Service Settings → Availability tab
        </Link>
      </p>
    </div>
  );
}

// ── Slot Pill ─────────────────────────────────────────────────────
function SlotPill({ slot, status, booking, past, onAction }) {
  const [hover, setHover] = useState(false);
  const color = statusColor(status);
  const bg = statusBg(status);
  const canInteract = !past && status !== 'booked';

  return (
    <div
      style={{
        padding: '4px 6px', borderRadius: 5, fontSize: 10, fontWeight: 500,
        background: hover && canInteract ? bg.replace('0.1', '0.2') : bg,
        border: `1px solid ${color}40`,
        color: color,
        cursor: canInteract ? 'pointer' : past ? 'default' : 'default',
        opacity: past ? 0.45 : 1,
        transition: 'all 0.12s',
        position: 'relative',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 4,
        title: booking ? `${booking.customerId?.name || 'Guest'}` : undefined,
      }}
      onClick={() => {
        if (past || status === 'booked') return;
        onAction(slot, status === 'blocked' ? 'unblock' : 'block');
      }}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      title={status === 'booked' ? `Booked: ${booking?.customerId?.name || booking?.guestInfo?.name || 'Guest'}` : ''}
    >
      <span>{slot.startTime}</span>
      {status === 'blocked' && <Lock style={{ width: 9, height: 9 }} />}
      {status === 'booked' && <div style={{ width: 5, height: 5, borderRadius: '50%', background: color, flexShrink: 0 }} />}
    </div>
  );
}

// ── Confirm Dialog ────────────────────────────────────────────────
function ConfirmDialog({ slot, action, onConfirm, onCancel }) {
  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', display: 'flex',
      alignItems: 'center', justifyContent: 'center', zIndex: 1000,
    }}>
      <div style={{ ...card, padding: 24, minWidth: 300 }}>
        <p style={{ fontSize: 14, fontWeight: 600, color: C.primary, marginBottom: 6 }}>
          {action === 'block' ? 'Block this slot?' : 'Unblock this slot?'}
        </p>
        <p style={{ fontSize: 12, color: C.muted, marginBottom: 20 }}>
          {slot.date} at {slot.startTime}–{slot.endTime}
        </p>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
          <button onClick={onCancel} style={{ ...bulkBtn, color: C.muted }}>Cancel</button>
          <button onClick={onConfirm} style={{
            ...bulkBtn,
            background: action === 'block' ? 'rgba(224,92,122,0.15)' : C.accentBg,
            color: action === 'block' ? C.cancelled : C.accent,
            borderColor: action === 'block' ? 'rgba(224,92,122,0.4)' : 'rgba(124,92,191,0.4)',
          }}>
            {action === 'block' ? <Lock style={{ width: 12, height: 12 }} /> : <Unlock style={{ width: 12, height: 12 }} />}
            {action === 'block' ? 'Block' : 'Unblock'}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Loading skeleton ──────────────────────────────────────────────
function LoadingState() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {[...Array(7)].map((_, i) => (
        <div key={i} className="skeleton" style={{ height: 52, borderRadius: 10 }} />
      ))}
    </div>
  );
}

// ── Style helpers ─────────────────────────────────────────────────
function statusColor(s) {
  if (s === 'open')    return '#0FFCBE';   // mint
  if (s === 'booked')  return '#106EBE';   // blue
  if (s === 'blocked') return '#6b6b80';   // muted
  return '#6b6b80';
}
function statusBg(s) {
  if (s === 'open')    return 'rgba(15,252,190,0.08)';
  if (s === 'booked')  return 'rgba(16,110,190,0.13)';
  if (s === 'blocked') return 'rgba(107,107,128,0.1)';
  return 'rgba(107,107,128,0.1)';
}

const navBtn = {
  background: '#141418', border: '1px solid #2a2a35', borderRadius: 7,
  color: '#e8e8f0', cursor: 'pointer', display: 'flex', alignItems: 'center',
  padding: 7, transition: 'all 0.15s',
};
const bulkBtn = {
  display: 'inline-flex', alignItems: 'center', gap: 5,
  padding: '6px 12px', borderRadius: 6, fontSize: 11, fontWeight: 500,
  background: 'rgba(16,110,190,0.1)', border: '1px solid rgba(16,110,190,0.25)',
  color: '#106EBE', cursor: 'pointer',
};

export default AvailabilityEditor;
