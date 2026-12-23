import { useState, useEffect } from 'react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import {
  BedDouble,
  Users,
  CalendarCheck,
  DollarSign,
  TrendingUp,
  Clock,
  LogIn,
  LogOut
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';

const COLORS = ['#0f172a', '#d97706', '#16a34a', '#dc2626', '#64748b'];

const DashboardHome = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [revenueData, setRevenueData] = useState([]);
  const [occupancyData, setOccupancyData] = useState({
    categoryDistribution: [],
    bookingStatusBreakdown: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const requests = [
          api.get('/dashboard/stats'),
          api.get('/dashboard/occupancy')
        ];
        if (['ADMIN', 'MANAGER'].includes(user?.role)) {
          requests.push(api.get('/dashboard/revenue'));
        }

        const responses = await Promise.all(requests);
        setStats(responses[0].data.data);
        setOccupancyData(responses[1].data.data);
        if (responses[2]) {
          setRevenueData(responses[2].data.data.revenueTrend || []);
        }
      } catch (error) {
        console.error('Dashboard fetch error:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, [user?.role]);

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-amber-600" />
      </div>
    );
  }

  const statCards = [
    {
      label: 'Total Rooms',
      value: stats?.totalRooms || 0,
      sub: `${stats?.availableRooms || 0} Available`,
      icon: BedDouble,
      color: 'bg-slate-900 text-white'
    },
    {
      label: 'Occupancy Rate',
      value: `${stats?.occupancyPercentage || 0}%`,
      sub: `${stats?.occupiedRooms || 0} Occupied • ${stats?.reservedRooms || 0} Reserved`,
      icon: TrendingUp,
      color: 'bg-amber-600 text-white'
    },
    {
      label: 'Monthly Revenue',
      value: `$${(stats?.monthlyRevenue || 0).toLocaleString()}`,
      sub: `Pending: $${(stats?.pendingPayments || 0).toLocaleString()}`,
      icon: DollarSign,
      color: 'bg-emerald-600 text-white'
    },
    {
      label: 'Total Bookings',
      value: stats?.totalBookings || 0,
      sub: `${stats?.totalCustomers || 0} Registered Guests`,
      icon: CalendarCheck,
      color: 'bg-blue-600 text-white'
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Executive Dashboard</h2>
          <p className="text-sm text-slate-500">Real-time hotel operations and performance metrics</p>
        </div>
        <div className="flex gap-3">
          <div className="bg-white px-4 py-2 rounded-xl border border-slate-200 flex items-center gap-2 text-sm">
            <LogIn className="h-4 w-4 text-emerald-600" />
            <span className="text-slate-600">Today Check-Ins:</span>
            <span className="font-bold text-slate-900">{stats?.todayCheckIns || 0}</span>
          </div>
          <div className="bg-white px-4 py-2 rounded-xl border border-slate-200 flex items-center gap-2 text-sm">
            <LogOut className="h-4 w-4 text-amber-600" />
            <span className="text-slate-600">Check-Outs:</span>
            <span className="font-bold text-slate-900">{stats?.todayCheckOuts || 0}</span>
          </div>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200 flex items-start justify-between"
            >
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  {card.label}
                </p>
                <p className="text-2xl font-bold text-slate-900 mt-1">{card.value}</p>
                <p className="text-xs text-slate-500 mt-1">{card.sub}</p>
              </div>
              <div className={`p-3 rounded-xl ${card.color}`}>
                <Icon className="h-5 w-5" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {['ADMIN', 'MANAGER'].includes(user?.role) && (
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
            <h3 className="text-base font-bold text-slate-900 mb-4">Monthly Revenue Trend</h3>
            <div className="h-64">
              {revenueData.length === 0 ? (
                <div className="h-full flex items-center justify-center text-sm text-slate-400">
                  No payment data recorded yet
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={revenueData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Bar dataKey="revenue" fill="#d97706" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        )}

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <h3 className="text-base font-bold text-slate-900 mb-4">Room Category Distribution</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={occupancyData.categoryDistribution}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="available" name="Available" fill="#16a34a" radius={[4, 4, 0, 0]} />
                <Bar dataKey="occupied" name="Occupied" fill="#0f172a" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <h3 className="text-base font-bold text-slate-900 mb-4">Booking Status Breakdown</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={occupancyData.bookingStatusBreakdown}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  label
                >
                  {occupancyData.bookingStatusBreakdown.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Bookings */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <h3 className="text-base font-bold text-slate-900 mb-4">Recent Reservations</h3>
          <div className="space-y-3">
            {stats?.recentBookings?.length === 0 ? (
              <p className="text-sm text-slate-500">No recent bookings.</p>
            ) : (
              stats?.recentBookings?.map((b) => (
                <div
                  key={b._id}
                  className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {b.bookingId} • {b.customer?.name}
                    </p>
                    <p className="text-xs text-slate-500">
                      Room {b.room?.roomNumber} ({b.room?.category})
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                      {b.status}
                    </span>
                    <p className="text-xs font-bold text-slate-900 mt-1">${b.totalAmount}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardHome;
