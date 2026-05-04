import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Users, Calendar, CreditCard, Building2
} from 'lucide-react';
import { 
  AreaChart, Area, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';
import { adminAPI, bookingAPI, providerAPI } from '../../api';
import { PageHeader } from '../../components/layout/Layout';
import { Card, StatCard } from '../../components/ui/Card';
import { Skeleton } from '../../components/ui/Skeleton';
import { formatCurrency } from '../../utils/helpers';

// Design system colors
const CHART_ACCENT = '#A78BFA';
const CHART_SUCCESS = '#34D399';
const CHART_WARNING = '#FBBF24';
const CHART_DANGER = '#F87171';
const CHART_GRID = '#2A2A32';

export function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [chartData, setChartData] = useState([]);
  const [recentActivity, setRecentActivity] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setIsLoading(true);
    try {
      // Fetch analytics
      const response = await adminAPI.getAnalytics();
      const data = response.data.data?.analytics || response.data.analytics || response.data.data || response.data;
      
      console.log('Analytics data:', data);
      
      // Extract trends from API response
      const trends = data.trends || {};
      
      setStats({
        totalUsers: data.totalUsers || data.users?.total || 0,
        totalProviders: data.totalProviders || data.providers?.total || data.users?.providers || 0,
        totalBookings: data.totalBookings || data.bookings?.total || 0,
        totalRevenue: data.totalRevenue || data.revenue || 0,
        activeUsers: data.activeUsers || 0,
        pendingBookings: data.pendingBookings || data.bookings?.pending || 0,
        confirmedBookings: data.bookings?.confirmed || 0,
        cancelledBookings: data.bookings?.cancelled || 0,
        completedBookings: data.bookings?.completed || 0,
        // Trends from API
        usersTrend: trends.users !== undefined ? { value: Math.abs(trends.users), isPositive: trends.users >= 0 } : null,
        providersTrend: trends.providers !== undefined ? { value: Math.abs(trends.providers), isPositive: trends.providers >= 0 } : null,
        bookingsTrend: trends.bookings !== undefined ? { value: Math.abs(trends.bookings), isPositive: trends.bookings >= 0 } : null,
        revenueTrend: trends.revenue !== undefined ? { value: Math.abs(trends.revenue), isPositive: trends.revenue >= 0 } : null,
      });

      // Try to fetch booking trends from backend
      let chartDataSet = false;
      try {
        const trendsResponse = await adminAPI.getTrends(7); // Fetch last 7 days
        const trendsData = trendsResponse.data.data?.trends || trendsResponse.data.trends || [];
        console.log('Trends data from API:', trendsData);
        
        if (Array.isArray(trendsData) && trendsData.length > 0) {
          // Format trends data for chart
          const formattedData = trendsData.map(t => ({
            day: new Date(t.date + 'T00:00:00').toLocaleDateString('en-US', { weekday: 'short' }),
            bookings: t.bookings || t.count || 0,
            revenue: t.revenue || 0,
          }));
          console.log('Formatted chart data:', formattedData);
          setChartData(formattedData);
          chartDataSet = true;
        }
      } catch (e) {
        console.log('Trends API error:', e.message);
      }

      // Fallback: Fetch all bookings and compute trends client-side
      if (!chartDataSet) {
        try {
          // Try admin API first
          let allBookings = [];
          try {
            const bookingsRes = await adminAPI.getAllBookings();
            allBookings = bookingsRes.data.data?.bookings || bookingsRes.data.bookings || [];
          } catch (adminErr) {
            // Fallback to fetching from all providers
            const providersRes = await providerAPI.getAll();
            const providersData = providersRes.data.data?.providers || providersRes.data.providers || [];
            for (const provider of providersData) {
              try {
                const bookingsRes = await bookingAPI.getProviderBookings(provider._id);
                const providerBookings = bookingsRes.data.data?.bookings || bookingsRes.data.bookings || [];
                allBookings = [...allBookings, ...providerBookings];
              } catch (e) {}
            }
          }
          
          console.log('All bookings for chart:', allBookings.length);
          
          // Generate chart data from bookings
          const generatedData = generateChartDataFromBookings(allBookings);
          console.log('Generated chart data from bookings:', generatedData);
          setChartData(generatedData);
        } catch (err) {
          console.log('Fallback booking fetch error:', err.message);
          setChartData(generateLast7DaysData([]));
        }
      }
      
      setRecentActivity(data.recentActivity || []);
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
      // Use sample data for demo
      setStats({
        totalUsers: 0,
        totalProviders: 0,
        totalBookings: 0,
        totalRevenue: 0,
        activeUsers: 0,
        pendingBookings: 0,
      });
      setChartData(generateSampleChartData());
    } finally {
      setIsLoading(false);
    }
  };

  const generateLast7DaysData = (bookingsByDate = []) => {
    // Generate last 7 days with real data if available
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      date.setHours(0, 0, 0, 0);
      const dateStr = date.toISOString().split('T')[0];
      
      // Find matching data from bookingsByDate
      const dayData = bookingsByDate.find(d => d.date === dateStr);
      
      days.push({
        day: date.toLocaleDateString('en-US', { weekday: 'short' }),
        bookings: dayData?.count || dayData?.bookings || 0,
        revenue: dayData?.revenue || 0,
      });
    }
    return days;
  };

  const generateSampleChartData = () => {
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      days.push({
        day: date.toLocaleDateString('en-US', { weekday: 'short' }),
        bookings: 0,
        revenue: 0,
      });
    }
    return days;
  };

  // Generate chart data from actual bookings array
  const generateChartDataFromBookings = (bookings = []) => {
    // Helper to get local date string (YYYY-MM-DD)
    const getLocalDateStr = (date) => {
      const d = new Date(date);
      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    };
    
    // Create a map of dates to booking counts
    const dateCountMap = {};
    
    // Initialize last 7 days with 0
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      date.setHours(0, 0, 0, 0);
      const dateStr = getLocalDateStr(date);
      dateCountMap[dateStr] = { count: 0, revenue: 0 };
    }
    
    console.log('Date map keys:', Object.keys(dateCountMap));
    
    // Count bookings per day
    bookings.forEach(booking => {
      const bookingDate = new Date(booking.createdAt || booking.startTime);
      const dateStr = getLocalDateStr(bookingDate);
      
      console.log('Booking date:', dateStr, 'exists in map:', !!dateCountMap[dateStr]);
      
      if (dateCountMap[dateStr]) {
        dateCountMap[dateStr].count += 1;
        if (booking.status !== 'CANCELLED') {
          dateCountMap[dateStr].revenue += booking.totalAmount || booking.appointmentTypeId?.price || 0;
        }
      }
    });
    
    console.log('Final date counts:', dateCountMap);
    
    // Convert to array format for chart
    const result = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      date.setHours(0, 0, 0, 0);
      const dateStr = getLocalDateStr(date);
      
      result.push({
        day: date.toLocaleDateString('en-US', { weekday: 'short' }),
        bookings: dateCountMap[dateStr]?.count || 0,
        revenue: dateCountMap[dateStr]?.revenue || 0,
      });
    }
    
    return result;
  };

  // Generate pie chart data from real stats
  const pieData = stats ? [
    { name: 'Confirmed',  value: stats.confirmedBookings  || 0, color: CHART_SUCCESS },
    { name: 'Pending',    value: stats.pendingBookings    || 0, color: CHART_WARNING },
    { name: 'Cancelled',  value: stats.cancelledBookings  || 0, color: CHART_DANGER },
    { name: 'Completed',  value: stats.completedBookings  || 0, color: CHART_ACCENT },
  ].filter(item => item.value > 0) : [];

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Admin Dashboard"
        subtitle="System overview and analytics"
      />

      {/* Stats grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {isLoading ? (
          [...Array(4)].map((_, i) => (
            <div key={i} style={{ background: '#1E1E24', border: '1px solid #2A2A32', borderRadius: '10px', padding: '20px' }}>
              <div className="skeleton" style={{ width: '32px', height: '32px', borderRadius: '8px', marginBottom: '16px' }} />
              <div className="skeleton" style={{ width: '60px', height: '26px', marginBottom: '8px', borderRadius: '6px' }} />
              <div className="skeleton" style={{ width: '100px', height: '13px', borderRadius: '4px' }} />
            </div>
          ))
        ) : (
          <>
            <StatCard
              title="Total Users"
              value={stats?.totalUsers || 0}
              icon={Users}
              iconColor="violet"
            />
            <StatCard
              title="Total Providers"
              value={stats?.totalProviders || 0}
              icon={Building2}
              iconColor="muted"
            />
            <StatCard
              title="Total Bookings"
              value={stats?.totalBookings || 0}
              icon={Calendar}
              iconColor="warning"
            />
            <StatCard
              title="Total Revenue"
              value={formatCurrency(stats?.totalRevenue || 0)}
              icon={CreditCard}
              iconColor="success"
            />
          </>
        )}
      </div>

      {/* Charts row */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Booking trends chart */}
        <div className="lg:col-span-2">
          <div style={{ background: '#1E1E24', border: '1px solid #2A2A32', borderRadius: '10px', padding: '20px' }}>
            <h3 style={{ fontSize: '15px', fontWeight: 500, color: '#E2E8F0', marginBottom: '20px' }}>Booking Trends</h3>
            {isLoading ? (
              <div className="skeleton" style={{ width: '100%', height: '220px', borderRadius: '8px' }} />
            ) : (
              <div style={{ height: '220px' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData}>
                    <defs>
                      <linearGradient id="bookingGradientAdmin" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={CHART_ACCENT} stopOpacity={0.15} />
                        <stop offset="95%" stopColor={CHART_ACCENT} stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke={CHART_GRID} vertical={false} />
                    <XAxis dataKey="day" stroke="#4B5563" fontSize={11} axisLine={false} tickLine={false} />
                    <YAxis stroke="#4B5563" fontSize={11} axisLine={false} tickLine={false} />
                    <Tooltip
                      contentStyle={{
                        background: '#1E1E24',
                        border: '1px solid #2A2A32',
                        borderRadius: '8px',
                        fontSize: '12px',
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="bookings"
                      stroke={CHART_ACCENT}
                      strokeWidth={2}
                      fill="url(#bookingGradientAdmin)"
                      name="Bookings"
                      dot={false}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </div>

        {/* Booking status pie chart */}
        <div>
          <div style={{ background: '#1E1E24', border: '1px solid #2A2A32', borderRadius: '10px', padding: '20px', height: '100%' }}>
            <h3 style={{ fontSize: '15px', fontWeight: 500, color: '#E2E8F0', marginBottom: '20px' }}>Booking Status</h3>
            {isLoading ? (
              <div className="skeleton" style={{ width: '100%', height: '160px', borderRadius: '8px' }} />
            ) : pieData.length === 0 ? (
              <div style={{ height: '160px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <p style={{ fontSize: '13px', color: '#4B5563' }}>No bookings yet</p>
              </div>
            ) : (
              <div style={{ height: '160px' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={40}
                      outerRadius={65}
                      paddingAngle={3}
                      dataKey="value"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        background: '#1E1E24',
                        border: '1px solid #2A2A32',
                        borderRadius: '8px',
                        fontSize: '12px',
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            )}
            {pieData.length > 0 && (
              <div style={{ marginTop: '16px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                {pieData.map((item) => (
                  <div key={item.name} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: item.color, flexShrink: 0 }} />
                    <span style={{ fontSize: '12px', color: '#94A3B8', flex: 1 }}>{item.name}</span>
                    <span style={{ fontSize: '12px', color: '#E2E8F0', fontWeight: 500 }}>{item.value}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

    </div>
  );
}

export default AdminDashboard;
